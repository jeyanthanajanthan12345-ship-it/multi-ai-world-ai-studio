import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import {
  clearSessionCookie,
  extractSessionToken,
  generateSessionToken,
  hashPassword,
  isValidCsrfOrigin,
  safeResolveInside,
  securityHeadersMiddleware,
  setSessionCookie,
  SlidingWindowRateLimiter,
  verifyPassword,
} from './server/security';
import { LocalDataStore, toPublicFile, toPublicUser, type StoredUser } from './server/store';
import {
  DEFAULT_GEMINI_MODEL,
  formatGeminiError,
  geminiClient,
  getAllowedGeminiModel,
  getProviderStatuses,
  isGeminiConfigured,
  isProviderUsable,
} from './server/providers';
import {
  buildSpecialistSystemPrompt,
  getSpecialistById,
  routeSpecialist,
  SPECIALISTS,
} from './src/shared/specialists';
import {
  clampText,
  isValidEmail,
  sanitizeFilename,
  validatePasswordStrength,
  validateTransferRequest,
  validateUploadMetadata,
} from './src/shared/validation';
import type {
  AutopilotStep,
  ChatMessage,
  HealthStatus,
  ProviderId,
  ResponseLanguage,
  SpecialistId,
  UserPreferences,
} from './src/shared/types';

const PORT = Number(process.env.PORT || 3000);
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ALLOW_PUBLIC_SIGNUP = process.env.ALLOW_PUBLIC_SIGNUP === 'true';
const ADS_ENABLED = process.env.ADS_ENABLED === 'true';

const store = new LocalDataStore();

const authLimiter = new SlidingWindowRateLimiter(20, 15 * 60 * 1000);
const chatLimiter = new SlidingWindowRateLimiter(30, 60 * 1000);
const uploadLimiter = new SlidingWindowRateLimiter(15, 10 * 60 * 1000);

interface AuthedRequest extends Request {
  authUser?: StoredUser;
  authSessionId?: string;
  authViaCookie?: boolean;
}

function getClientKey(req: Request, prefix: string): string {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return `${prefix}:${ip}`;
}

function resolveOptionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const { token, viaCookie } = extractSessionToken(req);
  if (token) {
    const found = store.findValidSession(token);
    if (found) {
      req.authUser = found.user;
      req.authSessionId = found.session.id;
      req.authViaCookie = viaCookie;
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  resolveOptionalAuth(req, res, () => {
    if (!req.authUser || !req.authSessionId) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    if (isMutation && req.authViaCookie && !isValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }
    next();
  });
}

function buildConversationInput(
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  userPrompt: string,
  attachedPdfBlocks: Array<{ mimeType: string; data: string }>
) {
  const trimmedHistory = history.slice(-12);
  if (trimmedHistory.length === 0 && attachedPdfBlocks.length === 0) {
    return userPrompt;
  }

  const inputBlocks: Array<Record<string, unknown>> = [];
  for (const turn of trimmedHistory) {
    if (turn.role === 'user') {
      inputBlocks.push({
        type: 'user_input',
        content: [{ type: 'text', text: turn.content }],
      });
    } else {
      inputBlocks.push({
        type: 'model_output',
        content: [{ type: 'text', text: turn.content }],
      });
    }
  }

  const currentContent: Array<Record<string, unknown>> = [];
  for (const pdf of attachedPdfBlocks) {
    currentContent.push({
      type: 'document',
      mime_type: pdf.mimeType,
      data: pdf.data,
    });
  }
  currentContent.push({ type: 'text', text: userPrompt });

  inputBlocks.push({
    type: 'user_input',
    content: currentContent,
  });

  return inputBlocks;
}

function planAutopilotSteps(task: string): AutopilotStep[] {
  const primary = routeSpecialist(task).specialistId;
  const lower = task.toLowerCase();
  const candidates: Array<{ id: SpecialistId; objective: string; confirm?: boolean }> = [
    {
      id: primary,
      objective: `Analyze the core request from the ${getSpecialistById(primary).name} perspective and outline requirements.`,
    },
  ];

  const addIfMissing = (id: SpecialistId, objective: string, confirm = false) => {
    if (!candidates.some((c) => c.id === id) && candidates.length < 4) {
      candidates.push({ id, objective, confirm });
    }
  };

  if (/security|auth|privacy|upload|launch|deploy|api|database/.test(lower)) {
    addIfMissing(
      'cybersecurity',
      'Review defensive security risks, access control, data privacy, and launch safeguards.'
    );
  }
  if (/sql|schema|etl|pipeline|data|analytics|postgres|neon/.test(lower)) {
    addIfMissing(
      'data-engineering',
      'Define schema, persistence, validation, and data flow recommendations.'
    );
  }
  if (/code|app|web|build|react|python|typescript|architecture|platform/.test(lower)) {
    addIfMissing(
      'coding',
      'Draft concrete implementation steps, module boundaries, and testing checks.'
    );
  }
  if (/market|launch|brand|user|content|growth|campaign/.test(lower)) {
    addIfMissing(
      'marketing',
      'Create transparent positioning, audience communication, and honest launch messaging.'
    );
  }
  if (/budget|cost|pricing|finance|free/.test(lower)) {
    addIfMissing(
      'finance',
      'Outline cost-awareness considerations, free-first sustainability, and resource constraints.'
    );
  }
  if (/tamil|sinhala|translate|multilingual|language/.test(lower)) {
    addIfMissing(
      'translation',
      'Check multilingual usability considerations for English, Tamil, and Sinhala.'
    );
  }

  if (candidates.length < 2) {
    addIfMissing(
      'research',
      'Structure verification checks, open assumptions, and next milestones.'
    );
  }

  return candidates.map((c, idx) => ({
    index: idx + 1,
    specialistId: c.id,
    specialistName: getSpecialistById(c.id).name,
    objective: c.objective,
    requiresConfirmation: Boolean(c.confirm),
    status: 'pending',
  }));
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: '8mb' }));

  // ---- Health & Config ----
  app.get('/api/health', (_req: Request, res: Response) => {
    const geminiReady = isGeminiConfigured();
    const payload: HealthStatus = {
      status: geminiReady ? 'ok' : 'degraded',
      version: 'V1.0',
      timestamp: new Date().toISOString(),
      services: {
        geminiApi: { configured: geminiReady, defaultModel: DEFAULT_GEMINI_MODEL },
        persistence: {
          type: 'local-atomic-json-store',
          status: 'Active for local workspace development',
        },
        postgresNeon: {
          status: 'BLOCKED',
          reason: 'DATABASE_URL / PostgreSQL Neon instance is not provisioned in this container.',
        },
        objectStorageR2: {
          status: 'BLOCKED',
          reason: 'Cloudflare R2 credentials and bucket are not configured; uploads use confined local disk.',
        },
        smtpEmail: {
          status: 'BLOCKED',
          reason: 'SMTP delivery is not configured; email verification and password reset cannot send emails.',
        },
        publicSignup: {
          enabled: ALLOW_PUBLIC_SIGNUP,
          reason: ALLOW_PUBLIC_SIGNUP
            ? 'Public signup enabled via ALLOW_PUBLIC_SIGNUP env var.'
            : 'Disabled until all mandatory V1.0 launch gates pass.',
        },
        advertising: {
          enabled: ADS_ENABLED,
          reason: 'Disabled by default pending owner approval, privacy design, and consent review.',
        },
      },
      providers: getProviderStatuses(),
    };
    res.json(payload);
  });

  app.get('/api/providers', (_req: Request, res: Response) => {
    res.json({
      providers: getProviderStatuses(),
      specialistsCount: SPECIALISTS.length,
    });
  });

  // ---- Auth ----
  app.get('/api/auth/status', resolveOptionalAuth, (req: AuthedRequest, res: Response) => {
    res.json({
      requiresSetup: store.userCount() === 0,
      publicSignupEnabled: ALLOW_PUBLIC_SIGNUP,
      user: req.authUser ? toPublicUser(req.authUser) : null,
    });
  });

  app.post('/api/auth/bootstrap', (req: Request, res: Response) => {
    const limit = authLimiter.check(getClientKey(req, 'auth'));
    if (!limit.allowed) {
      res.status(429).json({ error: `Too many requests. Retry in ${limit.retryAfterSeconds}s.` });
      return;
    }
    if (store.userCount() > 0) {
      res.status(409).json({ error: 'Owner account is already initialized. Please sign in.' });
      return;
    }
    const email = clampText(req.body?.email, 254).toLowerCase();
    const displayName = clampText(req.body?.displayName, 80) || 'Ajanthan';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }
    const pwCheck = validatePasswordStrength(password);
    if (!pwCheck.valid) {
      res.status(400).json({ error: pwCheck.reason });
      return;
    }

    const user = store.createUser({
      email,
      displayName,
      passwordHash: hashPassword(password),
      role: 'owner',
    });
    const rawToken = generateSessionToken();
    store.createSession(user.id, rawToken, req.headers['user-agent'] || 'Browser', SESSION_TTL_MS);
    setSessionCookie(res, rawToken, SESSION_TTL_MS);
    store.audit('owner_bootstrapped', user.id, 'Local owner account initialized and claimed.');
    res.status(201).json({
      user: toPublicUser(user),
      token: rawToken,
    });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const limit = authLimiter.check(getClientKey(req, 'auth'));
    if (!limit.allowed) {
      res.status(429).json({ error: `Too many requests. Retry in ${limit.retryAfterSeconds}s.` });
      return;
    }
    if (!ALLOW_PUBLIC_SIGNUP) {
      res.status(403).json({
        error: 'Public registration is disabled until all mandatory V1.0 launch gates pass.',
      });
      return;
    }
    const email = clampText(req.body?.email, 254).toLowerCase();
    const displayName = clampText(req.body?.displayName, 80) || 'Member';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }
    const pwCheck = validatePasswordStrength(password);
    if (!pwCheck.valid) {
      res.status(400).json({ error: pwCheck.reason });
      return;
    }
    if (store.findUserByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user = store.createUser({
      email,
      displayName,
      passwordHash: hashPassword(password),
      role: 'member',
    });
    const rawToken = generateSessionToken();
    store.createSession(user.id, rawToken, req.headers['user-agent'] || 'Browser', SESSION_TTL_MS);
    setSessionCookie(res, rawToken, SESSION_TTL_MS);
    store.audit('user_registered', user.id, 'Member account created.');
    res.status(201).json({ user: toPublicUser(user), token: rawToken });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const limit = authLimiter.check(getClientKey(req, 'auth'));
    if (!limit.allowed) {
      res.status(429).json({ error: `Too many requests. Retry in ${limit.retryAfterSeconds}s.` });
      return;
    }
    const email = clampText(req.body?.email, 254).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const user = store.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      store.audit('login_failed', null, 'Invalid sign-in attempt.');
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const rawToken = generateSessionToken();
    store.createSession(user.id, rawToken, req.headers['user-agent'] || 'Browser', SESSION_TTL_MS);
    setSessionCookie(res, rawToken, SESSION_TTL_MS);
    store.audit('login_success', user.id, 'User signed in.');
    res.json({ user: toPublicUser(user), token: rawToken });
  });

  app.post('/api/auth/logout', resolveOptionalAuth, (req: AuthedRequest, res: Response) => {
    if (req.authUser && req.authSessionId) {
      store.revokeSession(req.authUser.id, req.authSessionId);
      store.audit('logout', req.authUser.id, 'Session signed out.');
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ user: toPublicUser(req.authUser!) });
  });

  app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res: Response) => {
    const patch: { displayName?: string; preferences?: Partial<UserPreferences> } = {};
    if (typeof req.body?.displayName === 'string') {
      patch.displayName = clampText(req.body.displayName, 80);
    }
    if (req.body?.preferences && typeof req.body.preferences === 'object') {
      const p = req.body.preferences as Record<string, unknown>;
      const safePrefs: Partial<UserPreferences> = {};
      if (p.language === 'en' || p.language === 'ta' || p.language === 'si') {
        safePrefs.language = p.language;
      }
      if (p.responseLanguage === 'auto' || p.responseLanguage === 'en' || p.responseLanguage === 'ta' || p.responseLanguage === 'si') {
        safePrefs.responseLanguage = p.responseLanguage;
      }
      if (p.theme === 'deep-black' || p.theme === 'midnight-blue') {
        safePrefs.theme = p.theme;
      }
      if (typeof p.defaultSpecialist === 'string') {
        safePrefs.defaultSpecialist = getSpecialistById(p.defaultSpecialist).id;
      }
      if (typeof p.defaultProvider === 'string' && p.defaultProvider === 'gemini') {
        safePrefs.defaultProvider = 'gemini';
      }
      if (typeof p.defaultModel === 'string') {
        safePrefs.defaultModel = getAllowedGeminiModel(p.defaultModel);
      }
      if (typeof p.useMemoryInChat === 'boolean') safePrefs.useMemoryInChat = p.useMemoryInChat;
      if (typeof p.notificationsEnabled === 'boolean') safePrefs.notificationsEnabled = p.notificationsEnabled;
      // Advertising remains disabled in V1.0 unless ADS_ENABLED is approved.
      safePrefs.advertisingOptIn = false;
      patch.preferences = safePrefs;
    }
    const updated = store.updateUser(req.authUser!.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ user: updated });
  });

  app.get('/api/auth/sessions', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ sessions: store.listSessions(req.authUser!.id, req.authSessionId!) });
  });

  app.delete('/api/auth/sessions/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const removed = store.revokeSession(req.authUser!.id, req.params.id);
    if (!removed) {
      res.status(404).json({ error: 'Session not found.' });
      return;
    }
    if (req.params.id === req.authSessionId) {
      clearSessionCookie(res);
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/export', requireAuth, (req: AuthedRequest, res: Response) => {
    const bundle = store.exportAccount(req.authUser!.id);
    if (!bundle) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.setHeader('Content-Disposition', 'attachment; filename="multiai-world-account-export.json"');
    res.json(bundle);
  });

  app.delete('/api/auth/account', requireAuth, (req: AuthedRequest, res: Response) => {
    if (req.body?.confirmation !== 'DELETE') {
      res.status(400).json({ error: 'Type DELETE to confirm account deletion.' });
      return;
    }
    store.deleteAccount(req.authUser!.id);
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // ---- Conversations ----
  app.get('/api/conversations', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ conversations: store.listConversations(req.authUser!.id) });
  });

  app.post('/api/conversations', requireAuth, (req: AuthedRequest, res: Response) => {
    const specialistId = getSpecialistById(req.body?.specialistId).id;
    const title = clampText(req.body?.title, 120) || 'New conversation';
    const projectId = typeof req.body?.projectId === 'string' && req.body.projectId ? req.body.projectId : null;
    if (projectId && !store.getProject(req.authUser!.id, projectId)) {
      res.status(404).json({ error: 'Target project not found.' });
      return;
    }
    const conversation = store.createConversation(req.authUser!.id, { title, specialistId, projectId });
    res.status(201).json({ conversation });
  });

  app.get('/api/conversations/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const conv = store.getConversation(req.authUser!.id, req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json({ conversation: conv });
  });

  app.patch('/api/conversations/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const patch: {
      title?: string;
      pinned?: boolean;
      archived?: boolean;
      projectId?: string | null;
      specialistId?: SpecialistId;
    } = {};
    if (typeof req.body?.title === 'string') patch.title = clampText(req.body.title, 120);
    if (typeof req.body?.pinned === 'boolean') patch.pinned = req.body.pinned;
    if (typeof req.body?.archived === 'boolean') patch.archived = req.body.archived;
    if (req.body?.projectId !== undefined) {
      patch.projectId = req.body.projectId === null || req.body.projectId === '' ? null : String(req.body.projectId);
    }
    if (typeof req.body?.specialistId === 'string') {
      patch.specialistId = getSpecialistById(req.body.specialistId).id;
    }
    const updated = store.updateConversation(req.authUser!.id, req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Conversation or destination project not found.' });
      return;
    }
    res.json({ conversation: updated });
  });

  app.delete('/api/conversations/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const ok = store.deleteConversation(req.authUser!.id, req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---- Transfer ----
  app.post('/api/transfer', requireAuth, (req: AuthedRequest, res: Response) => {
    const userId = req.authUser!.id;
    const sourceConversationId = typeof req.body?.sourceConversationId === 'string' ? req.body.sourceConversationId : '';
    const targetProjectId =
      req.body?.targetProjectId === null || req.body?.targetProjectId === ''
        ? null
        : typeof req.body?.targetProjectId === 'string'
        ? req.body.targetProjectId
        : null;

    const validation = validateTransferRequest({
      sourceConversationId,
      targetProjectId,
      availableConversationIds: store.listConversations(userId).map((c) => c.id),
      availableProjectIds: store.listProjects(userId).map((p) => p.id),
    });

    if (!validation.valid) {
      res.status(400).json({ error: validation.reason });
      return;
    }

    const updated = store.updateConversation(userId, sourceConversationId, { projectId: targetProjectId });
    if (!updated) {
      res.status(404).json({ error: 'Transfer failed — source or destination unavailable.' });
      return;
    }
    store.audit('conversation_transferred', userId, 'Conversation moved to destination project.');
    res.json({ conversation: updated });
  });

  // ---- Memories ----
  app.get('/api/memories', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ memories: store.listMemories(req.authUser!.id) });
  });

  app.post('/api/memories', requireAuth, (req: AuthedRequest, res: Response) => {
    const title = clampText(req.body?.title, 100);
    const content = clampText(req.body?.content, 1500);
    const category = ['preference', 'context', 'goal', 'fact'].includes(req.body?.category)
      ? req.body.category
      : 'context';
    const active = typeof req.body?.active === 'boolean' ? req.body.active : true;
    if (!title || !content) {
      res.status(400).json({ error: 'Memory title and content are required.' });
      return;
    }
    const memory = store.createMemory(req.authUser!.id, { title, content, category, active });
    res.status(201).json({ memory });
  });

  app.patch('/api/memories/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const patch: { title?: string; content?: string; category?: 'preference' | 'context' | 'goal' | 'fact'; active?: boolean } = {};
    if (typeof req.body?.title === 'string') patch.title = clampText(req.body.title, 100);
    if (typeof req.body?.content === 'string') patch.content = clampText(req.body.content, 1500);
    if (['preference', 'context', 'goal', 'fact'].includes(req.body?.category)) patch.category = req.body.category;
    if (typeof req.body?.active === 'boolean') patch.active = req.body.active;
    const updated = store.updateMemory(req.authUser!.id, req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Memory entry not found.' });
      return;
    }
    res.json({ memory: updated });
  });

  app.delete('/api/memories/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const ok = store.deleteMemory(req.authUser!.id, req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Memory entry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---- Projects ----
  app.get('/api/projects', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ projects: store.listProjects(req.authUser!.id) });
  });

  app.post('/api/projects', requireAuth, (req: AuthedRequest, res: Response) => {
    const name = clampText(req.body?.name, 80);
    const description = clampText(req.body?.description, 400);
    const contextInstructions = clampText(req.body?.contextInstructions, 2000);
    const defaultSpecialist = getSpecialistById(req.body?.defaultSpecialist).id;
    if (!name) {
      res.status(400).json({ error: 'Project name is required.' });
      return;
    }
    const project = store.createProject(req.authUser!.id, {
      name,
      description,
      contextInstructions,
      defaultSpecialist,
    });
    res.status(201).json({ project });
  });

  app.patch('/api/projects/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const patch: { name?: string; description?: string; contextInstructions?: string; defaultSpecialist?: SpecialistId } = {};
    if (typeof req.body?.name === 'string') patch.name = clampText(req.body.name, 80);
    if (typeof req.body?.description === 'string') patch.description = clampText(req.body.description, 400);
    if (typeof req.body?.contextInstructions === 'string') {
      patch.contextInstructions = clampText(req.body.contextInstructions, 2000);
    }
    if (typeof req.body?.defaultSpecialist === 'string') {
      patch.defaultSpecialist = getSpecialistById(req.body.defaultSpecialist).id;
    }
    const updated = store.updateProject(req.authUser!.id, req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project: updated });
  });

  app.delete('/api/projects/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const ok = store.deleteProject(req.authUser!.id, req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---- Files ----
  app.get('/api/files', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ files: store.listFiles(req.authUser!.id).map(toPublicFile) });
  });

  app.post('/api/files', requireAuth, (req: AuthedRequest, res: Response) => {
    const limit = uploadLimiter.check(getClientKey(req, `upload:${req.authUser!.id}`));
    if (!limit.allowed) {
      res.status(429).json({ error: `Too many uploads. Retry in ${limit.retryAfterSeconds}s.` });
      return;
    }
    const rawName = typeof req.body?.filename === 'string' ? req.body.filename : '';
    const mimeType = clampText(req.body?.mimeType, 100) || 'application/octet-stream';
    const base64Data = typeof req.body?.base64Data === 'string' ? req.body.base64Data : '';
    if (!rawName || !base64Data) {
      res.status(400).json({ error: 'Filename and file content are required.' });
      return;
    }
    const sanitizedName = sanitizeFilename(rawName);
    const buffer = Buffer.from(base64Data, 'base64');
    const check = validateUploadMetadata(sanitizedName, buffer.length);
    if (!check.valid) {
      res.status(400).json({ error: check.reason });
      return;
    }

    // Magic-byte validation for PDF uploads.
    if (check.extension === '.pdf') {
      const header = buffer.subarray(0, 5).toString('ascii');
      if (!header.startsWith('%PDF-')) {
        res.status(400).json({ error: 'Invalid PDF file signature.' });
        return;
      }
    }

    const extractedText = check.extension === '.pdf' ? '' : buffer.toString('utf8');
    const saved = store.saveFile({
      userId: req.authUser!.id,
      originalName: sanitizedName,
      mimeType,
      extension: check.extension,
      buffer,
      extractedText,
    });
    store.audit('file_uploaded', req.authUser!.id, `Uploaded ${check.extension} (${buffer.length} bytes).`);
    res.status(201).json({ file: toPublicFile(saved) });
  });

  app.get('/api/files/:id/content', requireAuth, (req: AuthedRequest, res: Response) => {
    const record = store.getFile(req.authUser!.id, req.params.id);
    if (!record) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.json({
      file: toPublicFile(record),
      extractedText: record.extractedText,
    });
  });

  app.delete('/api/files/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const ok = store.deleteFile(req.authUser!.id, req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---- AI Chat (17 Specialists via server-side Gemini Interactions API) ----
  app.post('/api/chat', resolveOptionalAuth, async (req: AuthedRequest, res: Response) => {
    const actorKey = req.authUser ? `chat:${req.authUser.id}` : getClientKey(req, 'chat-guest');
    const limit = chatLimiter.check(actorKey);
    if (!limit.allowed) {
      res.status(429).json({ error: `Rate limit reached. Retry in ${limit.retryAfterSeconds}s.` });
      return;
    }

    const isMutationWithCookie = Boolean(req.authUser && req.authViaCookie);
    if (isMutationWithCookie && !isValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }

    const prompt = clampText(req.body?.message, 12000);
    if (!prompt) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    const providerId: ProviderId = (req.body?.provider as ProviderId) || 'gemini';
    if (!isProviderUsable(providerId)) {
      res.status(503).json({
        error: `The selected AI provider (${providerId}) is not configured on this server.`,
      });
      return;
    }

    const model = getAllowedGeminiModel(req.body?.model);
    const wantsStream = req.body?.stream !== false;
    const autoRoute = req.body?.autoRoute === true || req.body?.specialistId === 'auto';
    const routing = autoRoute
      ? routeSpecialist(prompt)
      : {
          specialistId: getSpecialistById(req.body?.specialistId).id,
          confidence: 'high' as const,
          matchedKeywords: [] as string[],
        };
    const specialist = getSpecialistById(routing.specialistId);

    const responseLanguage: ResponseLanguage = ['auto', 'en', 'ta', 'si'].includes(req.body?.responseLanguage)
      ? req.body.responseLanguage
      : req.authUser?.preferences.responseLanguage || 'auto';

    // Build context strictly from user-owned records when authenticated.
    let conversationId: string | null =
      typeof req.body?.conversationId === 'string' && req.body.conversationId
        ? req.body.conversationId
        : null;
    let projectContext: string | null = null;
    let memoryLines: string[] = [];
    let documentSummary = '';
    const attachedPdfBlocks: Array<{ mimeType: string; data: string }> = [];
    const attachedFileIds: string[] = [];
    let historyForModel: Array<{ role: 'user' | 'assistant'; content: string }> = [];

    if (req.authUser) {
      const userId = req.authUser.id;
      if (conversationId) {
        const existing = store.getConversation(userId, conversationId);
        if (!existing) {
          res.status(404).json({ error: 'Conversation not found.' });
          return;
        }
        historyForModel = existing.messages.map((m) => ({ role: m.role, content: m.content }));
        if (existing.projectId) {
          const project = store.getProject(userId, existing.projectId);
          if (project?.contextInstructions) {
            projectContext = project.contextInstructions;
          }
        }
      } else {
        const requestedProjectId =
          typeof req.body?.projectId === 'string' && req.body.projectId ? req.body.projectId : null;
        if (requestedProjectId) {
          const proj = store.getProject(userId, requestedProjectId);
          if (!proj) {
            res.status(404).json({ error: 'Project not found.' });
            return;
          }
          if (proj.contextInstructions) projectContext = proj.contextInstructions;
        }
        const created = store.createConversation(userId, {
          title: prompt.replace(/\s+/g, ' ').slice(0, 60),
          specialistId: specialist.id,
          projectId: requestedProjectId,
        });
        conversationId = created.id;
      }

      if (req.authUser.preferences.useMemoryInChat) {
        memoryLines = store
          .listMemories(userId)
          .filter((m) => m.active)
          .slice(0, 12)
          .map((m) => `${m.title}: ${m.content}`);
      }

      if (Array.isArray(req.body?.attachedFileIds)) {
        const textChunks: string[] = [];
        for (const rawId of req.body.attachedFileIds.slice(0, 3)) {
          if (typeof rawId !== 'string') continue;
          const fileRecord = store.getFile(userId, rawId);
          if (!fileRecord) continue;
          attachedFileIds.push(fileRecord.id);
          if (fileRecord.extension === '.pdf') {
            const diskPath = safeResolveInside(store.uploadsDir, fileRecord.storageFilename);
            if (diskPath && fs.existsSync(diskPath)) {
              const pdfData = fs.readFileSync(diskPath).toString('base64');
              attachedPdfBlocks.push({ mimeType: 'application/pdf', data: pdfData });
            }
          } else if (fileRecord.extractedText) {
            textChunks.push(`--- File: ${fileRecord.originalName} ---\n${fileRecord.extractedText.slice(0, 10000)}`);
          }
        }
        documentSummary = textChunks.join('\n\n');
      }

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: prompt,
        specialistId: specialist.id,
        routedAutomatically: autoRoute,
        attachedFileIds: attachedFileIds.length > 0 ? attachedFileIds : undefined,
        createdAt: new Date().toISOString(),
      };
      store.appendMessage(userId, conversationId, userMsg);
    } else if (Array.isArray(req.body?.history)) {
      historyForModel = req.body.history
        .slice(-10)
        .filter(
          (h: unknown): h is { role: 'user' | 'assistant'; content: string } =>
            typeof h === 'object' &&
            h !== null &&
            ((h as { role?: unknown }).role === 'user' || (h as { role?: unknown }).role === 'assistant') &&
            typeof (h as { content?: unknown }).content === 'string'
        )
        .map((h: { role: 'user' | 'assistant'; content: string }) => ({
          role: h.role,
          content: h.content.slice(0, 6000),
        }));
    }

    const systemInstruction = buildSpecialistSystemPrompt(specialist, {
      responseLanguage,
      memories: memoryLines,
      projectContext,
      documentSummary,
    });

    const inputPayload = buildConversationInput(historyForModel, prompt, attachedPdfBlocks);

    if (!wantsStream) {
      try {
        const interaction = await geminiClient.interactions.create({
          model,
          input: inputPayload as Parameters<typeof geminiClient.interactions.create>[0]['input'],
          system_instruction: systemInstruction,
          store: false,
        });
        const reply = interaction.output_text ?? '';
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: reply,
          specialistId: specialist.id,
          provider: 'gemini',
          model,
          routedAutomatically: autoRoute,
          createdAt: new Date().toISOString(),
        };
        if (req.authUser && conversationId) {
          store.appendMessage(req.authUser.id, conversationId, assistantMsg);
        }
        res.json({
          conversationId,
          specialistId: specialist.id,
          specialistName: specialist.name,
          routedAutomatically: autoRoute,
          provider: 'gemini',
          model,
          message: assistantMsg,
        });
      } catch (err) {
        const mapped = formatGeminiError(err);
        res.status(mapped.status).json({ error: mapped.message });
      }
      return;
    }

    // Streaming SSE response
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (event: string, data: unknown) => {
      if (!res.writableEnded) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      }
    };

    sendEvent('meta', {
      conversationId,
      specialistId: specialist.id,
      specialistName: specialist.name,
      routedAutomatically: autoRoute,
      matchedKeywords: routing.matchedKeywords,
      provider: 'gemini',
      model,
    });

    let fullText = '';
    const abortController = new AbortController();
    const timeoutHandle = setTimeout(() => abortController.abort(), 55000);
    req.on('close', () => {
      abortController.abort();
    });

    try {
      const stream = await geminiClient.interactions.create({
        model,
        input: inputPayload as Parameters<typeof geminiClient.interactions.create>[0]['input'],
        system_instruction: systemInstruction,
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (abortController.signal.aborted) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          fullText += event.delta.text;
          sendEvent('delta', { text: event.delta.text });
        }
      }

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: fullText,
        specialistId: specialist.id,
        provider: 'gemini',
        model,
        routedAutomatically: autoRoute,
        createdAt: new Date().toISOString(),
      };

      if (req.authUser && conversationId && fullText.trim()) {
        store.appendMessage(req.authUser.id, conversationId, assistantMsg);
      }

      sendEvent('done', {
        conversationId,
        message: assistantMsg,
      });
    } catch (err) {
      const mapped = formatGeminiError(err);
      sendEvent('error', { error: mapped.message, status: mapped.status });
    } finally {
      clearTimeout(timeoutHandle);
      if (!res.writableEnded) res.end();
    }
  });

  // ---- Autopilot Multi-Specialist Collaboration ----
  app.post('/api/autopilot/plan', resolveOptionalAuth, (req: AuthedRequest, res: Response) => {
    const task = clampText(req.body?.task, 4000);
    if (!task) {
      res.status(400).json({ error: 'Please describe your task first.' });
      return;
    }
    const steps = planAutopilotSteps(task);
    res.json({
      id: crypto.randomUUID(),
      task,
      steps,
      status: 'planned',
    });
  });

  app.post('/api/autopilot/run', resolveOptionalAuth, async (req: AuthedRequest, res: Response) => {
    const actorKey = req.authUser ? `autopilot:${req.authUser.id}` : getClientKey(req, 'autopilot-guest');
    const limit = chatLimiter.check(actorKey);
    if (!limit.allowed) {
      res.status(429).json({ error: `Rate limit reached. Retry in ${limit.retryAfterSeconds}s.` });
      return;
    }
    const task = clampText(req.body?.task, 4000);
    if (!task) {
      res.status(400).json({ error: 'Please describe your task first.' });
      return;
    }
    if (!isGeminiConfigured()) {
      res.status(503).json({ error: 'Gemini provider is not configured on this server.' });
      return;
    }

    const responseLanguage: ResponseLanguage = ['auto', 'en', 'ta', 'si'].includes(req.body?.responseLanguage)
      ? req.body.responseLanguage
      : req.authUser?.preferences.responseLanguage || 'auto';

    const steps = planAutopilotSteps(task);
    const contextOutputs: string[] = [];

    for (const step of steps) {
      const spec = getSpecialistById(step.specialistId);
      const sys = buildSpecialistSystemPrompt(spec, { responseLanguage });
      const stepPrompt = [
        `Overall user task: ${task}`,
        `Your assigned step (${step.index}/${steps.length} — ${spec.name}): ${step.objective}`,
        contextOutputs.length > 0
          ? `Prior specialist outputs to build on:\n${contextOutputs.join('\n\n')}`
          : 'You are the first specialist in this workflow.',
        'Provide a concise, high-value, actionable contribution for this step (under 220 words).',
      ].join('\n\n');

      try {
        const result = await geminiClient.interactions.create({
          model: DEFAULT_GEMINI_MODEL,
          input: stepPrompt,
          system_instruction: sys,
          store: false,
        });
        const text = (result.output_text ?? '').trim();
        step.status = 'completed';
        step.output = text;
        contextOutputs.push(`[${spec.name}]\n${text}`);
      } catch (err) {
        const mapped = formatGeminiError(err);
        step.status = 'failed';
        step.error = mapped.message;
      }
    }

    const anyFailed = steps.some((s) => s.status === 'failed');
    let consolidatedResult = '';
    if (contextOutputs.length > 0) {
      try {
        const consolidation = await geminiClient.interactions.create({
          model: DEFAULT_GEMINI_MODEL,
          input: `Consolidate the specialist findings below into one clean, prioritized action plan for the user.\n\nTask: ${task}\n\n${contextOutputs.join('\n\n')}`,
          system_instruction: buildSpecialistSystemPrompt(getSpecialistById('general'), { responseLanguage }),
          store: false,
        });
        consolidatedResult = (consolidation.output_text ?? '').trim();
      } catch {
        consolidatedResult = contextOutputs.join('\n\n---\n\n');
      }
    }

    res.json({
      id: crypto.randomUUID(),
      userId: req.authUser?.id ?? null,
      task,
      status: anyFailed && contextOutputs.length === 0 ? 'failed' : 'completed',
      steps,
      consolidatedResult,
      createdAt: new Date().toISOString(),
    });
  });

  // Return 404 JSON for unknown /api routes.
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Global error handler — never leak stack traces.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({ error: 'Malformed JSON request body.' });
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MultiAI World V1.0 server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start MultiAI World server:', err);
  process.exit(1);
});

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  Conversation,
  MemoryItem,
  ProjectItem,
  PublicUser,
  UploadedFileItem,
  UserPreferences,
  UserSessionInfo,
} from '../src/shared/types';
import { hashToken, safeResolveInside } from './security';

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface StoredSession {
  id: string;
  userId: string;
  tokenHash: string;
  userAgent: string;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
}

export interface StoredFile extends UploadedFileItem {
  storageFilename: string;
  extractedText: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  event: string;
  actorUserId: string | null;
  detail: string;
}

export interface StoreSchema {
  version: number;
  users: StoredUser[];
  sessions: StoredSession[];
  conversations: Conversation[];
  memories: MemoryItem[];
  projects: ProjectItem[];
  files: StoredFile[];
  auditLog: AuditEntry[];
}

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'en',
  responseLanguage: 'auto',
  theme: 'deep-black',
  defaultSpecialist: 'general',
  defaultProvider: 'gemini',
  defaultModel: 'gemini-helium',
  useMemoryInChat: true,
  notificationsEnabled: true,
  advertisingOptIn: false,
};

function createEmptyStore(): StoreSchema {
  return {
    version: 1,
    users: [],
    sessions: [],
    conversations: [],
    memories: [],
    projects: [],
    files: [],
    auditLog: [],
  };
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _ignored, ...rest } = user;
  return rest;
}

export function toPublicFile(file: StoredFile): UploadedFileItem {
  const { storageFilename: _s, extractedText: _t, ...rest } = file;
  return rest;
}

export class LocalDataStore {
  private readonly storePath: string;
  public readonly uploadsDir: string;
  private data: StoreSchema;

  constructor(dataDir?: string) {
    const resolvedDir = dataDir ? path.resolve(dataDir) : path.resolve(process.cwd(), 'data');
    this.storePath = path.join(resolvedDir, 'multiai_store.json');
    this.uploadsDir = path.join(resolvedDir, 'uploads');
    fs.mkdirSync(this.uploadsDir, { recursive: true });
    this.data = this.load();
  }

  private load(): StoreSchema {
    try {
      if (!fs.existsSync(this.storePath)) {
        return createEmptyStore();
      }
      const raw = fs.readFileSync(this.storePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreSchema>;
      return {
        version: 1,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
        memories: Array.isArray(parsed.memories) ? parsed.memories : [],
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        files: Array.isArray(parsed.files) ? parsed.files : [],
        auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : [],
      };
    } catch {
      return createEmptyStore();
    }
  }

  private persist(): void {
    const tmpPath = `${this.storePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.data, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, this.storePath);
  }

  audit(event: string, actorUserId: string | null, detail: string): void {
    this.data.auditLog.push({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      event,
      actorUserId,
      detail: detail.slice(0, 240),
    });
    if (this.data.auditLog.length > 500) {
      this.data.auditLog = this.data.auditLog.slice(-500);
    }
    this.persist();
  }

  // ---- Users ----
  userCount(): number {
    return this.data.users.length;
  }

  findUserByEmail(email: string): StoredUser | undefined {
    const normalized = email.trim().toLowerCase();
    return this.data.users.find((u) => u.email.toLowerCase() === normalized);
  }

  findUserById(userId: string): StoredUser | undefined {
    return this.data.users.find((u) => u.id === userId);
  }

  createUser(params: {
    email: string;
    displayName: string;
    passwordHash: string;
    role: 'owner' | 'member';
  }): StoredUser {
    const now = new Date().toISOString();
    const user: StoredUser = {
      id: crypto.randomUUID(),
      email: params.email.trim().toLowerCase(),
      displayName: params.displayName.trim().slice(0, 80) || 'MultiAI User',
      passwordHash: params.passwordHash,
      role: params.role,
      emailVerified: false,
      plan: 'free',
      preferences: { ...DEFAULT_PREFERENCES },
      createdAt: now,
      updatedAt: now,
    };
    this.data.users.push(user);
    this.persist();
    return user;
  }

  updateUser(userId: string, patch: { displayName?: string; preferences?: Partial<UserPreferences> }): PublicUser | null {
    const user = this.findUserById(userId);
    if (!user) return null;
    if (typeof patch.displayName === 'string' && patch.displayName.trim()) {
      user.displayName = patch.displayName.trim().slice(0, 80);
    }
    if (patch.preferences) {
      user.preferences = { ...user.preferences, ...patch.preferences };
    }
    user.updatedAt = new Date().toISOString();
    this.persist();
    return toPublicUser(user);
  }

  deleteAccount(userId: string): boolean {
    const exists = this.data.users.some((u) => u.id === userId);
    if (!exists) return false;
    const userFiles = this.data.files.filter((f) => f.userId === userId);
    for (const file of userFiles) {
      const target = safeResolveInside(this.uploadsDir, file.storageFilename);
      if (target && fs.existsSync(target)) {
        try {
          fs.unlinkSync(target);
        } catch {
          // ignore cleanup failure
        }
      }
    }
    this.data.users = this.data.users.filter((u) => u.id !== userId);
    this.data.sessions = this.data.sessions.filter((s) => s.userId !== userId);
    this.data.conversations = this.data.conversations.filter((c) => c.userId !== userId);
    this.data.memories = this.data.memories.filter((m) => m.userId !== userId);
    this.data.projects = this.data.projects.filter((p) => p.userId !== userId);
    this.data.files = this.data.files.filter((f) => f.userId !== userId);
    this.audit('account_deleted', null, 'User account and associated data deleted.');
    return true;
  }

  exportAccount(userId: string) {
    const user = this.findUserById(userId);
    if (!user) return null;
    return {
      exportedAt: new Date().toISOString(),
      product: 'MultiAI World V1.0',
      user: toPublicUser(user),
      projects: this.listProjects(userId),
      memories: this.listMemories(userId),
      conversations: this.listConversations(userId),
      files: this.listFiles(userId).map(toPublicFile),
    };
  }

  // ---- Sessions ----
  createSession(userId: string, rawToken: string, userAgent: string, ttlMs: number): StoredSession {
    const now = new Date();
    const session: StoredSession = {
      id: crypto.randomUUID(),
      userId,
      tokenHash: hashToken(rawToken),
      userAgent: (userAgent || 'Browser').slice(0, 160),
      createdAt: now.toISOString(),
      lastActiveAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + ttlMs).toISOString(),
    };
    this.data.sessions.push(session);
    this.persist();
    return session;
  }

  findValidSession(rawToken: string): { session: StoredSession; user: StoredUser } | null {
    const hashed = hashToken(rawToken);
    const nowMs = Date.now();
    const session = this.data.sessions.find((s) => s.tokenHash === hashed);
    if (!session) return null;
    if (Date.parse(session.expiresAt) <= nowMs) {
      this.data.sessions = this.data.sessions.filter((s) => s.id !== session.id);
      this.persist();
      return null;
    }
    const user = this.findUserById(session.userId);
    if (!user) return null;
    session.lastActiveAt = new Date(nowMs).toISOString();
    return { session, user };
  }

  listSessions(userId: string, currentSessionId: string): UserSessionInfo[] {
    const nowMs = Date.now();
    return this.data.sessions
      .filter((s) => s.userId === userId && Date.parse(s.expiresAt) > nowMs)
      .sort((a, b) => Date.parse(b.lastActiveAt) - Date.parse(a.lastActiveAt))
      .map((s) => ({
        id: s.id,
        createdAt: s.createdAt,
        lastActiveAt: s.lastActiveAt,
        expiresAt: s.expiresAt,
        userAgent: s.userAgent,
        current: s.id === currentSessionId,
      }));
  }

  revokeSession(userId: string, sessionId: string): boolean {
    const before = this.data.sessions.length;
    this.data.sessions = this.data.sessions.filter((s) => !(s.userId === userId && s.id === sessionId));
    const removed = this.data.sessions.length < before;
    if (removed) this.persist();
    return removed;
  }

  // ---- Conversations ----
  listConversations(userId: string): Conversation[] {
    return this.data.conversations
      .filter((c) => c.userId === userId)
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      });
  }

  getConversation(userId: string, conversationId: string): Conversation | null {
    return this.data.conversations.find((c) => c.id === conversationId && c.userId === userId) ?? null;
  }

  createConversation(userId: string, input: {
    title?: string;
    specialistId: Conversation['specialistId'];
    projectId?: string | null;
  }): Conversation {
    const now = new Date().toISOString();
    const validProjectId = input.projectId && this.getProject(userId, input.projectId) ? input.projectId : null;
    const conv: Conversation = {
      id: crypto.randomUUID(),
      userId,
      title: (input.title || 'New conversation').trim().slice(0, 120),
      specialistId: input.specialistId,
      projectId: validProjectId,
      pinned: false,
      archived: false,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    this.data.conversations.push(conv);
    this.persist();
    return conv;
  }

  updateConversation(
    userId: string,
    conversationId: string,
    patch: { title?: string; pinned?: boolean; archived?: boolean; projectId?: string | null; specialistId?: Conversation['specialistId'] }
  ): Conversation | null {
    const conv = this.getConversation(userId, conversationId);
    if (!conv) return null;
    if (typeof patch.title === 'string' && patch.title.trim()) {
      conv.title = patch.title.trim().slice(0, 120);
    }
    if (typeof patch.pinned === 'boolean') conv.pinned = patch.pinned;
    if (typeof patch.archived === 'boolean') conv.archived = patch.archived;
    if (patch.specialistId) conv.specialistId = patch.specialistId;
    if (patch.projectId !== undefined) {
      if (patch.projectId === null || patch.projectId === '') {
        conv.projectId = null;
      } else if (this.getProject(userId, patch.projectId)) {
        conv.projectId = patch.projectId;
      } else {
        return null;
      }
    }
    conv.updatedAt = new Date().toISOString();
    this.persist();
    return conv;
  }

  appendMessage(userId: string, conversationId: string, message: Conversation['messages'][number]): Conversation | null {
    const conv = this.getConversation(userId, conversationId);
    if (!conv) return null;
    conv.messages.push(message);
    if (conv.messages.length === 1 && message.role === 'user' && conv.title === 'New conversation') {
      conv.title = message.content.trim().replace(/\s+/g, ' ').slice(0, 60) || 'Conversation';
    }
    conv.updatedAt = new Date().toISOString();
    this.persist();
    return conv;
  }

  deleteConversation(userId: string, conversationId: string): boolean {
    const before = this.data.conversations.length;
    this.data.conversations = this.data.conversations.filter(
      (c) => !(c.id === conversationId && c.userId === userId)
    );
    const removed = this.data.conversations.length < before;
    if (removed) this.persist();
    return removed;
  }

  // ---- Memories ----
  listMemories(userId: string): MemoryItem[] {
    return this.data.memories
      .filter((m) => m.userId === userId)
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  }

  createMemory(
    userId: string,
    input: Pick<MemoryItem, 'title' | 'content' | 'category' | 'active'>
  ): MemoryItem {
    const now = new Date().toISOString();
    const item: MemoryItem = {
      id: crypto.randomUUID(),
      userId,
      title: input.title.trim().slice(0, 100),
      content: input.content.trim().slice(0, 1500),
      category: input.category,
      active: input.active,
      createdAt: now,
      updatedAt: now,
    };
    this.data.memories.push(item);
    this.persist();
    return item;
  }

  updateMemory(
    userId: string,
    memoryId: string,
    patch: Partial<Pick<MemoryItem, 'title' | 'content' | 'category' | 'active'>>
  ): MemoryItem | null {
    const item = this.data.memories.find((m) => m.id === memoryId && m.userId === userId);
    if (!item) return null;
    if (typeof patch.title === 'string' && patch.title.trim()) item.title = patch.title.trim().slice(0, 100);
    if (typeof patch.content === 'string' && patch.content.trim()) item.content = patch.content.trim().slice(0, 1500);
    if (patch.category) item.category = patch.category;
    if (typeof patch.active === 'boolean') item.active = patch.active;
    item.updatedAt = new Date().toISOString();
    this.persist();
    return item;
  }

  deleteMemory(userId: string, memoryId: string): boolean {
    const before = this.data.memories.length;
    this.data.memories = this.data.memories.filter((m) => !(m.id === memoryId && m.userId === userId));
    const removed = this.data.memories.length < before;
    if (removed) this.persist();
    return removed;
  }

  // ---- Projects ----
  listProjects(userId: string): ProjectItem[] {
    return this.data.projects
      .filter((p) => p.userId === userId)
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  }

  getProject(userId: string, projectId: string): ProjectItem | null {
    return this.data.projects.find((p) => p.id === projectId && p.userId === userId) ?? null;
  }

  createProject(
    userId: string,
    input: Pick<ProjectItem, 'name' | 'description' | 'contextInstructions' | 'defaultSpecialist'>
  ): ProjectItem {
    const now = new Date().toISOString();
    const project: ProjectItem = {
      id: crypto.randomUUID(),
      userId,
      name: input.name.trim().slice(0, 80),
      description: input.description.trim().slice(0, 400),
      contextInstructions: input.contextInstructions.trim().slice(0, 2000),
      defaultSpecialist: input.defaultSpecialist,
      createdAt: now,
      updatedAt: now,
    };
    this.data.projects.push(project);
    this.persist();
    return project;
  }

  updateProject(
    userId: string,
    projectId: string,
    patch: Partial<Pick<ProjectItem, 'name' | 'description' | 'contextInstructions' | 'defaultSpecialist'>>
  ): ProjectItem | null {
    const project = this.getProject(userId, projectId);
    if (!project) return null;
    if (typeof patch.name === 'string' && patch.name.trim()) project.name = patch.name.trim().slice(0, 80);
    if (typeof patch.description === 'string') project.description = patch.description.trim().slice(0, 400);
    if (typeof patch.contextInstructions === 'string') {
      project.contextInstructions = patch.contextInstructions.trim().slice(0, 2000);
    }
    if (patch.defaultSpecialist) project.defaultSpecialist = patch.defaultSpecialist;
    project.updatedAt = new Date().toISOString();
    this.persist();
    return project;
  }

  deleteProject(userId: string, projectId: string): boolean {
    const before = this.data.projects.length;
    this.data.projects = this.data.projects.filter((p) => !(p.id === projectId && p.userId === userId));
    const removed = this.data.projects.length < before;
    if (removed) {
      // Unassign linked conversations without deleting them.
      for (const conv of this.data.conversations) {
        if (conv.userId === userId && conv.projectId === projectId) {
          conv.projectId = null;
          conv.updatedAt = new Date().toISOString();
        }
      }
      this.persist();
    }
    return removed;
  }

  // ---- Files ----
  listFiles(userId: string): StoredFile[] {
    return this.data.files
      .filter((f) => f.userId === userId)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }

  getFile(userId: string, fileId: string): StoredFile | null {
    return this.data.files.find((f) => f.id === fileId && f.userId === userId) ?? null;
  }

  saveFile(params: {
    userId: string;
    originalName: string;
    mimeType: string;
    extension: string;
    buffer: Buffer;
    extractedText: string;
  }): StoredFile {
    const id = crypto.randomUUID();
    const storageFilename = `${id}${params.extension}`;
    const target = safeResolveInside(this.uploadsDir, storageFilename);
    if (!target) {
      throw new Error('Invalid storage path.');
    }
    fs.writeFileSync(target, params.buffer, { mode: 0o600 });
    const record: StoredFile = {
      id,
      userId: params.userId,
      originalName: params.originalName,
      mimeType: params.mimeType,
      sizeBytes: params.buffer.length,
      extension: params.extension,
      extractedText: params.extractedText.slice(0, 40000),
      extractedCharCount: params.extractedText.length,
      hasExtractedText: params.extractedText.trim().length > 0,
      storageFilename,
      createdAt: new Date().toISOString(),
    };
    this.data.files.push(record);
    this.persist();
    return record;
  }

  deleteFile(userId: string, fileId: string): boolean {
    const record = this.getFile(userId, fileId);
    if (!record) return false;
    const target = safeResolveInside(this.uploadsDir, record.storageFilename);
    if (target && fs.existsSync(target)) {
      try {
        fs.unlinkSync(target);
      } catch {
        // ignore missing file
      }
    }
    this.data.files = this.data.files.filter((f) => !(f.id === fileId && f.userId === userId));
    this.persist();
    return true;
  }
}

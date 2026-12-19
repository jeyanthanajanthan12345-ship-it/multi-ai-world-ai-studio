export type UILanguage = 'en' | 'ta' | 'si';
export type ResponseLanguage = 'auto' | 'en' | 'ta' | 'si';
export type AppTheme = 'deep-black' | 'midnight-blue';

export type NavSection =
  | 'dashboard'
  | 'chat'
  | 'search'
  | 'memory'
  | 'transfer'
  | 'projects'
  | 'autopilot'
  | 'explore'
  | 'settings'
  | 'help'
  | 'about'
  | 'privacy'
  | 'terms';

export type SpecialistId =
  | 'general'
  | 'coding'
  | 'mathematics'
  | 'education'
  | 'writing'
  | 'translation'
  | 'business'
  | 'science'
  | 'data-analysis'
  | 'ai-ml'
  | 'research'
  | 'data-engineering'
  | 'cybersecurity'
  | 'english-learning'
  | 'creative-writing'
  | 'finance'
  | 'marketing';

export type SpecialistCategory =
  | 'core'
  | 'technical'
  | 'academic'
  | 'language'
  | 'strategy';

export interface SpecialistDefinition {
  id: SpecialistId;
  nameKey: string;
  shortDescKey: string;
  name: string;
  shortDescription: string;
  category: SpecialistCategory;
  iconName: string;
  accentFrom: string;
  accentTo: string;
  keywords: string[];
  quickPrompts: string[];
  systemInstruction: string;
}

export type ProviderId = 'gemini' | 'ollama' | 'groq' | 'openai-compat';

export interface ProviderStatus {
  id: ProviderId;
  name: string;
  configured: boolean;
  connected: boolean;
  streamingSupported: boolean;
  defaultModel: string;
  models: string[];
  reason: string;
}

export type IntegrationStatus =
  | 'Available'
  | 'Configured'
  | 'Connected'
  | 'Executable'
  | 'Not supported'
  | 'Not verified';

export interface DeveloperIntegration {
  id: string;
  name: string;
  category: 'CLI Agent' | 'Desktop Agent' | 'IDE Assistant' | 'Shell';
  description: string;
  status: IntegrationStatus;
  executableInSandbox: boolean;
  docsUrl: string | null;
  statusReason: string;
}

export interface UserPreferences {
  language: UILanguage;
  responseLanguage: ResponseLanguage;
  theme: AppTheme;
  defaultSpecialist: SpecialistId;
  defaultProvider: ProviderId;
  defaultModel: string;
  useMemoryInChat: boolean;
  notificationsEnabled: boolean;
  advertisingOptIn: boolean;
}

export interface PublicUser {
  id: string;
  email: string;
  displayName: string;
  role: 'owner' | 'member';
  emailVerified: boolean;
  plan: 'free';
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface UserSessionInfo {
  id: string;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  userAgent: string;
  current: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  specialistId: SpecialistId;
  provider?: ProviderId;
  model?: string;
  routedAutomatically?: boolean;
  attachedFileIds?: string[];
  createdAt: string;
  error?: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  specialistId: SpecialistId;
  projectId: string | null;
  pinned: boolean;
  archived: boolean;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface MemoryItem {
  id: string;
  userId: string;
  title: string;
  content: string;
  category: 'preference' | 'context' | 'goal' | 'fact';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  userId: string;
  name: string;
  description: string;
  contextInstructions: string;
  defaultSpecialist: SpecialistId;
  createdAt: string;
  updatedAt: string;
}

export interface UploadedFileItem {
  id: string;
  userId: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  extractedCharCount: number;
  extension: string;
  hasExtractedText: boolean;
  createdAt: string;
}

export interface AutopilotStep {
  index: number;
  specialistId: SpecialistId;
  specialistName: string;
  objective: string;
  requiresConfirmation: boolean;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'awaiting_confirmation';
  output?: string;
  error?: string;
}

export interface AutopilotRun {
  id: string;
  userId: string | null;
  task: string;
  status: 'planned' | 'running' | 'completed' | 'failed';
  steps: AutopilotStep[];
  consolidatedResult?: string;
  createdAt: string;
}

export interface HealthStatus {
  status: 'ok' | 'degraded';
  version: string;
  timestamp: string;
  services: {
    geminiApi: { configured: boolean; defaultModel: string };
    persistence: { type: string; status: string };
    postgresNeon: { status: 'BLOCKED'; reason: string };
    objectStorageR2: { status: 'BLOCKED'; reason: string };
    smtpEmail: { status: 'BLOCKED'; reason: string };
    publicSignup: { enabled: boolean; reason: string };
    advertising: { enabled: boolean; reason: string };
  };
  providers: ProviderStatus[];
}

export interface AuthBootstrapState {
  requiresSetup: boolean;
  publicSignupEnabled: boolean;
  user: PublicUser | null;
}

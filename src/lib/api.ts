import type {
  AuthBootstrapState,
  AutopilotRun,
  Conversation,
  HealthStatus,
  MemoryItem,
  ProjectItem,
  ProviderId,
  ProviderStatus,
  PublicUser,
  ResponseLanguage,
  SpecialistId,
  UploadedFileItem,
  UserPreferences,
  UserSessionInfo,
} from '../shared/types';

// Session token held strictly in JS memory (never stored in localStorage/sessionStorage).
let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

function buildHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-MAW-Request': '1',
    ...extra,
  };
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return headers;
}

async function apiJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: buildHeaders(options.headers as Record<string, string> | undefined),
  });
  const text = await res.text();
  let data: unknown = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    const errMsg =
      typeof data === 'object' && data !== null && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
    const err = new Error(errMsg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export const api = {
  getHealth: () => apiJson<HealthStatus>('/api/health'),
  getProviders: () => apiJson<{ providers: ProviderStatus[]; specialistsCount: number }>('/api/providers'),
  getAuthStatus: () => apiJson<AuthBootstrapState>('/api/auth/status'),

  bootstrapOwner: async (body: { email: string; displayName: string; password: string }) => {
    const data = await apiJson<{ user: PublicUser; token: string }>('/api/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    setAuthToken(data.token);
    return data.user;
  },

  login: async (body: { email: string; password: string }) => {
    const data = await apiJson<{ user: PublicUser; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    setAuthToken(data.token);
    return data.user;
  },

  register: async (body: { email: string; displayName: string; password: string }) => {
    const data = await apiJson<{ user: PublicUser; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    setAuthToken(data.token);
    return data.user;
  },

  logout: async () => {
    try {
      await apiJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
    }
  },

  updateProfile: (patch: { displayName?: string; preferences?: Partial<UserPreferences> }) =>
    apiJson<{ user: PublicUser }>('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(patch) }),

  getSessions: () => apiJson<{ sessions: UserSessionInfo[] }>('/api/auth/sessions'),
  revokeSession: (id: string) => apiJson<{ ok: boolean }>(`/api/auth/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  exportAccount: () => apiJson<Record<string, unknown>>('/api/auth/export'),
  deleteAccount: async (confirmation: string) => {
    const res = await apiJson<{ ok: boolean }>('/api/auth/account', {
      method: 'DELETE',
      body: JSON.stringify({ confirmation }),
    });
    setAuthToken(null);
    return res;
  },

  // Conversations
  listConversations: () => apiJson<{ conversations: Conversation[] }>('/api/conversations'),
  createConversation: (body: { title?: string; specialistId: SpecialistId; projectId?: string | null }) =>
    apiJson<{ conversation: Conversation }>('/api/conversations', { method: 'POST', body: JSON.stringify(body) }),
  updateConversation: (
    id: string,
    patch: { title?: string; pinned?: boolean; archived?: boolean; projectId?: string | null; specialistId?: SpecialistId }
  ) =>
    apiJson<{ conversation: Conversation }>(`/api/conversations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteConversation: (id: string) =>
    apiJson<{ ok: boolean }>(`/api/conversations/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  transferConversation: (body: { sourceConversationId: string; targetProjectId: string | null }) =>
    apiJson<{ conversation: Conversation }>('/api/transfer', { method: 'POST', body: JSON.stringify(body) }),

  // Memories
  listMemories: () => apiJson<{ memories: MemoryItem[] }>('/api/memories'),
  createMemory: (body: Pick<MemoryItem, 'title' | 'content' | 'category' | 'active'>) =>
    apiJson<{ memory: MemoryItem }>('/api/memories', { method: 'POST', body: JSON.stringify(body) }),
  updateMemory: (id: string, patch: Partial<Pick<MemoryItem, 'title' | 'content' | 'category' | 'active'>>) =>
    apiJson<{ memory: MemoryItem }>(`/api/memories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteMemory: (id: string) => apiJson<{ ok: boolean }>(`/api/memories/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Projects
  listProjects: () => apiJson<{ projects: ProjectItem[] }>('/api/projects'),
  createProject: (body: Pick<ProjectItem, 'name' | 'description' | 'contextInstructions' | 'defaultSpecialist'>) =>
    apiJson<{ project: ProjectItem }>('/api/projects', { method: 'POST', body: JSON.stringify(body) }),
  updateProject: (
    id: string,
    patch: Partial<Pick<ProjectItem, 'name' | 'description' | 'contextInstructions' | 'defaultSpecialist'>>
  ) =>
    apiJson<{ project: ProjectItem }>(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteProject: (id: string) => apiJson<{ ok: boolean }>(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Files
  listFiles: () => apiJson<{ files: UploadedFileItem[] }>('/api/files'),
  uploadFile: (body: { filename: string; mimeType: string; base64Data: string }) =>
    apiJson<{ file: UploadedFileItem }>('/api/files', { method: 'POST', body: JSON.stringify(body) }),
  deleteFile: (id: string) => apiJson<{ ok: boolean }>(`/api/files/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Autopilot
  planAutopilot: (task: string) =>
    apiJson<AutopilotRun>('/api/autopilot/plan', { method: 'POST', body: JSON.stringify({ task }) }),
  runAutopilot: (task: string, responseLanguage: ResponseLanguage) =>
    apiJson<AutopilotRun>('/api/autopilot/run', { method: 'POST', body: JSON.stringify({ task, responseLanguage }) }),
};

export interface StreamCallbacks {
  onMeta?: (meta: {
    conversationId: string | null;
    specialistId: SpecialistId;
    specialistName: string;
    routedAutomatically: boolean;
    provider: ProviderId;
    model: string;
  }) => void;
  onDelta?: (text: string) => void;
  onDone?: (payload: { conversationId: string | null; message: { id: string; content: string; specialistId: SpecialistId; provider?: ProviderId; model?: string; createdAt: string } }) => void;
  onError?: (message: string) => void;
}

export async function streamChat(
  body: {
    message: string;
    conversationId?: string | null;
    projectId?: string | null;
    specialistId: SpecialistId | 'auto';
    autoRoute: boolean;
    provider: ProviderId;
    model: string;
    responseLanguage: ResponseLanguage;
    attachedFileIds?: string[];
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  },
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(),
    body: JSON.stringify({ ...body, stream: true }),
    signal,
  });

  if (!res.ok) {
    let errText = `Request failed (${res.status})`;
    try {
      const json = (await res.json()) as { error?: string };
      if (json.error) errText = json.error;
    } catch {
      // ignore
    }
    callbacks.onError?.(errText);
    return;
  }

  const reader = res.body?.getReader();
  if (!reader) {
    callbacks.onError?.('Streaming response unavailable.');
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() ?? '';

    for (const block of blocks) {
      const lines = block.split('\n');
      let eventName = 'message';
      let dataRaw = '';
      for (const line of lines) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataRaw += line.slice(5).trim();
      }
      if (!dataRaw) continue;
      try {
        const parsed = JSON.parse(dataRaw);
        if (eventName === 'meta') callbacks.onMeta?.(parsed);
        else if (eventName === 'delta' && typeof parsed.text === 'string') callbacks.onDelta?.(parsed.text);
        else if (eventName === 'done') callbacks.onDone?.(parsed);
        else if (eventName === 'error') callbacks.onError?.(parsed.error || 'AI stream error.');
      } catch {
        // skip malformed chunk
      }
    }
  }
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

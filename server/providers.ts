import { GoogleGenAI } from '@google/genai';
import type { ProviderId, ProviderStatus } from '../src/shared/types';

export const DEFAULT_GEMINI_MODEL = 'gemini-helium';

const geminiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

export function getProviderStatuses(): ProviderStatus[] {
  const geminiReady = isGeminiConfigured();
  const ollamaUrl = process.env.OLLAMA_BASE_URL?.trim();
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const compatUrl = process.env.OPENAI_COMPAT_BASE_URL?.trim();
  const compatKey = process.env.OPENAI_COMPAT_API_KEY?.trim();
  const compatModel = process.env.OPENAI_COMPAT_MODEL?.trim() || 'configured-model';

  return [
    {
      id: 'gemini',
      name: 'Gemini (Interactions API)',
      configured: geminiReady,
      connected: geminiReady,
      streamingSupported: true,
      defaultModel: DEFAULT_GEMINI_MODEL,
      models: [DEFAULT_GEMINI_MODEL, 'gemini-3.5-flash-lite'],
      reason: geminiReady
        ? 'Server-side GEMINI_API_KEY detected and routed via @google/genai Interactions API.'
        : 'GEMINI_API_KEY is not configured in server secrets.',
    },
    {
      id: 'ollama',
      name: 'Ollama (Local / Remote)',
      configured: Boolean(ollamaUrl),
      connected: false,
      streamingSupported: false,
      defaultModel: 'llama3.2',
      models: [],
      reason: ollamaUrl
        ? 'OLLAMA_BASE_URL is set, connectivity not verified in V1.0 health check.'
        : 'Not configured. Set OLLAMA_BASE_URL on the server to enable.',
    },
    {
      id: 'groq',
      name: 'Groq',
      configured: Boolean(groqKey),
      connected: false,
      streamingSupported: false,
      defaultModel: 'llama-3.3-70b-versatile',
      models: [],
      reason: groqKey
        ? 'GROQ_API_KEY is set, adapter verification pending.'
        : 'Not configured. Set GROQ_API_KEY on the server to enable.',
    },
    {
      id: 'openai-compat',
      name: 'OpenAI-Compatible Endpoint',
      configured: Boolean(compatUrl && compatKey),
      connected: false,
      streamingSupported: false,
      defaultModel: compatModel,
      models: compatUrl && compatKey ? [compatModel] : [],
      reason:
        compatUrl && compatKey
          ? 'Endpoint configured, live probe not yet executed.'
          : 'Not configured. Set OPENAI_COMPAT_BASE_URL and OPENAI_COMPAT_API_KEY on the server.',
    },
  ];
}

export function getAllowedGeminiModel(requestedModel?: string): string {
  const allowed = new Set([DEFAULT_GEMINI_MODEL, 'gemini-3.5-flash-lite']);
  if (requestedModel && allowed.has(requestedModel)) {
    return requestedModel;
  }
  return DEFAULT_GEMINI_MODEL;
}

export function isProviderUsable(providerId: ProviderId): boolean {
  if (providerId === 'gemini') return isGeminiConfigured();
  return false;
}

export function formatGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error ?? 'Unknown error');
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 503,
      message: 'The configured server API key was rejected or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI provider quota was reached (429). Please retry shortly or check your API tier.',
    };
  }
  if (raw.includes('abort') || raw.includes('timeout') || raw.includes('Timeout')) {
    return {
      status: 504,
      message: 'The AI provider request timed out. Please retry with a shorter prompt.',
    };
  }
  return {
    status: 502,
    message: 'Unable to complete the AI request right now. Please retry.',
  };
}

export { geminiClient };

import { ALLOWED_UPLOAD_EXTENSIONS, MAX_UPLOAD_SIZE_BYTES } from './founder';

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validatePasswordStrength(password: string): { valid: boolean; reason?: string } {
  if (typeof password !== 'string' || password.length < 10) {
    return { valid: false, reason: 'Password must be at least 10 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, reason: 'Password must not exceed 128 characters.' };
  }
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  if (!hasLetter || !hasNumber) {
    return { valid: false, reason: 'Password must include both letters and numbers.' };
  }
  return { valid: true };
}

export function sanitizeFilename(rawName: string): string {
  const base = rawName.replace(/[/\\]/g, '_').replace(/[^\w.\-\s()]/g, '').trim();
  const collapsed = base.replace(/\s+/g, '_').replace(/\.{2,}/g, '.');
  return collapsed.slice(0, 120) || 'document.txt';
}

export function getFileExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  if (idx <= 0 || idx === filename.length - 1) return '';
  return filename.slice(idx).toLowerCase();
}

export function validateUploadMetadata(filename: string, sizeBytes: number): {
  valid: boolean;
  extension: string;
  reason?: string;
} {
  const extension = getFileExtension(filename);
  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(extension as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number])) {
    return {
      valid: false,
      extension,
      reason: `Unsupported file type (${extension || 'unknown'}). Supported: ${ALLOWED_UPLOAD_EXTENSIONS.join(', ')}`,
    };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { valid: false, extension, reason: 'File is empty.' };
  }
  if (sizeBytes > MAX_UPLOAD_SIZE_BYTES) {
    return { valid: false, extension, reason: 'File exceeds the 5 MB upload limit.' };
  }
  return { valid: true, extension };
}

export function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function clampText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLength);
}

export function validateTransferRequest(payload: {
  sourceConversationId?: string;
  targetProjectId?: string | null;
  availableConversationIds: string[];
  availableProjectIds: string[];
}): { valid: boolean; reason?: string } {
  if (!payload.sourceConversationId || !payload.availableConversationIds.includes(payload.sourceConversationId)) {
    return { valid: false, reason: 'Select a valid source conversation that you own.' };
  }
  if (payload.targetProjectId !== null && payload.targetProjectId !== undefined && payload.targetProjectId !== '') {
    if (!payload.availableProjectIds.includes(payload.targetProjectId)) {
      return { valid: false, reason: 'Select a valid destination project that you own.' };
    }
  }
  return { valid: true };
}

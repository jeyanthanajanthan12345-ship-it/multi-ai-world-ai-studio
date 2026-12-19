import React, { useRef, useState } from 'react';
import { AlertCircle, Paperclip, Send, Square, X } from 'lucide-react';
import type {
  ProviderId,
  ProviderStatus,
  ResponseLanguage,
  SpecialistId,
  UILanguage,
  UploadedFileItem,
} from '../shared/types';
import { SPECIALISTS } from '../shared/specialists';
import { ALLOWED_UPLOAD_EXTENSIONS } from '../shared/founder';
import { translate } from '../i18n';

interface ChatComposerProps {
  language: UILanguage;
  value: string;
  onChange: (next: string) => void;
  onSend: () => void;
  onStop?: () => void;
  isLoading: boolean;
  error?: string | null;
  specialistSelection: SpecialistId | 'auto';
  onSpecialistChange: (next: SpecialistId | 'auto') => void;
  provider: ProviderId;
  onProviderChange: (next: ProviderId) => void;
  model: string;
  onModelChange: (next: string) => void;
  providers: ProviderStatus[];
  responseLanguage: ResponseLanguage;
  onResponseLanguageChange: (next: ResponseLanguage) => void;
  attachedFiles: UploadedFileItem[];
  onUploadFile?: (file: File) => Promise<void>;
  onRemoveAttachment?: (fileId: string) => void;
  isAuthenticated: boolean;
  memoryActiveCount?: number;
  activeProjectName?: string | null;
  compact?: boolean;
}

export function ChatComposer({
  language,
  value,
  onChange,
  onSend,
  onStop,
  isLoading,
  error,
  specialistSelection,
  onSpecialistChange,
  provider,
  onProviderChange,
  model,
  onModelChange,
  providers,
  responseLanguage,
  onResponseLanguageChange,
  attachedFiles,
  onUploadFile,
  onRemoveAttachment,
  isAuthenticated,
  memoryActiveCount = 0,
  activeProjectName,
  compact = false,
}: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const displayError = localError || error;

  const handleSubmit = () => {
    if (isLoading) return;
    if (!value.trim()) {
      setLocalError(translate(language, 'composer.emptyError'));
      return;
    }
    setLocalError(null);
    onSend();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onUploadFile) return;
    setLocalError(null);
    setUploading(true);
    try {
      await onUploadFile(file);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-input)] transition-colors focus-within:border-violet-400/70">
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 px-4 pt-3 text-xs text-[var(--text-secondary)]">
            <span className="text-[var(--text-muted)]">{translate(language, 'composer.attachedFiles')}:</span>
            {attachedFiles.map((f) => (
              <span
                key={f.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.06] text-[var(--text-primary)]"
              >
                <span className="truncate max-w-[160px]">{f.originalName}</span>
                {onRemoveAttachment && (
                  <button
                    type="button"
                    onClick={() => onRemoveAttachment(f.id)}
                    aria-label={`${translate(language, 'composer.removeAttachment')} ${f.originalName}`}
                    className="text-[var(--text-muted)] hover:text-white focus-ring rounded"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        <label htmlFor="maw-composer-input" className="sr-only">
          {translate(language, 'composer.placeholder')}
        </label>
        <textarea
          id="maw-composer-input"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (localError) setLocalError(null);
          }}
          onKeyDown={handleKeyDown}
          rows={compact ? 2 : 3}
          placeholder={translate(language, 'composer.placeholder')}
          className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Specialist selector */}
            <label className="sr-only" htmlFor="maw-specialist-select">
              {translate(language, 'composer.manualSpecialist')}
            </label>
            <select
              id="maw-specialist-select"
              value={specialistSelection}
              onChange={(e) => onSpecialistChange(e.target.value as SpecialistId | 'auto')}
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] focus-ring max-w-[172px]"
            >
              <option value="auto">{translate(language, 'composer.autoRoute')}</option>
              {SPECIALISTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {translate(language, s.nameKey as Parameters<typeof translate>[1])}
                </option>
              ))}
            </select>

            {/* Response language */}
            <label className="sr-only" htmlFor="maw-reply-lang-select">
              {translate(language, 'composer.responseLang')}
            </label>
            <select
              id="maw-reply-lang-select"
              value={responseLanguage}
              onChange={(e) => onResponseLanguageChange(e.target.value as ResponseLanguage)}
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] focus-ring"
            >
              <option value="auto">{translate(language, 'composer.langAuto')}</option>
              <option value="en">{translate(language, 'composer.langEn')}</option>
              <option value="ta">{translate(language, 'composer.langTa')}</option>
              <option value="si">{translate(language, 'composer.langSi')}</option>
            </select>

            {/* File attach */}
            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_UPLOAD_EXTENSIONS.join(',')}
              onChange={handleFileChange}
              className="hidden"
              tabIndex={-1}
            />
            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  setLocalError(translate(language, 'files.authRequired'));
                  return;
                }
                fileInputRef.current?.click();
              }}
              disabled={uploading || isLoading}
              aria-label={translate(language, 'action.attach')}
              title={translate(language, 'files.supported')}
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-50 focus-ring"
            >
              <Paperclip className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isLoading && onStop ? (
              <button
                type="button"
                onClick={onStop}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] focus-ring whitespace-nowrap shrink-0"
              >
                <Square className="w-3.5 h-3.5" />
                <span>{translate(language, 'action.stop')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading || uploading}
                aria-label={translate(language, 'action.send')}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg accent-button text-xs font-semibold disabled:opacity-50 focus-ring whitespace-nowrap shrink-0 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{uploading ? '…' : translate(language, 'action.send')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Inline error feedback */}
      {displayError && (
        <div role="alert" className="mt-2 flex items-start gap-2 text-xs text-rose-400 px-1">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <span>{displayError}</span>
        </div>
      )}

      {/* Unboxed quiet context line */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center gap-2">
          <span>{translate(language, 'composer.hint')}</span>
          {activeProjectName && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-cyan-400">{translate(language, 'composer.projectActive')}: {activeProjectName}</span>
            </>
          )}
          {memoryActiveCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{translate(language, 'composer.memoryActive')} ({memoryActiveCount})</span>
            </>
          )}
        </div>
        <span className="hidden sm:inline">{translate(language, 'composer.modelNote')}</span>
      </div>
    </div>
  );
}

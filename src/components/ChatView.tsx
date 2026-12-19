import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Check,
  Copy,
  Pin,
  PinOff,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type {
  ChatMessage,
  Conversation,
  ProjectItem,
  ProviderId,
  ProviderStatus,
  ResponseLanguage,
  SpecialistId,
  UILanguage,
  UploadedFileItem,
} from '../shared/types';
import { getSpecialistById } from '../shared/specialists';
import { translate } from '../i18n';
import { SpecialistIcon } from './SpecialistIcon';
import { SafeMarkdown } from './SafeMarkdown';
import { ChatComposer } from './ChatComposer';

interface ChatViewProps {
  language: UILanguage;
  conversation: Conversation | null;
  messages: ChatMessage[];
  streamingText: string;
  streamingSpecialistId: SpecialistId | null;
  isAuthenticated: boolean;
  projects: ProjectItem[];
  onRenameConversation: (title: string) => void;
  onTogglePin: () => void;
  onToggleArchive: () => void;
  onAssignProject: (projectId: string | null) => void;
  onDeleteConversation: () => void;
  composerValue: string;
  onComposerChange: (next: string) => void;
  onSend: () => void;
  onRetryLast: () => void;
  onStop: () => void;
  isLoading: boolean;
  chatError: string | null;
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
  onUploadFile: (file: File) => Promise<void>;
  onRemoveAttachment: (id: string) => void;
  memoryActiveCount: number;
  onOpenAuth: () => void;
}

export function ChatView({
  language,
  conversation,
  messages,
  streamingText,
  streamingSpecialistId,
  isAuthenticated,
  projects,
  onRenameConversation,
  onTogglePin,
  onToggleArchive,
  onAssignProject,
  onDeleteConversation,
  composerValue,
  onComposerChange,
  onSend,
  onRetryLast,
  onStop,
  isLoading,
  chatError,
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
  memoryActiveCount,
  onOpenAuth,
}: ChatViewProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, streamingText]);

  const activeProject = conversation?.projectId
    ? projects.find((p) => p.id === conversation.projectId) ?? null
    : null;

  const handleSaveTitle = () => {
    if (titleDraft.trim()) {
      onRenameConversation(titleDraft.trim());
    }
    setEditingTitle(false);
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(id);
      setTimeout(() => setCopiedMsgId(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] lg:h-screen">
      {/* Conversation toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] shrink-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {editingTitle && conversation ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveTitle();
              }}
              className="flex items-center gap-2 flex-1 max-w-md"
            >
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder={translate(language, 'chat.renamePlaceholder')}
                className="flex-1 h-8 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
                autoFocus
              />
              <button
                type="submit"
                className="h-8 px-3 rounded-lg bg-white/[0.1] text-xs font-medium text-[var(--text-primary)] focus-ring"
              >
                {translate(language, 'action.save')}
              </button>
            </form>
          ) : (
            <div className="min-w-0">
              <button
                type="button"
                disabled={!conversation}
                onClick={() => {
                  if (!conversation) return;
                  setTitleDraft(conversation.title);
                  setEditingTitle(true);
                }}
                className="font-display font-semibold text-[15px] text-[var(--text-primary)] truncate block max-w-full text-left focus-ring rounded"
              >
                {conversation ? conversation.title : translate(language, 'chat.title')}
              </button>
              <div className="text-[11.5px] text-[var(--text-muted)] flex items-center gap-2">
                <span>
                  {conversation
                    ? getSpecialistById(conversation.specialistId).name
                    : specialistSelection === 'auto'
                    ? translate(language, 'composer.autoRoute')
                    : getSpecialistById(specialistSelection).name}
                </span>
                {conversation?.pinned && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-cyan-400">{translate(language, 'chat.pinned')}</span>
                  </>
                )}
                {conversation?.archived && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-400">{translate(language, 'chat.archived')}</span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {conversation && (
          <div className="flex items-center gap-1.5 shrink-0">
            <label htmlFor="chat-project-select" className="sr-only">
              {translate(language, 'chat.assignProject')}
            </label>
            <select
              id="chat-project-select"
              value={conversation.projectId ?? ''}
              onChange={(e) => onAssignProject(e.target.value || null)}
              className="hidden sm:block h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-secondary)] focus-ring max-w-[150px]"
            >
              <option value="">{translate(language, 'chat.noProject')}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onTogglePin}
              aria-label={conversation.pinned ? translate(language, 'action.unpin') : translate(language, 'action.pin')}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-white focus-ring"
            >
              {conversation.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={onToggleArchive}
              aria-label={
                conversation.archived ? translate(language, 'action.restore') : translate(language, 'action.archive')
              }
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-white focus-ring"
            >
              {conversation.archived ? (
                <ArchiveRestore className="w-3.5 h-3.5" />
              ) : (
                <Archive className="w-3.5 h-3.5" />
              )}
            </button>

            {confirmDelete ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteConversation();
                    setConfirmDelete(false);
                  }}
                  className="h-8 px-2.5 rounded-lg bg-rose-600/90 text-white text-xs font-medium focus-ring"
                >
                  {translate(language, 'action.delete')}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="h-8 px-2 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] focus-ring"
                >
                  {translate(language, 'action.cancel')}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label={translate(language, 'action.delete')}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-rose-400 focus-ring"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {!isAuthenticated && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]">
              <span>{translate(language, 'chat.savePromptGuest')}</span>
              <button
                type="button"
                onClick={onOpenAuth}
                className="text-cyan-400 hover:text-cyan-300 font-medium underline underline-offset-2 focus-ring rounded whitespace-nowrap"
              >
                {translate(language, 'nav.signIn')}
              </button>
            </div>
          )}

          {messages.length === 0 && !isLoading && (
            <div className="text-center py-16 space-y-2">
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                {translate(language, 'chat.emptyTitle')}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                {translate(language, 'chat.emptySub')}
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const spec = getSpecialistById(msg.specialistId);
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl px-4 py-3 bg-white/[0.08] border border-[var(--border-subtle)] text-[15px] leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap">
                    {msg.content}
                  </div>
                </div>
              );
            }

            return (
              <article key={msg.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-400">
                      <SpecialistIcon id={spec.id} className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-medium text-[var(--text-secondary)]">
                      {translate(language, spec.nameKey as Parameters<typeof translate>[1])}
                    </span>
                    {msg.routedAutomatically && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{translate(language, 'composer.routedTo')}</span>
                      </>
                    )}
                    {msg.model && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px]">{msg.model}</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyMessage(msg.id, msg.content)}
                    aria-label={translate(language, 'action.copy')}
                    className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-ring rounded px-1.5 py-0.5"
                  >
                    {copiedMsgId === msg.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{translate(language, 'action.copied')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{translate(language, 'action.copy')}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
                  <SafeMarkdown content={msg.content} />
                </div>
              </article>
            );
          })}

          {isLoading && (
            <article className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <SpecialistIcon id={streamingSpecialistId ?? 'general'} className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-medium text-[var(--text-secondary)]">
                  {getSpecialistById(streamingSpecialistId ?? 'general').name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{translate(language, 'composer.sending')}</span>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
                {streamingText ? (
                  <SafeMarkdown content={streamingText} />
                ) : (
                  <div className="space-y-2">
                    <div className="h-3.5 w-3/4 rounded bg-white/[0.06] animate-pulse" />
                    <div className="h-3.5 w-1/2 rounded bg-white/[0.05] animate-pulse" />
                  </div>
                )}
              </div>
            </article>
          )}

          {chatError && !isLoading && messages.length > 0 && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-200">
              <span>{chatError}</span>
              <button
                type="button"
                onClick={onRetryLast}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/[0.1] text-white hover:bg-white/[0.16] focus-ring whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{translate(language, 'action.retry')}</span>
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom Composer */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 sm:px-6 py-3 shrink-0">
        <div className="max-w-3xl mx-auto">
          <ChatComposer
            language={language}
            value={composerValue}
            onChange={onComposerChange}
            onSend={onSend}
            onStop={onStop}
            isLoading={isLoading}
            error={null}
            specialistSelection={specialistSelection}
            onSpecialistChange={onSpecialistChange}
            provider={provider}
            onProviderChange={onProviderChange}
            model={model}
            onModelChange={onModelChange}
            providers={providers}
            responseLanguage={responseLanguage}
            onResponseLanguageChange={onResponseLanguageChange}
            attachedFiles={attachedFiles}
            onUploadFile={onUploadFile}
            onRemoveAttachment={onRemoveAttachment}
            isAuthenticated={isAuthenticated}
            memoryActiveCount={memoryActiveCount}
            activeProjectName={activeProject?.name ?? null}
            compact
          />
        </div>
      </div>
    </div>
  );
}

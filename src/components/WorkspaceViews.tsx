import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Download,
  FolderKanban,
  Play,
  Plus,
  Search,
  Trash2,
  Workflow,
} from 'lucide-react';
import type {
  AutopilotRun,
  Conversation,
  MemoryItem,
  ProjectItem,
  ResponseLanguage,
  SpecialistId,
  UILanguage,
} from '../shared/types';
import { getSpecialistById, SPECIALISTS } from '../shared/specialists';
import { api } from '../lib/api';
import { translate } from '../i18n';
import { SpecialistIcon } from './SpecialistIcon';
import { SafeMarkdown } from './SafeMarkdown';

/* ---------------- SEARCH VIEW ---------------- */
export function SearchView({
  language,
  conversations,
  projects,
  onOpenConversation,
  onStartWithSpecialist,
  onOpenProjects,
}: {
  language: UILanguage;
  conversations: Conversation[];
  projects: ProjectItem[];
  onOpenConversation: (id: string) => void;
  onStartWithSpecialist: (id: SpecialistId) => void;
  onOpenProjects: () => void;
}) {
  const [query, setQuery] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);

  const q = query.trim().toLowerCase();
  const matchedConvs = conversations.filter((c) => {
    if (!includeArchived && c.archived) return false;
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });
  const matchedSpecialists = SPECIALISTS.filter((s) => {
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.shortDescription.toLowerCase().includes(q) ||
      s.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });
  const matchedProjects = projects.filter((p) => {
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
  });

  const totalMatches = matchedConvs.length + matchedSpecialists.length + matchedProjects.length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {translate(language, 'search.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'search.subtitle')}</p>
      </header>

      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <label htmlFor="workspace-search-input" className="sr-only">
            {translate(language, 'search.placeholder')}
          </label>
          <input
            id="workspace-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={translate(language, 'search.placeholder')}
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-ring"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(e) => setIncludeArchived(e.target.checked)}
            className="accent-cyan-400"
          />
          <span>{translate(language, 'search.showArchived')}</span>
        </label>
      </div>

      {totalMatches === 0 ? (
        <p className="text-sm text-[var(--text-muted)] py-8 text-center">
          {translate(language, 'search.noResults')}
        </p>
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
              {translate(language, 'search.conversations')} ({matchedConvs.length})
            </h2>
            {matchedConvs.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">{translate(language, 'nav.noRecent')}</p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl bg-[var(--bg-surface)]">
                {matchedConvs.map((conv) => (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => onOpenConversation(conv.id)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--bg-surface-hover)] focus-ring first:rounded-t-xl last:rounded-b-xl"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--text-primary)] truncate">{conv.title}</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {getSpecialistById(conv.specialistId).name} · {conv.messages.length} msgs
                        {conv.archived ? ` · ${translate(language, 'chat.archived')}` : ''}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
              {translate(language, 'search.projects')} ({matchedProjects.length})
            </h2>
            {matchedProjects.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matchedProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={onOpenProjects}
                    className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-left focus-ring"
                  >
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{proj.name}</div>
                    {proj.description && (
                      <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">{proj.description}</p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
              {translate(language, 'search.specialists')} ({matchedSpecialists.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {matchedSpecialists.map((spec) => (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => onStartWithSpecialist(spec.id)}
                  className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-left focus-ring"
                >
                  <SpecialistIcon id={spec.id} className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {translate(language, spec.nameKey as Parameters<typeof translate>[1])}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {translate(language, spec.shortDescKey as Parameters<typeof translate>[1])}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

/* ---------------- MEMORY VIEW ---------------- */
export function MemoryView({
  language,
  isAuthenticated,
  onOpenAuth,
  memories,
  onCreate,
  onUpdate,
  onDelete,
}: {
  language: UILanguage;
  isAuthenticated: boolean;
  onOpenAuth: () => void;
  memories: MemoryItem[];
  onCreate: (input: Pick<MemoryItem, 'title' | 'content' | 'category' | 'active'>) => Promise<void>;
  onUpdate: (id: string, patch: Partial<Pick<MemoryItem, 'title' | 'content' | 'category' | 'active'>>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<MemoryItem['category']>('preference');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError(translate(language, 'error.invalidInput'));
      return;
    }
    setError(null);
    setSaving(true);
    try {
      if (editingId) {
        await onUpdate(editingId, { title: title.trim(), content: content.trim(), category });
        setEditingId(null);
      } else {
        await onCreate({ title: title.trim(), content: content.trim(), category, active: true });
      }
      setTitle('');
      setContent('');
      setCategory('preference');
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {translate(language, 'memory.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'memory.subtitle')}</p>
        <p className="text-xs text-[var(--text-muted)] pt-1">{translate(language, 'memory.privacyNote')}</p>
      </header>

      {!isAuthenticated ? (
        <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
          <Brain className="w-6 h-6 text-cyan-400" />
          <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'memory.authRequired')}</p>
          <button type="button" onClick={onOpenAuth} className="h-9 px-4 rounded-lg accent-button text-xs font-semibold focus-ring">
            {translate(language, 'nav.signIn')}
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label htmlFor="mem-title" className="text-xs font-medium text-[var(--text-secondary)]">
                  {translate(language, 'memory.fieldTitle')}
                </label>
                <input
                  id="mem-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
                  placeholder="Preferred coding style"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="mem-category" className="text-xs font-medium text-[var(--text-secondary)]">
                  {translate(language, 'memory.fieldCategory')}
                </label>
                <select
                  id="mem-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MemoryItem['category'])}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
                >
                  <option value="preference">{translate(language, 'memory.cat.preference')}</option>
                  <option value="context">{translate(language, 'memory.cat.context')}</option>
                  <option value="goal">{translate(language, 'memory.cat.goal')}</option>
                  <option value="fact">{translate(language, 'memory.cat.fact')}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="mem-content" className="text-xs font-medium text-[var(--text-secondary)]">
                {translate(language, 'memory.fieldContent')}
              </label>
              <textarea
                id="mem-content"
                rows={2}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring resize-none"
                placeholder="Prefer TypeScript examples with brief explanations."
              />
            </div>

            {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg accent-button text-xs font-semibold disabled:opacity-50 focus-ring"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{editingId ? translate(language, 'action.save') : translate(language, 'memory.addButton')}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle('');
                    setContent('');
                  }}
                  className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] focus-ring"
                >
                  {translate(language, 'action.cancel')}
                </button>
              )}
            </div>
          </form>

          {memories.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-sm font-medium text-[var(--text-primary)]">{translate(language, 'memory.emptyTitle')}</p>
              <p className="text-xs text-[var(--text-muted)]">{translate(language, 'memory.emptySub')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {memories.map((mem) => (
                <div
                  key={mem.id}
                  className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm text-[var(--text-primary)]">{mem.title}</span>
                      <span className="text-[11.5px] text-[var(--text-muted)]">
                        {translate(language, `memory.cat.${mem.category}` as Parameters<typeof translate>[1])}
                      </span>
                      <span className="text-[11.5px] text-[var(--text-muted)]">·</span>
                      <span className={`text-[11.5px] ${mem.active ? 'text-emerald-400' : 'text-[var(--text-muted)]'}`}>
                        {mem.active ? translate(language, 'memory.activeLabel') : translate(language, 'memory.pausedLabel')}
                      </span>
                    </div>
                    <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">{mem.content}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdate(mem.id, { active: !mem.active })}
                      className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-white focus-ring"
                    >
                      {mem.active ? translate(language, 'action.disable') : translate(language, 'action.enable')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(mem.id);
                        setTitle(mem.title);
                        setContent(mem.content);
                        setCategory(mem.category);
                      }}
                      className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-white focus-ring"
                    >
                      {translate(language, 'action.edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(mem.id)}
                      aria-label={`${translate(language, 'action.delete')} ${mem.title}`}
                      className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-rose-400 focus-ring"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ---------------- TRANSFER VIEW ---------------- */
export function TransferView({
  language,
  isAuthenticated,
  onOpenAuth,
  conversations,
  projects,
  onTransfer,
}: {
  language: UILanguage;
  isAuthenticated: boolean;
  onOpenAuth: () => void;
  conversations: Conversation[];
  projects: ProjectItem[];
  onTransfer: (sourceConversationId: string, targetProjectId: string | null) => Promise<void>;
}) {
  const [sourceId, setSourceId] = useState(conversations[0]?.id ?? '');
  const [destId, setDestId] = useState('');
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const selectedConv = conversations.find((c) => c.id === sourceId) ?? conversations[0] ?? null;

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConv) return;
    setBusy(true);
    setStatus(null);
    try {
      await onTransfer(selectedConv.id, destId || null);
      setStatus({ type: 'ok', text: translate(language, 'transfer.success') });
    } catch (err) {
      setStatus({ type: 'err', text: err instanceof Error ? err.message : translate(language, 'error.generic') });
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    if (!selectedConv) return;
    const blob = new Blob([JSON.stringify(selectedConv, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `multiai-conversation-${selectedConv.id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {translate(language, 'transfer.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'transfer.subtitle')}</p>
        <p className="text-xs text-[var(--text-muted)]">{translate(language, 'transfer.validationNote')}</p>
      </header>

      {!isAuthenticated ? (
        <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'transfer.authRequired')}</p>
          <button type="button" onClick={onOpenAuth} className="h-9 px-4 rounded-lg accent-button text-xs font-semibold focus-ring">
            {translate(language, 'nav.signIn')}
          </button>
        </div>
      ) : conversations.length === 0 ? (
        <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-muted)]">
          {translate(language, 'transfer.noConversations')}
        </div>
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleTransfer} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="transfer-source" className="text-xs font-medium text-[var(--text-secondary)]">
                {translate(language, 'transfer.sourceLabel')}
              </label>
              <select
                id="transfer-source"
                value={selectedConv?.id ?? ''}
                onChange={(e) => setSourceId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
              >
                {conversations.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.messages.length} msgs)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="transfer-dest" className="text-xs font-medium text-[var(--text-secondary)]">
                {translate(language, 'transfer.destinationLabel')}
              </label>
              <select
                id="transfer-dest"
                value={destId}
                onChange={(e) => setDestId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
              >
                <option value="">{translate(language, 'transfer.destinationNone')}</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {status && (
              <div
                role="status"
                className={`flex items-center gap-2 text-xs ${
                  status.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {status.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{status.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="h-9 px-4 rounded-lg accent-button text-xs font-semibold disabled:opacity-50 focus-ring"
            >
              {busy ? '…' : translate(language, 'transfer.submit')}
            </button>
          </form>

          <section className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-sm text-[var(--text-primary)]">
                {translate(language, 'transfer.exportHeading')}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">{translate(language, 'transfer.exportSub')}</p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] focus-ring whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{translate(language, 'action.export')}</span>
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

/* ---------------- PROJECTS VIEW ---------------- */
export function ProjectsView({
  language,
  isAuthenticated,
  onOpenAuth,
  projects,
  conversations,
  onCreate,
  onUpdate,
  onDelete,
  onOpenProjectChat,
}: {
  language: UILanguage;
  isAuthenticated: boolean;
  onOpenAuth: () => void;
  projects: ProjectItem[];
  conversations: Conversation[];
  onCreate: (input: Pick<ProjectItem, 'name' | 'description' | 'contextInstructions' | 'defaultSpecialist'>) => Promise<void>;
  onUpdate: (
    id: string,
    patch: Partial<Pick<ProjectItem, 'name' | 'description' | 'contextInstructions' | 'defaultSpecialist'>>
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onOpenProjectChat: (project: ProjectItem) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [contextInstructions, setContextInstructions] = useState('');
  const [defaultSpecialist, setDefaultSpecialist] = useState<SpecialistId>('general');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(translate(language, 'error.invalidInput'));
      return;
    }
    setError(null);
    try {
      if (editingId) {
        await onUpdate(editingId, {
          name: name.trim(),
          description: description.trim(),
          contextInstructions: contextInstructions.trim(),
          defaultSpecialist,
        });
        setEditingId(null);
      } else {
        await onCreate({
          name: name.trim(),
          description: description.trim(),
          contextInstructions: contextInstructions.trim(),
          defaultSpecialist,
        });
      }
      setName('');
      setDescription('');
      setContextInstructions('');
      setDefaultSpecialist('general');
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {translate(language, 'projects.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'projects.subtitle')}</p>
      </header>

      {!isAuthenticated ? (
        <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
          <FolderKanban className="w-6 h-6 text-cyan-400" />
          <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'projects.authRequired')}</p>
          <button type="button" onClick={onOpenAuth} className="h-9 px-4 rounded-lg accent-button text-xs font-semibold focus-ring">
            {translate(language, 'nav.signIn')}
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="proj-name" className="text-xs font-medium text-[var(--text-secondary)]">
                  {translate(language, 'projects.fieldName')}
                </label>
                <input
                  id="proj-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
                  placeholder="AI Engineering Notes"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="proj-spec" className="text-xs font-medium text-[var(--text-secondary)]">
                  {translate(language, 'projects.fieldSpecialist')}
                </label>
                <select
                  id="proj-spec"
                  value={defaultSpecialist}
                  onChange={(e) => setDefaultSpecialist(e.target.value as SpecialistId)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
                >
                  {SPECIALISTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {translate(language, s.nameKey as Parameters<typeof translate>[1])}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="proj-desc" className="text-xs font-medium text-[var(--text-secondary)]">
                {translate(language, 'projects.fieldDescription')}
              </label>
              <input
                id="proj-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
                placeholder="Coursework and architecture notes"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="proj-ctx" className="text-xs font-medium text-[var(--text-secondary)]">
                {translate(language, 'projects.fieldContext')}
              </label>
              <textarea
                id="proj-ctx"
                rows={2}
                value={contextInstructions}
                onChange={(e) => setContextInstructions(e.target.value)}
                className="w-full p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring resize-none"
                placeholder="Focus on clean relational schemas and beginner-friendly examples."
              />
            </div>

            {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}

            <div className="flex items-center gap-2">
              <button type="submit" className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg accent-button text-xs font-semibold focus-ring">
                <Plus className="w-3.5 h-3.5" />
                <span>{editingId ? translate(language, 'action.save') : translate(language, 'projects.newProject')}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName('');
                    setDescription('');
                    setContextInstructions('');
                  }}
                  className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] focus-ring"
                >
                  {translate(language, 'action.cancel')}
                </button>
              )}
            </div>
          </form>

          {projects.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-sm font-medium text-[var(--text-primary)]">{translate(language, 'projects.emptyTitle')}</p>
              <p className="text-xs text-[var(--text-muted)]">{translate(language, 'projects.emptySub')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {projects.map((proj) => {
                const count = conversations.filter((c) => c.projectId === proj.id).length;
                return (
                  <div
                    key={proj.id}
                    className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display font-semibold text-base text-[var(--text-primary)]">
                          {proj.name}
                        </h3>
                        <span className="text-xs text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                          {count} {translate(language, 'projects.conversationCount')}
                        </span>
                      </div>
                      {proj.description && (
                        <p className="text-[13px] text-[var(--text-secondary)]">{proj.description}</p>
                      )}
                      <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                        <SpecialistIcon id={proj.defaultSpecialist} className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{getSpecialistById(proj.defaultSpecialist).name}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
                      <button
                        type="button"
                        onClick={() => onOpenProjectChat(proj)}
                        className="h-8 px-3 rounded-lg bg-white/[0.08] hover:bg-white/[0.13] text-xs font-medium text-[var(--text-primary)] focus-ring"
                      >
                        {translate(language, 'nav.newChat')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(proj.id);
                          setName(proj.name);
                          setDescription(proj.description);
                          setContextInstructions(proj.contextInstructions);
                          setDefaultSpecialist(proj.defaultSpecialist);
                        }}
                        className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-white focus-ring"
                      >
                        {translate(language, 'action.edit')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(proj.id)}
                        aria-label={`${translate(language, 'action.delete')} ${proj.name}`}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-rose-400 focus-ring ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ---------------- AUTOPILOT VIEW ---------------- */
export function AutopilotView({
  language,
  responseLanguage,
}: {
  language: UILanguage;
  responseLanguage: ResponseLanguage;
}) {
  const [task, setTask] = useState('');
  const [run, setRun] = useState<AutopilotRun | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePlan = async () => {
    if (!task.trim()) {
      setError(translate(language, 'composer.emptyError'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const planned = await api.planAutopilot(task.trim());
      setRun(planned);
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    } finally {
      setLoading(false);
    }
  };

  const handleRun = async () => {
    if (!task.trim()) {
      setError(translate(language, 'composer.emptyError'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const completed = await api.runAutopilot(task.trim(), responseLanguage);
      setRun(completed);
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {translate(language, 'autopilot.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'autopilot.subtitle')}</p>
        <p className="text-xs text-[var(--text-muted)] pt-1">{translate(language, 'autopilot.safetyNotice')}</p>
      </header>

      <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
        <label htmlFor="autopilot-task" className="block text-xs font-medium text-[var(--text-secondary)]">
          {translate(language, 'autopilot.taskLabel')}
        </label>
        <textarea
          id="autopilot-task"
          rows={3}
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder={translate(language, 'autopilot.taskPlaceholder')}
          className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-ring resize-none"
        />

        {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={handlePlan}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-50 focus-ring"
          >
            <Workflow className="w-3.5 h-3.5" />
            <span>{translate(language, 'autopilot.planOnly')}</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg accent-button text-xs font-semibold disabled:opacity-50 focus-ring"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{loading ? translate(language, 'composer.sending') : translate(language, 'autopilot.runAll')}</span>
          </button>
        </div>
      </div>

      {!run ? (
        <p className="text-sm text-[var(--text-muted)] text-center py-6">{translate(language, 'autopilot.empty')}</p>
      ) : (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="font-display text-sm font-semibold text-[var(--text-secondary)]">
              {translate(language, 'autopilot.stepsHeading')} ({run.steps.length})
            </h2>
            <div className="space-y-3">
              {run.steps.map((step) => (
                <div
                  key={step.index}
                  className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">0{step.index}.</span>
                      <SpecialistIcon id={step.specialistId} className="w-4 h-4 text-cyan-400" />
                      <span>{step.specialistName}</span>
                    </div>
                    <span
                      className={`text-xs ${
                        step.status === 'completed'
                          ? 'text-emerald-400'
                          : step.status === 'failed'
                          ? 'text-rose-400'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {translate(language, `autopilot.status.${step.status}` as Parameters<typeof translate>[1])}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{step.objective}</p>
                  {step.output && (
                    <div className="pt-2 border-t border-[var(--border-subtle)]">
                      <SafeMarkdown content={step.output} />
                    </div>
                  )}
                  {step.error && <p className="text-xs text-rose-400">{step.error}</p>}
                </div>
              ))}
            </div>
          </section>

          {run.consolidatedResult && (
            <section className="space-y-3">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {translate(language, 'autopilot.finalHeading')}
              </h2>
              <div className="p-5 rounded-2xl border border-cyan-500/30 bg-[var(--bg-surface)]">
                <SafeMarkdown content={run.consolidatedResult} />
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

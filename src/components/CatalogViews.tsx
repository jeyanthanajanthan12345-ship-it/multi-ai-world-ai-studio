import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  LogOut,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AppTheme,
  HealthStatus,
  ProviderStatus,
  PublicUser,
  ResponseLanguage,
  SpecialistId,
  UILanguage,
  UploadedFileItem,
  UserSessionInfo,
} from '../shared/types';
import { SPECIALISTS } from '../shared/specialists';
import { DEVELOPER_INTEGRATIONS } from '../shared/integrations';
import { ALLOWED_UPLOAD_EXTENSIONS } from '../shared/founder';
import { LANGUAGE_LABELS, translate } from '../i18n';
import { api } from '../lib/api';
import { SpecialistIcon } from './SpecialistIcon';

/* ---------------- EXPLORE VIEW ---------------- */
export function ExploreView({
  language,
  onStartWithSpecialist,
}: {
  language: UILanguage;
  onStartWithSpecialist: (id: SpecialistId) => void;
}) {
  const [tab, setTab] = useState<'specialists' | 'capabilities' | 'integrations'>('specialists');

  const statusLabel = (status: string) => {
    switch (status) {
      case 'Available':
        return translate(language, 'explore.status.available');
      case 'Configured':
        return translate(language, 'explore.status.configured');
      case 'Connected':
        return translate(language, 'explore.status.connected');
      case 'Executable':
        return translate(language, 'explore.status.executable');
      case 'Not supported':
        return translate(language, 'explore.status.notSupported');
      default:
        return translate(language, 'explore.status.notVerified');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {translate(language, 'explore.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'explore.subtitle')}</p>
      </header>

      <div
        role="tablist"
        aria-label="Explore catalog tabs"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
      >
        {(
          [
            ['specialists', 'explore.tabSpecialists'],
            ['capabilities', 'explore.tabCapabilities'],
            ['integrations', 'explore.tabIntegrations'],
          ] as const
        ).map(([id, key]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap focus-ring transition-colors ${
              tab === id
                ? 'bg-white/[0.11] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            {translate(language, key)}
          </button>
        ))}
      </div>

      {tab === 'specialists' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SPECIALISTS.map((spec) => (
            <div
              key={spec.id}
              className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <SpecialistIcon id={spec.id} className="w-4 h-4 text-cyan-400 shrink-0" />
                  <h2 className="font-display font-semibold text-sm text-[var(--text-primary)]">
                    {translate(language, spec.nameKey as Parameters<typeof translate>[1])}
                  </h2>
                </div>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {translate(language, spec.shortDescKey as Parameters<typeof translate>[1])}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartWithSpecialist(spec.id)}
                className="self-start h-8 px-3 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-[var(--text-primary)] focus-ring"
              >
                {translate(language, 'explore.launchSpecialist')}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'capabilities' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['17 AI Specialist Roles', 'Distinct system instructions, deterministic automatic routing, and manual selection via the configured Gemini Interactions API provider.'],
            ['Streaming & Multi-turn Chat', 'Real-time SSE text streaming, conversation continuation, retry on error, copy code blocks, and timeout handling.'],
            ['English, Tamil & Sinhala', 'Full interface localization and automatic or locked English, Tamil, and Sinhala Unicode response modes.'],
            ['User-Approved Memory', 'Explicit create, edit, pause, and delete memory records scoped strictly to each authenticated account.'],
            ['Document Upload & Q&A', 'Validated uploads (.txt, .md, .csv, .json, .html, .xml, .sql, .py, .ts, .js, .pdf up to 5 MB) with ownership isolation.'],
            ['Autopilot Collaboration', 'Multi-specialist sequential planning and execution passing intermediate context between roles honestly.'],
          ].map(([title, desc]) => (
            <div key={title} className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-semibold text-sm text-[var(--text-primary)]">{title}</h2>
                <span className="text-xs text-emerald-400">{translate(language, 'explore.status.available')}</span>
              </div>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'integrations' && (
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {translate(language, 'explore.integrationNotice')}
          </p>

          <div className="overflow-x-auto border border-[var(--border-subtle)] rounded-xl bg-[var(--bg-surface)]">
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                <tr>
                  <th className="py-3 px-4 font-medium">Integration</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[13px]">
                {DEVELOPER_INTEGRATIONS.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-medium text-[var(--text-primary)] whitespace-nowrap">{item.name}</td>
                    <td className="py-3 px-4 text-[var(--text-secondary)] whitespace-nowrap">{item.category}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={
                          item.status === 'Not supported' ? 'text-amber-300/90' : 'text-[var(--text-muted)]'
                        }
                      >
                        {statusLabel(item.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--text-muted)]">
                      {item.statusReason} ({translate(language, 'explore.executableNo')})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- SETTINGS VIEW ---------------- */
export function SettingsView({
  language,
  onLanguageChange,
  responseLanguage,
  onResponseLanguageChange,
  theme,
  onThemeChange,
  user,
  onUserUpdated,
  onLogout,
  onOpenAuth,
  providers,
  health,
  files,
  onUploadFile,
  onDeleteFile,
  useMemoryInChat,
  onUseMemoryChange,
  notificationsEnabled,
  onNotificationsChange,
}: {
  language: UILanguage;
  onLanguageChange: (lang: UILanguage) => void;
  responseLanguage: ResponseLanguage;
  onResponseLanguageChange: (lang: ResponseLanguage) => void;
  theme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
  user: PublicUser | null;
  onUserUpdated: (user: PublicUser) => void;
  onLogout: () => void;
  onOpenAuth: () => void;
  providers: ProviderStatus[];
  health: HealthStatus | null;
  files: UploadedFileItem[];
  onUploadFile: (file: File) => Promise<void>;
  onDeleteFile: (id: string) => Promise<void>;
  useMemoryInChat: boolean;
  onUseMemoryChange: (next: boolean) => void;
  notificationsEnabled: boolean;
  onNotificationsChange: (next: boolean) => void;
}) {
  const [tab, setTab] = useState<'account' | 'appearance' | 'ai' | 'privacy' | 'security' | 'documents'>('appearance');
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [sessions, setSessions] = useState<UserSessionInfo[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteText, setDeleteText] = useState('');

  useEffect(() => {
    setDisplayName(user?.displayName ?? '');
  }, [user]);

  useEffect(() => {
    if (tab === 'security' && user) {
      api
        .getSessions()
        .then((res) => setSessions(res.sessions))
        .catch(() => {});
    }
  }, [tab, user]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setError(null);
    setTimeout(() => setNotice(null), 2600);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      const res = await api.updateProfile({ displayName });
      onUserUpdated(res.user);
      showNotice(translate(language, 'settings.savedNotice'));
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    }
  };

  const handleExport = async () => {
    try {
      const data = await api.exportAccount();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'multiai-world-account-export.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.deleteAccount(deleteText.trim());
      setDeleteText('');
      onLogout();
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await onUploadFile(file);
      showNotice('File uploaded.');
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    }
  };

  const tabs: Array<[typeof tab, string]> = [
    ['account', 'settings.tab.account'],
    ['appearance', 'settings.tab.appearance'],
    ['ai', 'settings.tab.ai'],
    ['privacy', 'settings.tab.privacy'],
    ['security', 'settings.tab.security'],
    ['documents', 'settings.tab.documents'],
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {translate(language, 'settings.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'settings.subtitle')}</p>
        {!user && <p className="text-xs text-[var(--text-muted)] pt-1">{translate(language, 'settings.authRequired')}</p>}
      </header>

      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
        {tabs.map(([id, key]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setError(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap focus-ring transition-colors ${
              tab === id
                ? 'bg-white/[0.11] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            {translate(language, key as Parameters<typeof translate>[1])}
          </button>
        ))}
      </div>

      {notice && (
        <div role="status" className="flex items-center gap-2 text-xs text-emerald-400">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notice}</span>
        </div>
      )}
      {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}

      {tab === 'appearance' && (
        <section className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-6">
          <div className="space-y-2">
            <label htmlFor="pref-ui-lang" className="block text-xs font-medium text-[var(--text-secondary)]">
              {translate(language, 'settings.uiLanguage')}
            </label>
            <div className="flex flex-wrap gap-2">
              {(['en', 'ta', 'si'] as UILanguage[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    onLanguageChange(code);
                    showNotice(translate(code, 'settings.savedNotice'));
                  }}
                  className={`h-9 px-4 rounded-lg border text-xs font-medium focus-ring transition-colors ${
                    language === code
                      ? 'border-cyan-400 bg-white/[0.1] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  {LANGUAGE_LABELS[code].native} ({LANGUAGE_LABELS[code].english})
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="pref-reply-lang" className="block text-xs font-medium text-[var(--text-secondary)]">
              {translate(language, 'settings.responseLanguage')}
            </label>
            <select
              id="pref-reply-lang"
              value={responseLanguage}
              onChange={(e) => onResponseLanguageChange(e.target.value as ResponseLanguage)}
              className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
            >
              <option value="auto">{translate(language, 'composer.langAuto')}</option>
              <option value="en">{translate(language, 'composer.langEn')}</option>
              <option value="ta">{translate(language, 'composer.langTa')}</option>
              <option value="si">{translate(language, 'composer.langSi')}</option>
            </select>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">
              {translate(language, 'settings.themeLabel')}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
              <button
                type="button"
                onClick={() => onThemeChange('deep-black')}
                className={`p-3.5 rounded-xl border text-left focus-ring ${
                  theme === 'deep-black'
                    ? 'border-cyan-400 bg-[#06070b]'
                    : 'border-[var(--border-subtle)] bg-[#06070b]/80'
                }`}
              >
                <div className="text-sm font-medium text-white">{translate(language, 'settings.themeDeepBlack')}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">#06070B</div>
              </button>
              <button
                type="button"
                onClick={() => onThemeChange('midnight-blue')}
                className={`p-3.5 rounded-xl border text-left focus-ring ${
                  theme === 'midnight-blue'
                    ? 'border-cyan-400 bg-[#060d1f]'
                    : 'border-[var(--border-subtle)] bg-[#060d1f]/80'
                }`}
              >
                <div className="text-sm font-medium text-white">{translate(language, 'settings.themeMidnightBlue')}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">#060D1F</div>
              </button>
            </div>
          </div>
        </section>
      )}

      {tab === 'account' && (
        <section className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
          {!user ? (
            <div className="space-y-3">
              <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'settings.authRequired')}</p>
              <button type="button" onClick={onOpenAuth} className="h-9 px-4 rounded-lg accent-button text-xs font-semibold focus-ring">
                {translate(language, 'nav.signIn')}
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
                <div className="space-y-1">
                  <label htmlFor="profile-name" className="text-xs font-medium text-[var(--text-secondary)]">
                    {translate(language, 'settings.displayName')}
                  </label>
                  <input
                    id="profile-name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
                  />
                </div>
                <div className="space-y-1 text-xs text-[var(--text-muted)]">
                  <div>{translate(language, 'settings.email')}: <span className="text-[var(--text-primary)]">{user.email}</span></div>
                  <div>{translate(language, 'settings.planLabel')}: <span className="text-[var(--text-primary)]">{translate(language, 'app.plan.free')}</span></div>
                  <div>Email verified: <span className="text-amber-300">No (SMTP delivery blocked)</span></div>
                </div>
                <button type="submit" className="h-9 px-4 rounded-lg accent-button text-xs font-semibold focus-ring">
                  {translate(language, 'action.save')}
                </button>
              </form>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:bg-white/[0.05] focus-ring"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{translate(language, 'settings.exportHeading')}</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-white focus-ring"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{translate(language, 'nav.signOut')}</span>
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {tab === 'ai' && (
        <section className="space-y-4">
          <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
            <h2 className="font-display font-semibold text-sm text-[var(--text-primary)]">
              {translate(language, 'settings.providerLabel')}
            </h2>
            <div className="divide-y divide-[var(--border-subtle)]">
              {providers.map((p) => (
                <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-[var(--text-primary)]">{p.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{p.reason}</div>
                  </div>
                  <span className={`text-xs whitespace-nowrap ${p.connected ? 'text-emerald-400' : 'text-[var(--text-muted)]'}`}>
                    {p.connected
                      ? translate(language, 'settings.providerConnected')
                      : translate(language, 'settings.providerUnconfigured')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
            <label className="flex items-center gap-3 text-sm text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={useMemoryInChat}
                onChange={(e) => onUseMemoryChange(e.target.checked)}
                className="accent-cyan-400"
              />
              <span>{translate(language, 'settings.memoryToggle')}</span>
            </label>
            <label className="flex items-center gap-3 text-sm text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => onNotificationsChange(e.target.checked)}
                className="accent-cyan-400"
              />
              <span>{translate(language, 'settings.notificationsToggle')}</span>
            </label>
          </div>
        </section>
      )}

      {tab === 'privacy' && (
        <section className="space-y-4">
          <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
            <h2 className="font-display font-semibold text-sm text-[var(--text-primary)]">
              {translate(language, 'settings.adsHeading')}
            </h2>
            <p className="text-sm text-amber-300/90">{translate(language, 'settings.adsStatus')}</p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {translate(language, 'settings.adsExplanation')}
            </p>
          </div>

          {health && (
            <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
              <h2 className="font-display font-semibold text-sm text-[var(--text-primary)]">
                {translate(language, 'settings.launchGateHeading')}
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-subtle)]">
                  <dt className="text-[var(--text-muted)]">PostgreSQL / Neon</dt>
                  <dd className="text-amber-300 mt-1">{health.services.postgresNeon.status}</dd>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-subtle)]">
                  <dt className="text-[var(--text-muted)]">Cloudflare R2 Storage</dt>
                  <dd className="text-amber-300 mt-1">{health.services.objectStorageR2.status}</dd>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-subtle)]">
                  <dt className="text-[var(--text-muted)]">SMTP Email Verification / Reset</dt>
                  <dd className="text-amber-300 mt-1">{health.services.smtpEmail.status}</dd>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-subtle)]">
                  <dt className="text-[var(--text-muted)]">Public Signup</dt>
                  <dd className="text-[var(--text-primary)] mt-1">
                    {health.services.publicSignup.enabled ? 'Enabled' : 'Disabled (Launch Gate)'}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </section>
      )}

      {tab === 'security' && (
        <section className="space-y-4">
          {!user ? (
            <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-secondary)]">
              {translate(language, 'settings.authRequired')}
            </div>
          ) : (
            <>
              <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
                <h2 className="font-display font-semibold text-sm text-[var(--text-primary)]">
                  {translate(language, 'settings.sessionsHeading')}
                </h2>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {sessions.map((s) => (
                    <div key={s.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="text-[var(--text-primary)] truncate">
                          {s.userAgent} {s.current ? `(${translate(language, 'settings.currentSession')})` : ''}
                        </div>
                        <div className="text-[var(--text-muted)] tabular-nums">
                          {new Date(s.lastActiveAt).toLocaleString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.revokeSession(s.id);
                          setSessions((prev) => prev.filter((x) => x.id !== s.id));
                          if (s.current) onLogout();
                        }}
                        className="h-7 px-2.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-rose-400 focus-ring shrink-0"
                      >
                        {translate(language, 'action.revoke')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-rose-500/30 bg-rose-500/5 space-y-3">
                <h2 className="font-display font-semibold text-sm text-rose-300">
                  {translate(language, 'settings.deleteHeading')}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">{translate(language, 'settings.deleteDesc')}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={deleteText}
                    onChange={(e) => setDeleteText(e.target.value)}
                    placeholder="DELETE"
                    aria-label={translate(language, 'settings.deleteConfirmPrompt')}
                    className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] text-xs text-[var(--text-primary)] focus-ring w-36"
                  />
                  <button
                    type="button"
                    disabled={deleteText.trim() !== 'DELETE'}
                    onClick={handleDeleteAccount}
                    className="h-9 px-4 rounded-lg bg-rose-600/90 text-white text-xs font-semibold disabled:opacity-40 focus-ring"
                  >
                    {translate(language, 'settings.deleteButton')}
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {tab === 'documents' && (
        <section className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-semibold text-sm text-[var(--text-primary)]">
                {translate(language, 'files.title')}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{translate(language, 'files.supported')}</p>
            </div>
            {user && (
              <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg accent-button text-xs font-semibold cursor-pointer focus-within:ring-2 focus-within:ring-cyan-400">
                <Upload className="w-3.5 h-3.5" />
                <span>{translate(language, 'action.upload')}</span>
                <input
                  type="file"
                  accept={ALLOWED_UPLOAD_EXTENSIONS.join(',')}
                  onChange={handleFilePick}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {!user ? (
            <p className="text-xs text-[var(--text-secondary)]">{translate(language, 'files.authRequired')}</p>
          ) : files.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-4">{translate(language, 'files.empty')}</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {files.map((file) => (
                <div key={file.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm text-[var(--text-primary)] truncate">{file.originalName}</div>
                      <div className="text-[11.5px] text-[var(--text-muted)] tabular-nums">
                        {(file.sizeBytes / 1024).toFixed(1)} KB ·{' '}
                        {file.hasExtractedText
                          ? `${translate(language, 'files.extracted')} (${file.extractedCharCount} chars)`
                          : translate(language, 'files.binaryOnly')}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteFile(file.id)}
                    aria-label={`${translate(language, 'action.delete')} ${file.originalName}`}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-rose-400 focus-ring shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

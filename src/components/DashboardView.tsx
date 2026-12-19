import React, { useState } from 'react';
import { ArrowRight, Clock, MessageSquare } from 'lucide-react';
import type {
  Conversation,
  ProviderId,
  ProviderStatus,
  ResponseLanguage,
  SpecialistCategory,
  SpecialistId,
  UILanguage,
  UploadedFileItem,
} from '../shared/types';
import { PRODUCT_INFO } from '../shared/founder';
import { getSpecialistById, SPECIALISTS } from '../shared/specialists';
import { translate } from '../i18n';
import { SpecialistIcon } from './SpecialistIcon';
import { ChatComposer } from './ChatComposer';

interface DashboardViewProps {
  language: UILanguage;
  userDisplayName: string | null;
  isAuthenticated: boolean;
  requiresSetup: boolean;
  onOpenAuth: () => void;
  composerValue: string;
  onComposerChange: (next: string) => void;
  onSend: () => void;
  onStop?: () => void;
  isLoading: boolean;
  chatError: string | null;
  specialistSelection: SpecialistId | 'auto';
  onSpecialistChange: (next: SpecialistId | 'auto') => void;
  onStartWithSpecialist: (id: SpecialistId, prompt?: string) => void;
  recentlyUsedSpecialists: SpecialistId[];
  recentConversations: Conversation[];
  onOpenConversation: (id: string) => void;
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
  activeProjectName: string | null;
}

const CATEGORIES: Array<{ id: 'all' | SpecialistCategory; key: string }> = [
  { id: 'all', key: 'dashboard.allCategories' },
  { id: 'core', key: 'dashboard.cat.core' },
  { id: 'technical', key: 'dashboard.cat.technical' },
  { id: 'academic', key: 'dashboard.cat.academic' },
  { id: 'language', key: 'dashboard.cat.language' },
  { id: 'strategy', key: 'dashboard.cat.strategy' },
];

export function DashboardView({
  language,
  userDisplayName,
  isAuthenticated,
  requiresSetup,
  onOpenAuth,
  composerValue,
  onComposerChange,
  onSend,
  onStop,
  isLoading,
  chatError,
  specialistSelection,
  onSpecialistChange,
  onStartWithSpecialist,
  recentlyUsedSpecialists,
  recentConversations,
  onOpenConversation,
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
  activeProjectName,
}: DashboardViewProps) {
  const [category, setCategory] = useState<'all' | SpecialistCategory>('all');

  const filteredSpecialists =
    category === 'all' ? SPECIALISTS : SPECIALISTS.filter((s) => s.category === category);

  const quickStarts: Array<{ specialistId: SpecialistId; prompt: string }> = [
    { specialistId: 'coding', prompt: 'Debug a React useEffect infinite loop and show the clean fix.' },
    { specialistId: 'translation', prompt: 'Translate "One World. Every AI Specialist." into Tamil and Sinhala.' },
    { specialistId: 'data-engineering', prompt: 'Design a clean PostgreSQL schema for a multi-tenant AI workspace.' },
    { specialistId: 'cybersecurity', prompt: 'Give me a pre-launch security checklist for a web app with file uploads.' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-10">
      {/* Hero Section with Glowing Central Globe */}
      <section className="flex flex-col items-center text-center">
        <div className="relative w-44 h-44 sm:w-52 sm:h-52 mb-2 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-6 rounded-full opacity-45 blur-2xl"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.55) 0%, rgba(6,182,212,0.35) 60%, transparent 100%)' }}
          />
          <img
            src={PRODUCT_INFO.globeHeroImage}
            alt="Glowing MultiAI World globe"
            referrerPolicy="no-referrer"
            className="relative w-full h-full object-contain mix-blend-screen globe-mask globe-float select-none"
          />
        </div>

        <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-tight tracking-tight max-w-2xl">
          <span className="gradient-text">{translate(language, 'dashboard.welcomeTitle')}</span>
        </h1>

        <p className="mt-3 text-[15px] sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed">
          {userDisplayName ? `${userDisplayName} · ` : ''}
          {translate(language, 'dashboard.welcomeSubtitle')}
        </p>

        {/* Main Message Composer */}
        <div className="w-full max-w-3xl mt-7 text-left">
          <ChatComposer
            language={language}
            value={composerValue}
            onChange={onComposerChange}
            onSend={onSend}
            onStop={onStop}
            isLoading={isLoading}
            error={chatError}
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
            activeProjectName={activeProjectName}
          />
        </div>

        {!isAuthenticated && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--text-muted)]">
            <span>{translate(language, 'dashboard.guestNote')}</span>
            <button
              type="button"
              onClick={onOpenAuth}
              className="text-cyan-400 hover:text-cyan-300 font-medium underline underline-offset-2 focus-ring rounded whitespace-nowrap"
            >
              {requiresSetup ? translate(language, 'nav.setupAccount') : translate(language, 'nav.signIn')}
            </button>
          </div>
        )}
      </section>

      {/* Quick-Start Suggestions */}
      <section aria-labelledby="quick-starts-heading" className="space-y-4">
        <h2 id="quick-starts-heading" className="font-display text-sm font-semibold text-[var(--text-secondary)]">
          {translate(language, 'dashboard.quickStarts')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {quickStarts.map((item) => {
            const spec = getSpecialistById(item.specialistId);
            return (
              <button
                key={item.prompt}
                type="button"
                onClick={() => onStartWithSpecialist(item.specialistId, item.prompt)}
                className="group flex items-start justify-between gap-3 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] hover:border-[var(--border-strong)] transition-colors text-left focus-ring"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="text-cyan-400">
                      <SpecialistIcon id={spec.id} className="w-3.5 h-3.5" />
                    </span>
                    <span>{translate(language, spec.nameKey as Parameters<typeof translate>[1])}</span>
                  </div>
                  <p className="text-[13.5px] text-[var(--text-primary)] leading-snug">{item.prompt}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-cyan-400 transition-colors shrink-0 mt-1" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Used Specialists & Recent Conversations */}
      {(recentlyUsedSpecialists.length > 0 || recentConversations.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-[var(--border-subtle)]">
          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold text-[var(--text-secondary)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--text-muted)]" />
              <span>{translate(language, 'dashboard.recentlyUsed')}</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {recentlyUsedSpecialists.slice(0, 6).map((id) => {
                const spec = getSpecialistById(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onStartWithSpecialist(id)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-xs font-medium text-[var(--text-primary)] transition-colors focus-ring whitespace-nowrap"
                  >
                    <SpecialistIcon id={id} className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{translate(language, spec.nameKey as Parameters<typeof translate>[1])}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold text-[var(--text-secondary)] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[var(--text-muted)]" />
              <span>{translate(language, 'dashboard.recentChats')}</span>
            </h2>
            {recentConversations.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">{translate(language, 'dashboard.noConversationsYet')}</p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl bg-[var(--bg-surface)]">
                {recentConversations.slice(0, 4).map((conv) => (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => onOpenConversation(conv.id)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[var(--bg-surface-hover)] transition-colors focus-ring first:rounded-t-xl last:rounded-b-xl"
                  >
                    <span className="text-[13px] text-[var(--text-primary)] truncate">{conv.title}</span>
                    <span className="text-[11.5px] text-[var(--text-muted)] whitespace-nowrap shrink-0">
                      {getSpecialistById(conv.specialistId).name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 17 AI Specialists Directory */}
      <section aria-labelledby="specialists-grid-heading" className="space-y-5 pt-4 border-t border-[var(--border-subtle)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 id="specialists-grid-heading" className="font-display text-xl font-bold text-[var(--text-primary)]">
              {translate(language, 'dashboard.specialistsHeading')}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              {translate(language, 'dashboard.specialistsSub')}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter specialists by category"
            className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto max-w-full"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-ring ${
                    active
                      ? 'bg-white/[0.11] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {translate(language, cat.key as Parameters<typeof translate>[1])}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredSpecialists.map((spec) => {
            const isSelected = specialistSelection === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => onStartWithSpecialist(spec.id)}
                className={`group flex flex-col items-start p-4 rounded-xl border transition-colors text-left focus-ring ${
                  isSelected
                    ? 'border-cyan-400/60 bg-[var(--bg-surface-hover)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-3 w-full">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${spec.accentFrom}44 0%, ${spec.accentTo}33 100%)` }}
                  >
                    <SpecialistIcon id={spec.id} className="w-4 h-4 text-cyan-200" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-semibold text-[14.5px] text-[var(--text-primary)] truncate">
                      {translate(language, spec.nameKey as Parameters<typeof translate>[1])}
                    </div>
                    <div className="text-[11.5px] text-[var(--text-muted)]">
                      {translate(language, `dashboard.cat.${spec.category}` as Parameters<typeof translate>[1])}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-[13px] text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                  {translate(language, spec.shortDescKey as Parameters<typeof translate>[1])}
                </p>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--text-muted)] pt-2">
          {translate(language, 'dashboard.roadmapNote')}
        </p>
      </section>
    </div>
  );
}

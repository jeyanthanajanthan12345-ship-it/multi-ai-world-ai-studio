import React, { useState } from 'react';
import { AlertCircle, Lock, X } from 'lucide-react';
import type { PublicUser, UILanguage } from '../shared/types';
import { PRODUCT_INFO } from '../shared/founder';
import { api } from '../lib/api';
import { translate } from '../i18n';

interface AuthModalProps {
  language: UILanguage;
  open: boolean;
  onClose: () => void;
  requiresSetup: boolean;
  publicSignupEnabled: boolean;
  onAuthenticated: (user: PublicUser) => void;
}

export function AuthModal({
  language,
  open,
  onClose,
  requiresSetup,
  publicSignupEnabled,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(requiresSetup ? 'register' : 'login');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotNote, setShowForgotNote] = useState(false);

  if (!open) return null;

  const isSetupMode = requiresSetup;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      let user: PublicUser;
      if (isSetupMode) {
        user = await api.bootstrapOwner({ email, displayName: displayName || 'Ajanthan', password });
      } else if (mode === 'register') {
        user = await api.register({ email, displayName, password });
      } else {
        user = await api.login({ email, password });
      }
      setPassword('');
      onAuthenticated(user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : translate(language, 'error.generic'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="maw-auth-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-cyan-400">
              <Lock className="w-3.5 h-3.5" />
              <span>{PRODUCT_INFO.name} {PRODUCT_INFO.version}</span>
            </div>
            <h2 id="maw-auth-title" className="font-display text-xl font-bold text-[var(--text-primary)]">
              {isSetupMode
                ? translate(language, 'auth.titleSetup')
                : mode === 'register'
                ? translate(language, 'auth.titleRegister')
                : translate(language, 'auth.titleSignIn')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={translate(language, 'action.close')}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-white/[0.06] focus-ring"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSetupMode && (
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {translate(language, 'auth.setupSubtitle')}
          </p>
        )}

        {!isSetupMode && !publicSignupEnabled && (
          <p className="text-xs text-[var(--text-muted)] leading-relaxed px-3 py-2.5 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)]">
            {translate(language, 'auth.publicSignupDisabled')}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {(isSetupMode || mode === 'register') && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                {translate(language, 'auth.displayName')}
              </label>
              <input
                id="auth-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ajanthan"
                className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-secondary)]">
              {translate(language, 'auth.email')}
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-xs font-medium text-[var(--text-secondary)]">
              {translate(language, 'auth.password')}
            </label>
            <input
              id="auth-password"
              type="password"
              required
              autoComplete={isSetupMode || mode === 'register' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus-ring"
            />
            {(isSetupMode || mode === 'register') && (
              <p className="text-[11.5px] text-[var(--text-muted)]">{translate(language, 'auth.passwordRule')}</p>
            )}
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 text-xs text-rose-400">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 rounded-xl accent-button text-sm font-semibold disabled:opacity-50 focus-ring"
          >
            {submitting
              ? '…'
              : isSetupMode
              ? translate(language, 'auth.submitSetup')
              : mode === 'register'
              ? translate(language, 'auth.submitRegister')
              : translate(language, 'auth.submitSignIn')}
          </button>
        </form>

        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          {!isSetupMode && (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowForgotNote((v) => !v)}
                className="hover:text-[var(--text-primary)] underline underline-offset-2 focus-ring rounded"
              >
                Forgot password?
              </button>
              {publicSignupEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode(mode === 'login' ? 'register' : 'login');
                  }}
                  className="text-cyan-400 hover:text-cyan-300 font-medium focus-ring rounded"
                >
                  {mode === 'login'
                    ? translate(language, 'auth.switchToRegister')
                    : translate(language, 'auth.switchToSignIn')}
                </button>
              )}
            </div>
          )}
          {showForgotNote && <p className="text-amber-300/90 leading-relaxed">{translate(language, 'auth.forgotPassword')}</p>}
          <p className="leading-relaxed">{translate(language, 'auth.verificationNote')}</p>
        </div>
      </div>
    </div>
  );
}

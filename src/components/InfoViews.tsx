import React from 'react';
import { AlertTriangle, BookOpen, Shield, User } from 'lucide-react';
import type { NavSection, UILanguage } from '../shared/types';
import { FOUNDER_INFO, PRODUCT_INFO } from '../shared/founder';
import { translate } from '../i18n';

/* ---------------- ABOUT & FOUNDER VIEW ---------------- */
export function AboutView({
  language,
  onNavigate,
}: {
  language: UILanguage;
  onNavigate: (section: NavSection) => void;
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Product Identity */}
      <header className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[var(--border-subtle)]">
        <img
          src={PRODUCT_INFO.brandMarkImage}
          alt="MultiAI World logo"
          referrerPolicy="no-referrer"
          className="w-16 h-16 rounded-2xl object-cover mix-blend-screen logo-mask bg-transparent shrink-0"
        />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="tabular-nums">{PRODUCT_INFO.version}</span>
            <span aria-hidden="true">·</span>
            <span>{PRODUCT_INFO.specialistCount} AI Specialists</span>
            <span aria-hidden="true">·</span>
            <span>English, தமிழ், සිංහල</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">{PRODUCT_INFO.name}</h1>
          <p className="text-base gradient-text font-semibold">{PRODUCT_INFO.tagline}</p>
        </div>
      </header>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          {translate(language, 'about.title')}
        </h2>
        <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed max-w-2xl">
          {translate(language, 'about.intro')}
        </p>
      </section>

      {/* Founder Profile Card — NO invented photo, graduation year, contact, or awards */}
      <section className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/[0.06] border border-[var(--border-subtle)] flex items-center justify-center text-cyan-300 shrink-0">
            <User className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs text-cyan-400 font-medium">{translate(language, 'about.founderHeading')}</div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {FOUNDER_INFO.publicName} — {FOUNDER_INFO.fullName}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{FOUNDER_INFO.position}</p>
            <p className="text-xs text-[var(--text-muted)]">
              {FOUNDER_INFO.professionalTitle} · {FOUNDER_INFO.country}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-[14.5px] text-[var(--text-secondary)] leading-relaxed">
          {FOUNDER_INFO.biography.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--border-subtle)]">
          <div className="space-y-1.5 text-sm">
            <h3 className="font-display font-semibold text-[var(--text-primary)]">
              {translate(language, 'about.educationHeading')}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">{FOUNDER_INFO.educationStatus}</p>
            <p className="text-[13px] text-[var(--text-secondary)]">
              <span className="text-[var(--text-muted)]">{translate(language, 'about.degreeLabel')}:</span>{' '}
              {FOUNDER_INFO.degree}
            </p>
            <p className="text-[13px] text-[var(--text-secondary)]">
              <span className="text-[var(--text-muted)]">{translate(language, 'about.institutionLabel')}:</span>{' '}
              {FOUNDER_INFO.institution}
            </p>
            <p className="text-[13px] text-[var(--text-secondary)]">
              <span className="text-[var(--text-muted)]">{translate(language, 'about.awardingLabel')}:</span>{' '}
              {FOUNDER_INFO.awardingUniversity}
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <h3 className="font-display font-semibold text-[var(--text-primary)]">
              {translate(language, 'about.visionHeading')}
            </h3>
            <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">{FOUNDER_INFO.vision}</p>
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
          <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">
            {translate(language, 'about.goalsHeading')}
          </h3>
          <ul className="space-y-1.5 text-[13.5px] text-[var(--text-secondary)] list-disc pl-5">
            {FOUNDER_INFO.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Honest Official Links, Future Roadmap, Legal Links */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
          <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">
            {translate(language, 'about.linksHeading')}
          </h3>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {translate(language, 'about.linksUnverified')}
          </p>
        </div>
        <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
          <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">
            {translate(language, 'about.roadmapHeading')}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {translate(language, 'about.roadmapCopy')}
          </p>
        </div>
      </section>

      <footer className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="hover:text-[var(--text-primary)] underline underline-offset-2 focus-ring rounded"
          >
            {translate(language, 'nav.privacy')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className="hover:text-[var(--text-primary)] underline underline-offset-2 focus-ring rounded"
          >
            {translate(language, 'nav.terms')}
          </button>
        </div>
        <span>{PRODUCT_INFO.copyright}</span>
      </footer>
    </div>
  );
}

/* ---------------- HELP & SUPPORT VIEW ---------------- */
export function HelpView({ language }: { language: UILanguage }) {
  const faqs = [
    {
      q: 'Are there 17 separate AI models?',
      a: 'No. In V1.0, the 17 specialist roles share the configured provider model (Gemini Interactions API) using distinct system instructions, routing rules, and context handling.',
    },
    {
      q: 'How do I switch between English, Tamil, and Sinhala?',
      a: 'Open Settings → Language & Theme to change the interface language. You can also change the AI reply language directly inside the chat composer.',
    },
    {
      q: 'Are my conversations saved automatically?',
      a: 'When you sign in to an account, conversations are saved server-side to your isolated workspace. Guest sessions stay transient until you sign in.',
    },
    {
      q: 'Can MultiAI World execute local CLI tools like Claude Code or Terminal?',
      a: 'No. The 14 developer integrations listed under Explore are catalog entries only; web execution is disabled until isolated sandboxing and authentication are verified.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {translate(language, 'help.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{translate(language, 'help.subtitle')}</p>
      </header>

      <section className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <BookOpen className="w-4 h-4 text-cyan-400" />
          <h2>{translate(language, 'help.quickStart')}</h2>
        </div>
        <ol className="list-decimal pl-5 space-y-1.5 text-[13.5px] text-[var(--text-secondary)]">
          <li>Type any prompt in the dashboard composer (press Enter to send, Shift+Enter for a new line).</li>
          <li>Leave specialist on Auto-route or pick any of the 17 AI specialists directly.</li>
          <li>Sign in or claim the local owner account to persist conversations, memories, projects, and uploaded documents.</li>
          <li>Use Autopilot to coordinate multiple specialists step by step on a larger task.</li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
          {translate(language, 'help.faqHeading')}
        </h2>
        <div className="space-y-3">
          {faqs.map((item) => (
            <div key={item.q} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1">
              <h3 className="text-sm font-medium text-[var(--text-primary)]">{item.q}</h3>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
        <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          {translate(language, 'help.contactHeading')}
        </h2>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {translate(language, 'help.contactNotConfigured')}
        </p>
      </section>
    </div>
  );
}

/* ---------------- LEGAL PAGES (PRIVACY & TERMS) ---------------- */
export function LegalView({
  language,
  kind,
  onBack,
}: {
  language: UILanguage;
  kind: 'privacy' | 'terms';
  onBack: () => void;
}) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{translate(language, 'legal.reviewBanner')}</span>
      </div>

      <header className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-cyan-400">
          <Shield className="w-3.5 h-3.5" />
          <span>{PRODUCT_INFO.name} {PRODUCT_INFO.version}</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {kind === 'privacy' ? translate(language, 'privacy.title') : translate(language, 'terms.title')}
        </h1>
      </header>

      {kind === 'privacy' ? (
        <div className="space-y-4 text-[14px] text-[var(--text-secondary)] leading-relaxed">
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">1. Data We Process</h2>
            <p>Account email, display name, hashed passwords (scrypt with random salt), conversations, user-approved memories, project instructions, and uploaded files are stored server-side per authenticated account.</p>
          </section>
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">2. AI Provider Processing</h2>
            <p>Prompts sent through chat or Autopilot are processed server-side through the configured Gemini Interactions API with stateless storage flags (`store: false`). Do not submit sensitive credentials, medical records, or confidential third-party data.</p>
          </section>
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">3. Advertising</h2>
            <p>Advertising delivery is disabled by default in V1.0. Private conversations are never shared with advertisers or used for ad targeting.</p>
          </section>
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">4. Retention, Export & Deletion</h2>
            <p>Signed-in users can export their account data as JSON or permanently delete their account and associated records inside Settings.</p>
          </section>
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">5. Hosting, Storage & Contacts</h2>
            <p>No legal entity registration, physical address, compliance certification, or unverified contact email is claimed in this draft. Final governing details must be added and approved by the project owner and qualified legal counsel prior to public launch.</p>
          </section>
        </div>
      ) : (
        <div className="space-y-4 text-[14px] text-[var(--text-secondary)] leading-relaxed">
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">1. Service Scope</h2>
            <p>MultiAI World V1.0 provides a free-first multilingual workspace with 17 AI specialist prompt roles. External CLI/desktop integrations listed in Explore are catalog entries only.</p>
          </section>
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">2. AI Limitations</h2>
            <p>AI-generated responses may contain inaccuracies. Outputs from Finance, Science, Cybersecurity, or other specialists are informational and do not constitute licensed financial, legal, medical, or professional advice.</p>
          </section>
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">3. Acceptable Use</h2>
            <p>Users must not abuse rate limits, attempt unauthorized access to other accounts, upload malicious payloads, or violate applicable laws.</p>
          </section>
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">4. Public Signup & Availability</h2>
            <p>Public registration remains disabled until mandatory security, infrastructure, legal, and localization launch gates pass.</p>
          </section>
          <section className="space-y-1">
            <h2 className="font-display font-semibold text-[var(--text-primary)]">5. Governing Law & Entity Details</h2>
            <p>Pending owner and legal counsel review. No legal entity registration or jurisdiction is asserted in this draft document.</p>
          </section>
        </div>
      )}

      <button
        type="button"
        onClick={onBack}
        className="h-9 px-4 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:bg-white/[0.05] focus-ring"
      >
        {translate(language, 'action.back')}
      </button>
    </div>
  );
}

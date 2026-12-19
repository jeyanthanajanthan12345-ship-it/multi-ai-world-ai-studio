import React from 'react';
import {
  ArrowLeftRight,
  Brain,
  Compass,
  FolderKanban,
  HelpCircle,
  Info,
  MessageSquarePlus,
  Pin,
  Search,
  Settings,
  User,
  Workflow,
  X,
} from 'lucide-react';
import type { Conversation, NavSection, PublicUser, UILanguage } from '../shared/types';
import { PRODUCT_INFO } from '../shared/founder';
import { translate } from '../i18n';

interface SidebarProps {
  language: UILanguage;
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onNewChat: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  user: PublicUser | null;
  requiresSetup: boolean;
  onOpenAuth: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  language,
  activeSection,
  onSelectSection,
  onNewChat,
  conversations,
  activeConversationId,
  onSelectConversation,
  user,
  requiresSetup,
  onOpenAuth,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const recentConversations = conversations.filter((c) => !c.archived).slice(0, 8);

  const navItems: Array<{ section: NavSection; label: string; icon: React.ReactNode }> = [
    { section: 'search', label: translate(language, 'nav.search'), icon: <Search className="w-4 h-4 shrink-0" /> },
    { section: 'memory', label: translate(language, 'nav.memory'), icon: <Brain className="w-4 h-4 shrink-0" /> },
    { section: 'transfer', label: translate(language, 'nav.transfer'), icon: <ArrowLeftRight className="w-4 h-4 shrink-0" /> },
    { section: 'projects', label: translate(language, 'nav.projects'), icon: <FolderKanban className="w-4 h-4 shrink-0" /> },
    { section: 'autopilot', label: translate(language, 'nav.autopilot'), icon: <Workflow className="w-4 h-4 shrink-0" /> },
    { section: 'explore', label: translate(language, 'nav.explore'), icon: <Compass className="w-4 h-4 shrink-0" /> },
  ];

  const utilityItems: Array<{ section: NavSection; label: string; icon: React.ReactNode }> = [
    { section: 'settings', label: translate(language, 'nav.settings'), icon: <Settings className="w-4 h-4 shrink-0" /> },
    { section: 'help', label: translate(language, 'nav.help'), icon: <HelpCircle className="w-4 h-4 shrink-0" /> },
    { section: 'about', label: translate(language, 'nav.about'), icon: <Info className="w-4 h-4 shrink-0" /> },
  ];

  const handleNav = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full w-[264px] bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] select-none">
      {/* 1. MultiAI World Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 text-left focus-ring rounded-lg min-w-0"
        >
          <img
            src={PRODUCT_INFO.brandMarkImage}
            alt="MultiAI World logo"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-lg object-cover mix-blend-screen logo-mask shrink-0 bg-transparent"
          />
          <div className="min-w-0">
            <div className="font-display font-bold text-[15px] leading-tight text-[var(--text-primary)] whitespace-nowrap truncate">
              {PRODUCT_INFO.name}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] tabular-nums">{PRODUCT_INFO.version}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={translate(language, 'nav.closeMenu')}
          className="lg:hidden p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.06] focus-ring"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2. New Chat CTA */}
      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl accent-button text-sm font-semibold focus-ring whitespace-nowrap transition-all"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" />
          <span className="truncate">{translate(language, 'nav.newChat')}</span>
        </button>
      </div>

      {/* Primary Workspace Navigation */}
      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const active = activeSection === item.section;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => handleNav(item.section)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-2.5 h-9 px-3 rounded-lg text-[13.5px] font-medium transition-colors focus-ring whitespace-nowrap ${
                  active
                    ? 'bg-white/[0.09] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className={active ? 'text-cyan-400' : 'text-[var(--text-muted)]'}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* 4. Recent Conversations */}
        <div className="space-y-1.5">
          <div className="px-3 text-[12px] font-medium text-[var(--text-muted)] truncate">
            {translate(language, 'nav.recent')}
          </div>
          {recentConversations.length === 0 ? (
            <div className="px-3 py-2 text-[12px] text-[var(--text-muted)] leading-snug">
              {translate(language, 'nav.noRecent')}
            </div>
          ) : (
            <div className="space-y-0.5">
              {recentConversations.map((conv) => {
                const isSelected = activeSection === 'chat' && activeConversationId === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-2 h-8 px-3 rounded-lg text-[13px] transition-colors focus-ring text-left ${
                      isSelected
                        ? 'bg-white/[0.09] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {conv.pinned && <Pin className="w-3 h-3 text-cyan-400 shrink-0" aria-label="Pinned" />}
                    <span className="truncate flex-1">{conv.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 9, 10, 11. Settings, Help & Support, About */}
        <div className="space-y-0.5 pt-2 border-t border-[var(--border-subtle)]">
          {utilityItems.map((item) => {
            const active = activeSection === item.section;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => handleNav(item.section)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-2.5 h-9 px-3 rounded-lg text-[13.5px] font-medium transition-colors focus-ring whitespace-nowrap ${
                  active
                    ? 'bg-white/[0.09] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className={active ? 'text-cyan-400' : 'text-[var(--text-muted)]'}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 12 & 13. User Profile & Free Plan Indicator */}
      <div className="p-3 border-t border-[var(--border-subtle)] space-y-2">
        <button
          type="button"
          onClick={() => {
            if (user) {
              handleNav('settings');
            } else {
              onOpenAuth();
              onCloseMobile();
            }
          }}
          className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/[0.05] transition-colors focus-ring text-left"
        >
          <div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-cyan-300 shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
              {user
                ? user.displayName
                : requiresSetup
                ? translate(language, 'nav.setupAccount')
                : translate(language, 'nav.signIn')}
            </div>
            <div className="text-[11.5px] text-[var(--text-muted)] truncate">
              {user ? user.email : translate(language, 'nav.profile')}
            </div>
          </div>
        </button>

        <div className="flex items-center justify-between px-2.5 text-[11.5px] text-[var(--text-muted)]">
          <span>{translate(language, 'app.plan.free')}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{PRODUCT_INFO.specialistCount} AI</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label={translate(language, 'nav.closeMenu')}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}

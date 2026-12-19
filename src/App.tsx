import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import type {
  AppTheme,
  ChatMessage,
  Conversation,
  HealthStatus,
  MemoryItem,
  NavSection,
  ProjectItem,
  ProviderId,
  ProviderStatus,
  PublicUser,
  ResponseLanguage,
  SpecialistId,
  UILanguage,
  UploadedFileItem,
} from './shared/types';
import { PRODUCT_INFO } from './shared/founder';
import { api, fileToBase64, streamChat } from './lib/api';
import { translate } from './i18n';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { ChatView } from './components/ChatView';
import {
  AutopilotView,
  MemoryView,
  ProjectsView,
  SearchView,
  TransferView,
} from './components/WorkspaceViews';
import { ExploreView, SettingsView } from './components/CatalogViews';
import { AboutView, HelpView, LegalView } from './components/InfoViews';
import { AuthModal } from './components/AuthModal';

const PREFS_KEY = 'maw_ui_prefs_v1';

function readLocalPrefs(): {
  language: UILanguage;
  responseLanguage: ResponseLanguage;
  theme: AppTheme;
  recentSpecialists: SpecialistId[];
} {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { language: 'en', responseLanguage: 'auto', theme: 'deep-black', recentSpecialists: [] };
    const parsed = JSON.parse(raw);
    return {
      language: parsed.language === 'ta' || parsed.language === 'si' ? parsed.language : 'en',
      responseLanguage: ['auto', 'en', 'ta', 'si'].includes(parsed.responseLanguage) ? parsed.responseLanguage : 'auto',
      theme: parsed.theme === 'midnight-blue' ? 'midnight-blue' : 'deep-black',
      recentSpecialists: Array.isArray(parsed.recentSpecialists) ? parsed.recentSpecialists.slice(0, 6) : [],
    };
  } catch {
    return { language: 'en', responseLanguage: 'auto', theme: 'deep-black', recentSpecialists: [] };
  }
}

export default function App() {
  const initialPrefs = readLocalPrefs();
  const [language, setLanguage] = useState<UILanguage>(initialPrefs.language);
  const [responseLanguage, setResponseLanguage] = useState<ResponseLanguage>(initialPrefs.responseLanguage);
  const [theme, setTheme] = useState<AppTheme>(initialPrefs.theme);
  const [recentSpecialists, setRecentSpecialists] = useState<SpecialistId[]>(initialPrefs.recentSpecialists);

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [user, setUser] = useState<PublicUser | null>(null);
  const [requiresSetup, setRequiresSetup] = useState(false);
  const [publicSignupEnabled, setPublicSignupEnabled] = useState(false);

  const [providers, setProviders] = useState<ProviderStatus[]>([
    {
      id: 'gemini',
      name: 'Gemini (Interactions API)',
      configured: true,
      connected: true,
      streamingSupported: true,
      defaultModel: 'gemini-helium',
      models: ['gemini-helium', 'gemini-3.5-flash-lite'],
      reason: 'Checking server connectivity…',
    },
  ]);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [guestMessages, setGuestMessages] = useState<ChatMessage[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [attachedFileIds, setAttachedFileIds] = useState<string[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const [composerValue, setComposerValue] = useState('');
  const [specialistSelection, setSpecialistSelection] = useState<SpecialistId | 'auto'>('auto');
  const [provider, setProvider] = useState<ProviderId>('gemini');
  const [model, setModel] = useState('gemini-helium');
  const [useMemoryInChat, setUseMemoryInChat] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [streamingSpecialistId, setStreamingSpecialistId] = useState<SpecialistId | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastSentPrompt, setLastSentPrompt] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Sync theme class on document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-deep-black', 'theme-midnight-blue');
    root.classList.add(theme === 'midnight-blue' ? 'theme-midnight-blue' : 'theme-deep-black');
    document.documentElement.lang = language;
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ language, responseLanguage, theme, recentSpecialists })
      );
    } catch {
      // ignore storage errors
    }
  }, [language, responseLanguage, theme, recentSpecialists]);

  const loadUserWorkspace = useCallback(async () => {
    try {
      const [convRes, memRes, projRes, fileRes] = await Promise.all([
        api.listConversations(),
        api.listMemories(),
        api.listProjects(),
        api.listFiles(),
      ]);
      setConversations(convRes.conversations);
      setMemories(memRes.memories);
      setProjects(projRes.projects);
      setFiles(fileRes.files);
    } catch {
      // leave empty on error
    }
  }, []);

  // Boot: load health, providers, and auth status
  useEffect(() => {
    api
      .getHealth()
      .then((h) => {
        setHealth(h);
        if (h.providers?.length) {
          setProviders(h.providers);
          const firstConnected = h.providers.find((p) => p.connected);
          if (firstConnected) {
            setProvider(firstConnected.id);
            setModel(firstConnected.defaultModel);
          }
        }
      })
      .catch(() => {});

    api
      .getAuthStatus()
      .then((status) => {
        setRequiresSetup(status.requiresSetup);
        setPublicSignupEnabled(status.publicSignupEnabled);
        if (status.user) {
          setUser(status.user);
          setLanguage(status.user.preferences.language);
          setResponseLanguage(status.user.preferences.responseLanguage);
          setTheme(status.user.preferences.theme);
          setUseMemoryInChat(status.user.preferences.useMemoryInChat);
          setNotificationsEnabled(status.user.preferences.notificationsEnabled);
          loadUserWorkspace();
        }
      })
      .catch(() => {});
  }, [loadUserWorkspace]);

  const activeConversation = activeConversationId
    ? conversations.find((c) => c.id === activeConversationId) ?? null
    : null;

  const displayedMessages = user ? activeConversation?.messages ?? [] : guestMessages;
  const attachedFiles = files.filter((f) => attachedFileIds.includes(f.id));
  const activeMemoryCount = user && useMemoryInChat ? memories.filter((m) => m.active).length : 0;
  const activeProjectName =
    activeProjectId ? projects.find((p) => p.id === activeProjectId)?.name ?? null : null;

  const recordRecentSpecialist = (id: SpecialistId) => {
    setRecentSpecialists((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6));
  };

  const handleLanguageChange = (next: UILanguage) => {
    setLanguage(next);
    if (user) {
      api.updateProfile({ preferences: { language: next } }).then((r) => setUser(r.user)).catch(() => {});
    }
  };

  const handleResponseLanguageChange = (next: ResponseLanguage) => {
    setResponseLanguage(next);
    if (user) {
      api.updateProfile({ preferences: { responseLanguage: next } }).then((r) => setUser(r.user)).catch(() => {});
    }
  };

  const handleThemeChange = (next: AppTheme) => {
    setTheme(next);
    if (user) {
      api.updateProfile({ preferences: { theme: next } }).then((r) => setUser(r.user)).catch(() => {});
    }
  };

  const handleAuthenticated = (authedUser: PublicUser) => {
    setUser(authedUser);
    setRequiresSetup(false);
    setLanguage(authedUser.preferences.language);
    setResponseLanguage(authedUser.preferences.responseLanguage);
    setTheme(authedUser.preferences.theme);
    setUseMemoryInChat(authedUser.preferences.useMemoryInChat);
    setNotificationsEnabled(authedUser.preferences.notificationsEnabled);
    setGuestMessages([]);
    loadUserWorkspace();
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setConversations([]);
    setActiveConversationId(null);
    setMemories([]);
    setProjects([]);
    setFiles([]);
    setAttachedFileIds([]);
    setActiveProjectId(null);
    setGuestMessages([]);
    api.getAuthStatus().then((s) => setRequiresSetup(s.requiresSetup)).catch(() => {});
  };

  const sendPrompt = async (promptOverride?: string) => {
    const prompt = (promptOverride ?? composerValue).trim();
    if (!prompt || isLoadingChat) return;

    setChatError(null);
    setLastSentPrompt(prompt);
    setComposerValue('');
    setStreamingText('');
    setIsLoadingChat(true);
    setActiveSection('chat');

    const tempUserMsgId = `local-u-${Date.now()}`;
    const selectedSpec: SpecialistId = specialistSelection === 'auto' ? 'general' : specialistSelection;
    setStreamingSpecialistId(selectedSpec);

    const optimisticUserMsg: ChatMessage = {
      id: tempUserMsgId,
      role: 'user',
      content: prompt,
      specialistId: selectedSpec,
      routedAutomatically: specialistSelection === 'auto',
      attachedFileIds: attachedFileIds.length > 0 ? [...attachedFileIds] : undefined,
      createdAt: new Date().toISOString(),
    };

    if (user) {
      if (activeConversationId) {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversationId ? { ...c, messages: [...c.messages, optimisticUserMsg] } : c
          )
        );
      }
    } else {
      setGuestMessages((prev) => [...prev, optimisticUserMsg]);
    }

    const controller = new AbortController();
    abortRef.current = controller;
    let resolvedConvId = activeConversationId;
    let accumulated = '';
    let resolvedSpec: SpecialistId = selectedSpec;

    try {
      await streamChat(
        {
          message: prompt,
          conversationId: user ? activeConversationId : null,
          projectId: user && !activeConversationId ? activeProjectId : null,
          specialistId: specialistSelection,
          autoRoute: specialistSelection === 'auto',
          provider,
          model,
          responseLanguage,
          attachedFileIds: user ? attachedFileIds : [],
          history: user
            ? undefined
            : guestMessages.map((m) => ({ role: m.role, content: m.content })),
        },
        {
          onMeta: (meta) => {
            resolvedSpec = meta.specialistId;
            setStreamingSpecialistId(meta.specialistId);
            recordRecentSpecialist(meta.specialistId);
            if (user && meta.conversationId && !resolvedConvId) {
              resolvedConvId = meta.conversationId;
              setActiveConversationId(meta.conversationId);
              setConversations((prev) => [
                {
                  id: meta.conversationId!,
                  userId: user.id,
                  title: prompt.slice(0, 60),
                  specialistId: meta.specialistId,
                  projectId: activeProjectId,
                  pinned: false,
                  archived: false,
                  messages: [optimisticUserMsg],
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                },
                ...prev,
              ]);
            }
          },
          onDelta: (chunk) => {
            accumulated += chunk;
            setStreamingText(accumulated);
          },
          onDone: (payload) => {
            if (user && payload.conversationId) {
              setConversations((prev) =>
                prev.map((c) =>
                  c.id === payload.conversationId
                    ? {
                        ...c,
                        specialistId: payload.message.specialistId,
                        updatedAt: payload.message.createdAt,
                        messages: [...c.messages, payload.message as ChatMessage],
                      }
                    : c
                )
              );
              setAttachedFileIds([]);
            } else {
              setGuestMessages((prev) => [...prev, payload.message as ChatMessage]);
            }
            recordRecentSpecialist(resolvedSpec);
          },
          onError: (msg) => {
            setChatError(msg);
          },
        },
        controller.signal
      );
    } catch (err) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        setChatError(err instanceof Error ? err.message : translate(language, 'error.network'));
      }
    } finally {
      setIsLoadingChat(false);
      setStreamingText('');
      abortRef.current = null;
    }
  };

  const handleUploadFile = async (file: File) => {
    const base64Data = await fileToBase64(file);
    const res = await api.uploadFile({
      filename: file.name,
      mimeType: file.type || 'application/octet-stream',
      base64Data,
    });
    setFiles((prev) => [res.file, ...prev]);
    setAttachedFileIds((prev) => [...prev.slice(-2), res.file.id]);
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setActiveProjectId(null);
    setGuestMessages([]);
    setAttachedFileIds([]);
    setChatError(null);
    setComposerValue('');
    setActiveSection('dashboard');
  };

  const handleStartWithSpecialist = (id: SpecialistId, prompt?: string) => {
    setSpecialistSelection(id);
    recordRecentSpecialist(id);
    if (prompt) {
      setComposerValue(prompt);
      setActiveSection('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setActiveConversationId(null);
      setActiveSection('chat');
    }
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      <Sidebar
        language={language}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onNewChat={handleNewChat}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(id) => {
          setActiveConversationId(id);
          setActiveSection('chat');
        }}
        user={user}
        requiresSetup={requiresSetup}
        onOpenAuth={() => setAuthModalOpen(true)}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact mobile header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label={translate(language, 'nav.openMenu')}
            className="p-2 -ml-2 rounded-lg text-[var(--text-secondary)] hover:text-white focus-ring"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-sm text-[var(--text-primary)] whitespace-nowrap">
            {PRODUCT_INFO.name}
          </span>
          <button
            type="button"
            onClick={() => (user ? setActiveSection('settings') : setAuthModalOpen(true))}
            className="text-xs font-medium text-cyan-400 whitespace-nowrap focus-ring rounded px-2 py-1"
          >
            {user ? user.displayName.split(' ')[0] : translate(language, 'nav.signIn')}
          </button>
        </header>

        <main className="flex-1 min-w-0">
          {activeSection === 'dashboard' && (
            <DashboardView
              language={language}
              userDisplayName={user?.displayName ?? null}
              isAuthenticated={Boolean(user)}
              requiresSetup={requiresSetup}
              onOpenAuth={() => setAuthModalOpen(true)}
              composerValue={composerValue}
              onComposerChange={setComposerValue}
              onSend={() => sendPrompt()}
              onStop={() => abortRef.current?.abort()}
              isLoading={isLoadingChat}
              chatError={chatError}
              specialistSelection={specialistSelection}
              onSpecialistChange={setSpecialistSelection}
              onStartWithSpecialist={handleStartWithSpecialist}
              recentlyUsedSpecialists={recentSpecialists}
              recentConversations={conversations.filter((c) => !c.archived)}
              onOpenConversation={(id) => {
                setActiveConversationId(id);
                setActiveSection('chat');
              }}
              provider={provider}
              onProviderChange={setProvider}
              model={model}
              onModelChange={setModel}
              providers={providers}
              responseLanguage={responseLanguage}
              onResponseLanguageChange={handleResponseLanguageChange}
              attachedFiles={attachedFiles}
              onUploadFile={handleUploadFile}
              onRemoveAttachment={(id) => setAttachedFileIds((prev) => prev.filter((x) => x !== id))}
              memoryActiveCount={activeMemoryCount}
              activeProjectName={activeProjectName}
            />
          )}

          {activeSection === 'chat' && (
            <ChatView
              language={language}
              conversation={activeConversation}
              messages={displayedMessages}
              streamingText={streamingText}
              streamingSpecialistId={streamingSpecialistId}
              isAuthenticated={Boolean(user)}
              projects={projects}
              onRenameConversation={async (title) => {
                if (!activeConversation) return;
                const res = await api.updateConversation(activeConversation.id, { title });
                setConversations((prev) => prev.map((c) => (c.id === res.conversation.id ? res.conversation : c)));
              }}
              onTogglePin={async () => {
                if (!activeConversation) return;
                const res = await api.updateConversation(activeConversation.id, { pinned: !activeConversation.pinned });
                setConversations((prev) => prev.map((c) => (c.id === res.conversation.id ? res.conversation : c)));
              }}
              onToggleArchive={async () => {
                if (!activeConversation) return;
                const res = await api.updateConversation(activeConversation.id, { archived: !activeConversation.archived });
                setConversations((prev) => prev.map((c) => (c.id === res.conversation.id ? res.conversation : c)));
              }}
              onAssignProject={async (projectId) => {
                if (!activeConversation) return;
                const res = await api.updateConversation(activeConversation.id, { projectId });
                setConversations((prev) => prev.map((c) => (c.id === res.conversation.id ? res.conversation : c)));
              }}
              onDeleteConversation={async () => {
                if (!activeConversation) return;
                await api.deleteConversation(activeConversation.id);
                setConversations((prev) => prev.filter((c) => c.id !== activeConversation.id));
                setActiveConversationId(null);
              }}
              composerValue={composerValue}
              onComposerChange={setComposerValue}
              onSend={() => sendPrompt()}
              onRetryLast={() => {
                if (lastSentPrompt) sendPrompt(lastSentPrompt);
              }}
              onStop={() => abortRef.current?.abort()}
              isLoading={isLoadingChat}
              chatError={chatError}
              specialistSelection={specialistSelection}
              onSpecialistChange={setSpecialistSelection}
              provider={provider}
              onProviderChange={setProvider}
              model={model}
              onModelChange={setModel}
              providers={providers}
              responseLanguage={responseLanguage}
              onResponseLanguageChange={handleResponseLanguageChange}
              attachedFiles={attachedFiles}
              onUploadFile={handleUploadFile}
              onRemoveAttachment={(id) => setAttachedFileIds((prev) => prev.filter((x) => x !== id))}
              memoryActiveCount={activeMemoryCount}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}

          {activeSection === 'search' && (
            <SearchView
              language={language}
              conversations={conversations}
              projects={projects}
              onOpenConversation={(id) => {
                setActiveConversationId(id);
                setActiveSection('chat');
              }}
              onStartWithSpecialist={(id) => handleStartWithSpecialist(id)}
              onOpenProjects={() => setActiveSection('projects')}
            />
          )}

          {activeSection === 'memory' && (
            <MemoryView
              language={language}
              isAuthenticated={Boolean(user)}
              onOpenAuth={() => setAuthModalOpen(true)}
              memories={memories}
              onCreate={async (input) => {
                const res = await api.createMemory(input);
                setMemories((prev) => [res.memory, ...prev]);
              }}
              onUpdate={async (id, patch) => {
                const res = await api.updateMemory(id, patch);
                setMemories((prev) => prev.map((m) => (m.id === id ? res.memory : m)));
              }}
              onDelete={async (id) => {
                await api.deleteMemory(id);
                setMemories((prev) => prev.filter((m) => m.id !== id));
              }}
            />
          )}

          {activeSection === 'transfer' && (
            <TransferView
              language={language}
              isAuthenticated={Boolean(user)}
              onOpenAuth={() => setAuthModalOpen(true)}
              conversations={conversations}
              projects={projects}
              onTransfer={async (sourceConversationId, targetProjectId) => {
                const res = await api.transferConversation({ sourceConversationId, targetProjectId });
                setConversations((prev) => prev.map((c) => (c.id === res.conversation.id ? res.conversation : c)));
              }}
            />
          )}

          {activeSection === 'projects' && (
            <ProjectsView
              language={language}
              isAuthenticated={Boolean(user)}
              onOpenAuth={() => setAuthModalOpen(true)}
              projects={projects}
              conversations={conversations}
              onCreate={async (input) => {
                const res = await api.createProject(input);
                setProjects((prev) => [res.project, ...prev]);
              }}
              onUpdate={async (id, patch) => {
                const res = await api.updateProject(id, patch);
                setProjects((prev) => prev.map((p) => (p.id === id ? res.project : p)));
              }}
              onDelete={async (id) => {
                await api.deleteProject(id);
                setProjects((prev) => prev.filter((p) => p.id !== id));
                setConversations((prev) =>
                  prev.map((c) => (c.projectId === id ? { ...c, projectId: null } : c))
                );
              }}
              onOpenProjectChat={(project) => {
                setActiveProjectId(project.id);
                setActiveConversationId(null);
                setSpecialistSelection(project.defaultSpecialist);
                setActiveSection('chat');
              }}
            />
          )}

          {activeSection === 'autopilot' && (
            <AutopilotView language={language} responseLanguage={responseLanguage} />
          )}

          {activeSection === 'explore' && (
            <ExploreView
              language={language}
              onStartWithSpecialist={(id) => handleStartWithSpecialist(id)}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              language={language}
              onLanguageChange={handleLanguageChange}
              responseLanguage={responseLanguage}
              onResponseLanguageChange={handleResponseLanguageChange}
              theme={theme}
              onThemeChange={handleThemeChange}
              user={user}
              onUserUpdated={setUser}
              onLogout={handleLogout}
              onOpenAuth={() => setAuthModalOpen(true)}
              providers={providers}
              health={health}
              files={files}
              onUploadFile={handleUploadFile}
              onDeleteFile={async (id) => {
                await api.deleteFile(id);
                setFiles((prev) => prev.filter((f) => f.id !== id));
                setAttachedFileIds((prev) => prev.filter((x) => x !== id));
              }}
              useMemoryInChat={useMemoryInChat}
              onUseMemoryChange={(next) => {
                setUseMemoryInChat(next);
                if (user) {
                  api.updateProfile({ preferences: { useMemoryInChat: next } }).then((r) => setUser(r.user)).catch(() => {});
                }
              }}
              notificationsEnabled={notificationsEnabled}
              onNotificationsChange={(next) => {
                setNotificationsEnabled(next);
                if (user) {
                  api.updateProfile({ preferences: { notificationsEnabled: next } }).then((r) => setUser(r.user)).catch(() => {});
                }
              }}
            />
          )}

          {activeSection === 'help' && <HelpView language={language} />}

          {activeSection === 'about' && (
            <AboutView language={language} onNavigate={(section) => setActiveSection(section)} />
          )}

          {activeSection === 'privacy' && (
            <LegalView language={language} kind="privacy" onBack={() => setActiveSection('about')} />
          )}

          {activeSection === 'terms' && (
            <LegalView language={language} kind="terms" onBack={() => setActiveSection('about')} />
          )}
        </main>
      </div>

      <AuthModal
        language={language}
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        requiresSetup={requiresSetup}
        publicSignupEnabled={publicSignupEnabled}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}

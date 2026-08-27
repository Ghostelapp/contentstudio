import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  MessageSquare,
  Send,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Zap,
  Lightbulb,
  ArrowRight,
  Layers,
  Bot,
  User as UserIcon,
  Settings2,
  Trash2,
  Plus,
  Download,
  Sliders,
  ChevronDown,
  ShieldCheck,
  Search,
  Flame,
  DollarSign,
  Eye,
  Cpu,
  CornerDownLeft,
  X,
  FileText,
  Terminal,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, ChatRoleKey, ChatSession } from '../types';

interface RoleConfig {
  key: ChatRoleKey;
  name: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  defaultPrompt: string;
  systemSummary: string;
}

const ROLES: RoleConfig[] = [
  {
    key: 'marketing_director',
    name: 'Marketing Director',
    shortDesc: 'Omnichannel growth, campaign architectures & neuromarketing',
    icon: Sparkles,
    badge: 'STRATEGY',
    defaultPrompt: 'What campaign, hook, or growth architecture can we engineer today?',
    systemSummary: 'Chief Marketing Officer persona focusing on full-funnel content marketing architectures, editorial calendars, positioning, and go-to-market execution.',
  },
  {
    key: 'seo_architect',
    name: 'SEO & Search Architect',
    shortDesc: 'Search intent, keyword clusters, schema & ranking briefs',
    icon: Search,
    badge: 'SEARCH',
    defaultPrompt: 'Which keyword cluster, search intent, or topic outline are we targeting?',
    systemSummary: 'Search Engine Optimization specialist providing topic clustering, header hierarchies (H1/H2/H3), schema recommendations, and high-ranking briefs.',
  },
  {
    key: 'social_master',
    name: 'Viral Hooks & Social Scriptwriter',
    shortDesc: '0-3s retention hooks, Reels/TikTok pacing & carousels',
    icon: Flame,
    badge: 'VIRAL',
    defaultPrompt: 'What video concept or carousel script are we engineering for retention?',
    systemSummary: 'Short-form video and viral hook specialist crafting 0-3 second psychological retention hooks, dynamic B-roll cues, and multi-slide carousels.',
  },
  {
    key: 'direct_copywriter',
    name: 'Direct Response Copywriter',
    shortDesc: 'Landing pages, email funnels, urgency & conversion CTAs',
    icon: DollarSign,
    badge: 'SALES',
    defaultPrompt: 'What offer, landing page hero, or email nurture sequence are we writing?',
    systemSummary: 'Direct response copywriter building high-converting landing pages, objection-crushing offer stacks, abandoned cart funnels, and urgency CTAs.',
  },
  {
    key: 'brand_auditor',
    name: 'Brand Voice & Tone Auditor',
    shortDesc: 'Fluff removal, tone alignment & positioning critique',
    icon: ShieldCheck,
    badge: 'AUDIT',
    defaultPrompt: 'Paste your copy or campaign brief for an uncompromising brand audit.',
    systemSummary: 'Tone-of-voice and brand identity auditor eliminating generic SaaS fluff, verifying demographic alignment, and polishing positioning.',
  },
];

const MODELS = [
  {
    id: 'gemini-3.5-flash',
    name: 'Gemini 3.5 Flash',
    tag: 'GENERAL TASKS',
    description: 'Balanced speed and deep context for strategy, marketing copy, and multi-turn workflows.',
    isDefault: true,
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash Lite',
    tag: 'FAST TASKS',
    description: 'Sub-second latency for rapid-fire hooks, instant headlines, and quick revisions.',
    isFast: true,
  },
  {
    id: 'gemini-3.1-pro-preview',
    name: 'Gemini 3.1 Pro Preview',
    tag: 'COMPLEX TASKS',
    description: 'Maximum reasoning power for complex multi-channel campaigns, math, logic, and deep analysis.',
    isPro: true,
  },
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash',
    tag: 'CREATIVE',
    description: 'Hybrid reasoning with creative generation and multimodal adaptability.',
  },
];

export const ChatView: React.FC = () => {
  const { user, token, brands, activeBrandId, openPaywall, showToast } = useApp();

  // Sessions and Active Chat State
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Model & Persona Configuration
  const [selectedRole, setSelectedRole] = useState<ChatRoleKey>('marketing_director');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.5-flash');
  const [customSystemPrompt, setCustomSystemPrompt] = useState<string>('');
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [showSessionsDrawer, setShowSessionsDrawer] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeBrand = brands.find((b) => b.id === activeBrandId);
  const currentRole = ROLES.find((r) => r.key === selectedRole) || ROLES[0];
  const currentModelObj = MODELS.find((m) => m.id === selectedModel) || MODELS[0];

  // Fetch or initialize chat sessions on mount
  useEffect(() => {
    fetchSessions();
  }, [token]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/v1/chat/sessions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.sessions && data.sessions.length > 0) {
          setSessions(data.sessions);
          const first = data.sessions[0];
          setActiveSessionId(first.id);
          setMessages(first.messages || []);
          if (first.role) setSelectedRole(first.role);
          if (first.model) setSelectedModel(first.model);
        } else {
          // Initialize a default session
          createNewSession('marketing_director', 'gemini-3.5-flash');
        }
      }
    } catch (err) {
      console.error('Failed to load chat sessions:', err);
    }
  };

  const createNewSession = async (role: ChatRoleKey = selectedRole, model: string = selectedModel) => {
    try {
      const roleObj = ROLES.find((r) => r.key === role) || ROLES[0];
      const res = await fetch('/api/v1/chat/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: `${roleObj.name} Session`,
          brandId: activeBrandId || undefined,
          role,
          model,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const newSession: ChatSession = data.session;
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
        setMessages(newSession.messages || []);
        setSelectedRole(role);
        setSelectedModel(model);
        setShowSessionsDrawer(false);
        showToast(`Initialized new session with ${roleObj.name}`, 'info');
      }
    } catch (err: any) {
      showToast('Could not initialize chat session', 'error');
    }
  };

  const selectSession = (session: ChatSession) => {
    setActiveSessionId(session.id);
    setMessages(session.messages || []);
    if (session.role) setSelectedRole(session.role);
    if (session.model) setSelectedModel(session.model);
    setShowSessionsDrawer(false);
  };

  const deleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/v1/chat/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const remaining = sessions.filter((s) => s.id !== sessionId);
        setSessions(remaining);
        if (activeSessionId === sessionId) {
          if (remaining.length > 0) {
            selectSession(remaining[0]);
          } else {
            createNewSession();
          }
        }
        showToast('Chat session deleted', 'info');
      }
    } catch (err) {
      showToast('Failed to delete session', 'error');
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = textToSend !== undefined ? textToSend : input;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      let endpoint = '/api/v1/chat';
      let payload: any = {
        message: text.trim(),
        role: selectedRole,
        model: selectedModel,
        brandId: activeBrandId || undefined,
        customSystemInstruction: customSystemPrompt.trim() || undefined,
        history: messages.slice(-12).map((m) => ({ role: m.role, content: m.content })),
      };

      if (activeSessionId) {
        endpoint = `/api/v1/chat/sessions/${activeSessionId}/messages`;
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Chat generation failed');
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = data.message || {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        createdAt: new Date().toISOString(),
        modelUsed: data.modelUsed || selectedModel,
        tokensUsed: data.tokensUsed,
        structuredSuggestions: data.suggestions,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Update sessions list metadata
      if (activeSessionId) {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId
              ? {
                  ...s,
                  updatedAt: new Date().toISOString(),
                  title:
                    s.title.startsWith('New Strategy') && text.length > 0
                      ? text.slice(0, 35) + (text.length > 35 ? '...' : '')
                      : s.title,
                }
              : s
          )
        );
      }
    } catch (err: any) {
      showToast(err.message || 'Chat generation error', 'error');
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Response copied to clipboard', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const exportChat = (format: 'markdown' | 'json') => {
    if (format === 'markdown') {
      let md = `# AI Marketing Chat Export - ${currentRole.name}\n`;
      md += `**Engine:** ${selectedModel} | **Exported:** ${new Date().toLocaleString()}\n`;
      if (activeBrand) md += `**Brand Voice Context:** ${activeBrand.name}\n`;
      md += `\n---\n\n`;

      messages.forEach((m) => {
        md += `### ${m.role === 'user' ? '👤 User' : `🤖 ${currentRole.name}`}\n`;
        md += `${m.content}\n\n`;
      });

      const blob = new Blob([md], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat_export_${Date.now()}.md`;
      a.click();
    } else {
      const data = {
        sessionId: activeSessionId,
        role: selectedRole,
        model: selectedModel,
        brandVoice: activeBrand?.name || null,
        exportedAt: new Date().toISOString(),
        messages,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat_export_${Date.now()}.json`;
      a.click();
    }
    showToast(`Chat exported as ${format.toUpperCase()}`, 'info');
  };

  const promptStarters: Record<ChatRoleKey, string[]> = {
    marketing_director: [
      '🚀 Outline a 7-day multi-channel product launch campaign',
      '🎯 Diagnose my audience positioning and value proposition',
      '💡 Give me 10 scroll-stopping marketing hooks for this quarter',
      '📊 Create an omnichannel content calendar strategy',
    ],
    seo_architect: [
      '🔍 Build a semantic topic cluster for my target keyword',
      '📑 Generate a high-ranking SEO content brief with H2/H3 headers',
      '🏷️ Recommend schema markup and FAQ snippets for search engines',
      '📈 How do I optimize my landing page to outrank competitors?',
    ],
    social_master: [
      '🔥 Write 5 high-retention 0-3s visual hooks for TikTok/Reels',
      '🎬 Script a 60-second educational short with B-roll & pacing cues',
      '📱 Create a 7-slide viral Instagram carousel storyboard',
      '⚡ What engagement triggers can I add to increase shares?',
    ],
    direct_copywriter: [
      '💰 Write a high-converting above-the-fold landing page hero section',
      '📧 Draft a 3-part abandoned cart recovery email sequence',
      '🛡️ How do I counter the #1 price objection in my sales pitch?',
      '🎯 Craft 5 high-urgency call-to-action (CTA) button variations',
    ],
    brand_auditor: [
      '🛡️ Audit this copy against our tone guidelines and strip generic fluff',
      '💎 How can we make our brand voice stand out from competitors?',
      '✍️ Rewrite this corporate paragraph to sound bold and modern',
      '🔍 Check this headline for clarity, punchiness, and emotional resonance',
    ],
  };

  const activeStarters = promptStarters[selectedRole] || promptStarters.marketing_director;

  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)] pb-2 animate-in fade-in duration-300">
      {/* Top Telemetry & Control Bar */}
      <div className="bg-[#0A0A0A] border border-[#222222] p-3 mb-3 flex flex-wrap items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white text-black flex items-center justify-center font-bold">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[#00FF41] font-bold">
                [SYS_CHAT_ENGINE]
              </span>
              <span className="font-mono text-[10px] uppercase text-zinc-500">
                MULTI-TURN CONVERSATION
              </span>
            </div>
            <h1 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <span>{currentRole.name}</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-[#151515] border border-[#333333] text-zinc-300 font-mono">
                {currentRole.badge}
              </span>
            </h1>
          </div>
        </div>

        {/* Model, Brand and Config Actions */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Active Model Indicator / Selector */}
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-[#111111] border border-[#333333] text-white font-mono text-xs px-2.5 py-1.5 appearance-none pr-7 focus:outline-none focus:border-[#00FF41] cursor-pointer"
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} [{m.tag}]
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2 top-2.5 pointer-events-none" />
          </div>

          {/* Active Brand Voice context */}
          {activeBrand && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#111111] border border-[#333333] text-zinc-300 font-mono text-xs">
              <Layers className="w-3.5 h-3.5 text-[#00FF41]" />
              <span className="truncate max-w-[120px]">{activeBrand.name}</span>
            </div>
          )}

          {/* Sessions Drawer Toggle */}
          <button
            onClick={() => setShowSessionsDrawer(!showSessionsDrawer)}
            className="px-2.5 py-1.5 bg-[#151515] hover:bg-[#202020] border border-[#333333] text-white font-mono text-xs flex items-center gap-1.5 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">CHATS</span> ({sessions.length})
          </button>

          {/* System Prompt & Config Drawer Toggle */}
          <button
            onClick={() => setShowConfigDrawer(!showConfigDrawer)}
            className={`p-1.5 border font-mono text-xs flex items-center gap-1.5 transition-colors ${
              showConfigDrawer
                ? 'bg-white text-black border-white'
                : 'bg-[#151515] hover:bg-[#202020] border-[#333333] text-white'
            }`}
            title="Configure System Instructions and Persona Role"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Role Navigation Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 mb-3">
        {ROLES.map((r) => {
          const Icon = r.icon;
          const isSelected = selectedRole === r.key;
          return (
            <button
              key={r.key}
              onClick={() => setSelectedRole(r.key)}
              className={`p-2 border text-left flex flex-col justify-between transition-all ${
                isSelected
                  ? 'bg-[#151515] border-white text-white shadow-md'
                  : 'bg-[#0A0A0A] border-[#222222] text-zinc-400 hover:text-white hover:border-[#444444]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#00FF41]' : 'text-zinc-500'}`} />
                <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                  {r.badge}
                </span>
              </div>
              <div className="font-mono text-[11px] font-bold uppercase truncate">{r.name}</div>
            </button>
          );
        })}
      </div>

      {/* Main Chat Workspace Layout */}
      <div className="flex-1 flex gap-3 overflow-hidden">
        {/* Sessions Sidebar (Drawer on mobile, collapsible panel on desktop) */}
        {showSessionsDrawer && (
          <div className="w-64 bg-[#0A0A0A] border border-[#222222] flex flex-col shrink-0 animate-in slide-in-from-left duration-200">
            <div className="p-3 border-b border-[#222222] flex items-center justify-between">
              <span className="font-mono text-xs uppercase font-bold text-white tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#00FF41]" />
                CHAT_HISTORY
              </span>
              <button
                onClick={() => createNewSession()}
                className="p-1 bg-white text-black hover:bg-zinc-200"
                title="New Chat Session"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {sessions.map((s) => {
                const isActive = s.id === activeSessionId;
                return (
                  <div
                    key={s.id}
                    onClick={() => selectSession(s)}
                    className={`group p-2 border cursor-pointer flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[#151515] border-white text-white font-bold'
                        : 'bg-[#0E0E0E] border-[#222222] text-zinc-400 hover:text-white hover:border-[#333333]'
                    }`}
                  >
                    <div className="truncate text-xs font-mono pr-2">
                      <div className="truncate">{s.title || 'Untitled Chat'}</div>
                      <div className="text-[9px] text-zinc-500 uppercase mt-0.5">
                        {new Date(s.updatedAt || s.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={(e) => deleteSession(s.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-zinc-600 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="p-2 border-t border-[#222222] flex gap-1">
              <button
                onClick={() => exportChat('markdown')}
                className="flex-1 py-1.5 bg-[#151515] hover:bg-[#202020] border border-[#333333] text-white font-mono text-[10px] uppercase text-center"
              >
                MD EXPORT
              </button>
              <button
                onClick={() => exportChat('json')}
                className="flex-1 py-1.5 bg-[#151515] hover:bg-[#202020] border border-[#333333] text-white font-mono text-[10px] uppercase text-center"
              >
                JSON EXPORT
              </button>
            </div>
          </div>
        )}

        {/* Configuration & System Instruction Drawer */}
        {showConfigDrawer && (
          <div className="w-80 bg-[#0A0A0A] border border-[#222222] flex flex-col shrink-0 p-4 animate-in slide-in-from-right duration-200 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#222222] mb-3">
              <div className="font-mono text-xs uppercase font-bold text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#00FF41]" />
                SYSTEM_INSTRUCTION
              </div>
              <button
                onClick={() => setShowConfigDrawer(false)}
                className="text-zinc-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Persona Summary */}
            <div className="mb-4">
              <label className="font-mono text-[10px] text-zinc-400 uppercase block mb-1">
                ACTIVE_PERSONA_ROLE
              </label>
              <div className="p-2.5 bg-[#121212] border border-[#2a2a2a] text-xs text-zinc-300 font-mono leading-relaxed">
                <div className="font-bold text-white mb-1 uppercase text-[11px]">
                  {currentRole.name}
                </div>
                <div className="text-[11px] text-zinc-400">{currentRole.systemSummary}</div>
              </div>
            </div>

            {/* Model Details */}
            <div className="mb-4">
              <label className="font-mono text-[10px] text-zinc-400 uppercase block mb-1">
                ENGINE_SPECIFICATION
              </label>
              <div className="p-2.5 bg-[#121212] border border-[#2a2a2a] font-mono text-xs text-zinc-300">
                <div className="flex items-center justify-between text-white font-bold text-[11px]">
                  <span>{currentModelObj.name}</span>
                  <span className="text-[#00FF41] text-[9px]">{currentModelObj.tag}</span>
                </div>
                <div className="text-[10px] text-zinc-500 mt-1">{currentModelObj.description}</div>
              </div>
            </div>

            {/* Custom User Instructions */}
            <div className="mb-4">
              <label className="font-mono text-[10px] text-zinc-400 uppercase block mb-1">
                CUSTOM_USER_DIRECTIVES (OPTIONAL)
              </label>
              <textarea
                value={customSystemPrompt}
                onChange={(e) => setCustomSystemPrompt(e.target.value)}
                placeholder="e.g. Keep responses under 150 words. Focus strictly on B2B SaaS founders in Europe. Always provide 3 metric targets."
                className="w-full h-24 bg-[#111111] border border-[#333333] p-2 text-white font-mono text-xs focus:outline-none focus:border-[#00FF41] resize-none"
              />
            </div>

            {/* Brand Voice Injection Status */}
            <div className="mt-auto pt-3 border-t border-[#222222]">
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                <span>BRAND_VOICE_INJECTION</span>
                <span className={activeBrand ? 'text-[#00FF41]' : 'text-zinc-600'}>
                  {activeBrand ? 'ACTIVE' : 'NONE'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Central Chat Thread */}
        <div className="flex-1 flex flex-col bg-[#0A0A0A] border border-[#222222] overflow-hidden">
          {/* Scrollable Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, index) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div
                  key={msg.id || index}
                  className={`flex flex-col ${
                    isAssistant ? 'items-start' : 'items-end'
                  } group animate-in fade-in duration-200`}
                >
                  {/* Meta header above bubble */}
                  <div className="flex items-center gap-2 mb-1 px-1 text-[9px] font-mono uppercase text-zinc-500">
                    <span>{isAssistant ? currentRole.name : user?.name || 'USER'}</span>
                    <span>•</span>
                    <span>
                      {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {msg.modelUsed && (
                      <>
                        <span>•</span>
                        <span className="text-zinc-400">{msg.modelUsed}</span>
                      </>
                    )}
                  </div>

                  {/* Message Box */}
                  <div
                    className={`max-w-3xl border p-4 text-xs leading-relaxed transition-all ${
                      isAssistant
                        ? 'bg-[#111111] border-[#222222] text-[#F5F5F5] shadow-lg'
                        : 'bg-white border-white text-black font-medium'
                    }`}
                  >
                    {isAssistant ? (
                      <div className="prose prose-invert prose-xs max-w-none prose-headings:font-mono prose-headings:text-white prose-p:leading-relaxed prose-pre:bg-[#050505] prose-pre:border prose-pre:border-[#222222] prose-code:text-[#00FF41] prose-code:font-mono">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap font-sans text-xs">{msg.content}</div>
                    )}

                    {/* Actions and Structured Suggestions on Assistant messages */}
                    {isAssistant && (
                      <div className="mt-3 pt-3 border-t border-[#222222] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => copyToClipboard(msg.content, msg.id)}
                            className="px-2 py-1 bg-[#1A1A1A] hover:bg-[#252525] text-zinc-300 font-mono text-[9px] uppercase flex items-center gap-1 border border-[#333333] transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-2.5 h-2.5 text-[#00FF41]" />
                                <span>COPIED</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-2.5 h-2.5" />
                                <span>COPY</span>
                              </>
                            )}
                          </button>

                          {msg.tokensUsed && (
                            <span className="font-mono text-[9px] text-zinc-500">
                              [{msg.tokensUsed.total} TOKENS]
                            </span>
                          )}
                        </div>

                        <span className="font-mono text-[9px] text-zinc-600">
                          ID: {msg.id.slice(0, 10)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 1-Click Interactive Suggestions */}
                  {isAssistant &&
                    msg.structuredSuggestions &&
                    msg.structuredSuggestions.length > 0 &&
                    index === messages.length - 1 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-3xl">
                        {msg.structuredSuggestions.map((sug, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => handleSend(sug)}
                            className="px-2.5 py-1 bg-[#141414] hover:bg-[#202020] border border-[#2a2a2a] hover:border-white text-zinc-300 hover:text-white font-mono text-[10px] text-left transition-colors flex items-center gap-1.5"
                          >
                            <ArrowRight className="w-2.5 h-2.5 text-[#00FF41] shrink-0" />
                            <span>{sug}</span>
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex flex-col items-start gap-1 animate-pulse">
                <div className="text-[9px] font-mono uppercase text-zinc-500 px-1">
                  {currentRole.name} • COMPUTING
                </div>
                <div className="p-3.5 bg-[#111111] border border-[#222222] flex items-center gap-3 text-xs font-mono text-zinc-300">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00FF41]" />
                  <span>Synthesizing multi-turn response using {selectedModel}...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Starters (shown when chat has 1 message) */}
          {messages.length <= 2 && (
            <div className="p-3 border-t border-[#222222] bg-[#0E0E0E]">
              <div className="font-mono text-[10px] uppercase text-zinc-500 mb-2 flex items-center gap-1.5">
                <Lightbulb className="w-3 h-3 text-[#00FF41]" />
                <span>RECOMMENDED_STARTER_QUERIES</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {activeStarters.map((starter, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(starter.replace(/^[^\s]+\s/, ''))}
                    className="p-2 text-left bg-[#141414] hover:bg-[#1C1C1C] border border-[#252525] hover:border-[#444444] text-zinc-300 hover:text-white font-mono text-[11px] truncate transition-colors"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-[#222222] bg-[#0A0A0A] flex items-end gap-2"
          >
            <div className="flex-1 bg-[#111111] border border-[#333333] focus-within:border-white transition-colors">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={`Ask ${currentRole.name} anything (e.g. campaign outlines, hooks, landing page review)... [Enter to send]`}
                rows={2}
                className="w-full bg-transparent p-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none resize-none font-mono"
              />
              <div className="px-2.5 pb-1.5 flex items-center justify-between text-[9px] font-mono text-zinc-500">
                <span>ENGINE: {selectedModel}</span>
                <span>SHIFT + ENTER FOR NEWLINE</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="h-14 px-4 bg-white hover:bg-zinc-200 text-black font-mono font-bold text-xs uppercase flex items-center justify-center gap-1.5 transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">TRANSMIT</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};


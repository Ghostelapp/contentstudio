import React from 'react';
import { useApp, NavigationTab } from '../context/AppContext';
import {
  LayoutDashboard,
  Sparkles,
  Image as ImageIcon,
  RefreshCw,
  Calendar,
  Layers,
  MessageSquareText,
  FolderKanban,
  History,
  ShieldCheck,
  Settings,
  ExternalLink,
  Zap,
  ChevronRight,
  TrendingUp,
  LifeBuoy,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    user,
    usage,
    openPaywall,
    t,
  } = useApp();

  const navItems: { id: NavigationTab; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'dashboard', label: t.nav.home, icon: LayoutDashboard },
    { id: 'create', label: t.nav.create, icon: Sparkles, badge: 'AI' },
    { id: 'graphics', label: t.nav.graphics, icon: ImageIcon, badge: 'NEW' },
    { id: 'rewrite', label: t.nav.rewrite, icon: RefreshCw },
    { id: 'planner', label: t.nav.planner, icon: Calendar, badge: 'PRO' },
    { id: 'brandVoice', label: t.nav.brandVoice, icon: Layers },
    { id: 'chat', label: t.nav.chat, icon: MessageSquareText, badge: 'GPT' },
    { id: 'projects', label: t.nav.projects, icon: FolderKanban },
    { id: 'history', label: t.nav.history, icon: History },
  ];

  const secondaryItems: { id: NavigationTab; label: string; icon: React.ElementType; isExternal?: boolean }[] = [
    { id: 'support', label: 'Support Chat', icon: LifeBuoy },
    { id: 'admin', label: t.nav.admin, icon: ShieldCheck },
    { id: 'settings', label: t.nav.settings, icon: Settings },
    { id: 'landing', label: t.nav.landing, icon: ExternalLink },
  ];

  return (
    <aside className="w-64 shrink-0 h-[calc(100vh-4rem)] sticky top-16 flex flex-col justify-between bg-white dark:bg-[#0A0A0A] border-r border-zinc-200 dark:border-[#222222] p-4 select-none overflow-y-auto transition-colors">
      <div className="space-y-6">
        {/* Main Navigation */}
        <div className="space-y-1">
          <div className="px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-[#666666]">
            {t.nav.workspaceSection}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-tight transition-all ${
                  isActive
                    ? 'bg-black dark:bg-[#F5F5F5] text-white dark:text-[#0A0A0A] shadow-sm'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#161616]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white dark:text-[#0A0A0A]' : 'text-zinc-500 dark:text-zinc-400'}`} />
                  <span className="font-display">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded tracking-widest ${
                      isActive
                        ? 'bg-zinc-800 text-zinc-200 dark:bg-zinc-200 dark:text-zinc-900'
                        : item.badge === 'PRO'
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                        : 'bg-zinc-100 dark:bg-[#1A1A1A] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-[#333333]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* System & Tools */}
        <div className="space-y-1">
          <div className="px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-[#666666]">
            {t.nav.systemSection}
          </div>
          {secondaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-tight transition-all ${
                  isActive
                    ? 'bg-black dark:bg-[#F5F5F5] text-white dark:text-[#0A0A0A]'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-[#161616]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span className="font-display">{item.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Usage & Upgrade Card */}
      <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-[#222222]">
        <div className="p-3.5 bg-zinc-50 dark:bg-[#121212] rounded-xl border border-zinc-200 dark:border-[#222222]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-tight text-zinc-900 dark:text-[#F5F5F5]">
              <div className="w-2 h-2 rounded-full bg-[#00FF41]"></div>
              <span>{user?.plan === 'free' ? t.dashboard.starterPlan : t.dashboard.proPlan}</span>
            </div>
            <span className="text-[10px] font-mono font-bold text-zinc-600 dark:text-zinc-400">
              {usage ? `${usage.usedThisMonth}/${usage.maxAllowed}` : '0/15'}
            </span>
          </div>

          <div className="w-full bg-zinc-200 dark:bg-[#222222] h-1.5 rounded-full overflow-hidden mt-2.5">
            <div
              className="bg-black dark:bg-white h-full rounded-full transition-all duration-500"
              style={{
                width: `${usage ? Math.min(100, (usage.usedThisMonth / usage.maxAllowed) * 100) : 0}%`,
              }}
            />
          </div>

          <p className="text-[10px] font-mono text-zinc-500 dark:text-zinc-500 uppercase tracking-wider mt-2">
            {usage?.remaining || 0} {t.dashboard.generationsLeft}
          </p>

          {user?.plan === 'free' && (
            <button
              onClick={openPaywall}
              className="w-full mt-3 py-2 px-3 bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black rounded-lg text-[11px] font-black uppercase tracking-wider shadow-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <span>{t.nav.upgrade}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

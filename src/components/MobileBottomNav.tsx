import React from 'react';
import { useApp, NavigationTab } from '../context/AppContext';
import { LayoutDashboard, Sparkles, Image as ImageIcon, Calendar, History, UserCircle2 } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab, t } = useApp();

  const tabs: { id: NavigationTab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: t.nav.home, icon: LayoutDashboard },
    { id: 'create', label: t.nav.create, icon: Sparkles },
    { id: 'graphics', label: 'Grafiki', icon: ImageIcon },
    { id: 'planner', label: t.nav.planner, icon: Calendar },
    { id: 'settings', label: t.nav.settings, icon: UserCircle2 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 border-t border-[#222222] backdrop-blur-xl px-2 py-2 flex items-center justify-around md:hidden">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const isCreate = tab.id === 'create';

        if (isCreate) {
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab('create')}
              className="flex flex-col items-center -mt-5"
            >
              <div className="w-12 h-12 rounded-xl bg-white text-black flex items-center justify-center shadow-2xl border border-white active:scale-95 transition-transform font-bold">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-[9px] font-mono font-bold uppercase text-white mt-1">
                {tab.label}
              </span>
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center py-1 px-3 rounded-lg transition-colors ${
              isActive
                ? 'text-white font-bold'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[9px] font-mono font-bold uppercase mt-0.5 tracking-wider">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

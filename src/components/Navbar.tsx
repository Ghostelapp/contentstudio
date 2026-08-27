import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FlagIcon } from './FlagIcon';
import {
  Sparkles,
  Search,
  Bell,
  Smartphone,
  Monitor,
  Globe,
  ChevronDown,
  LogOut,
  Settings,
  ShieldAlert,
  Zap,
  Plus,
  Check,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    user,
    brands,
    activeBrandId,
    setActiveBrandId,
    usage,
    unreadNotifications,
    notifications,
    markNotificationsRead,
    openPaywall,
    openAuthModal,
    language,
    setLanguage,
    deviceMode,
    setDeviceMode,
    setSearchOpen,
    setActiveTab,
    setSelectedTemplateSlug,
    logout,
    t,
  } = useApp();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isBrandMenuOpen, setIsBrandMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  const activeBrand = brands.find((b) => b.id === activeBrandId);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-8 bg-white/95 dark:bg-[#0A0A0A]/95 border-b border-zinc-200 dark:border-[#222222] backdrop-blur-md transition-colors">
      {/* Left side: Brand / App Logo & Active Brand Selector */}
      <div className="flex items-center gap-5">
        <button
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-8 h-8 rounded-lg bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-black text-xs tracking-tighter transition-transform group-hover:scale-105">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <span className="font-black text-zinc-900 dark:text-[#F5F5F5] tracking-tighter text-sm uppercase font-display">
                STUDIO.AI
              </span>
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-[#1A1A1A] text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-[#333333]">
                PRO
              </span>
            </div>
          </div>
        </button>

        {/* Brand Voice Switcher */}
        <div className="relative">
          <button
            onClick={() => setIsBrandMenuOpen(!isBrandMenuOpen)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-zinc-100 dark:bg-[#141414] hover:bg-zinc-200 dark:hover:bg-[#1C1C1C] text-zinc-900 dark:text-[#F5F5F5] rounded-md transition-colors border border-zinc-300 dark:border-[#2A2A2A] tracking-tight"
          >
            <span className="w-2 h-2 rounded-full bg-[#00FF41] shadow-[0_0_8px_rgba(0,255,65,0.6)]"></span>
            <span className="truncate max-w-[120px] sm:max-w-[160px] font-mono text-[11px] uppercase tracking-wider">
              {activeBrand ? activeBrand.name : t.nav.defaultVoice}
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </button>

          {isBrandMenuOpen && (
            <div className="absolute left-0 mt-2 w-64 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-2 z-50 animate-in fade-in-50 zoom-in-95">
              <div className="px-2 py-1.5 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                {t.brandVoice.title}
              </div>
              <button
                onClick={() => {
                  setActiveBrandId(null);
                  setIsBrandMenuOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                  !activeBrandId
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <span>{t.nav.standardVoice}</span>
              </button>
              {brands.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setActiveBrandId(b.id);
                    setIsBrandMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                    activeBrandId === b.id
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="truncate">{b.name}</span>
                  <span className="text-[10px] text-zinc-400 font-normal">{b.industry}</span>
                </button>
              ))}
              <div className="border-t border-zinc-100 dark:border-zinc-800 mt-1 pt-1">
                <button
                  onClick={() => {
                    setIsBrandMenuOpen(false);
                    setActiveTab('brandVoice');
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-center gap-1.5 font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.brandVoice.createNew}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center: Global Search Trigger */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
        <button
          onClick={() => setSearchOpen(true)}
          className="w-full flex items-center justify-between px-3.5 py-2 text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-[#141414] hover:bg-zinc-200/70 dark:hover:bg-[#1C1C1C] rounded-lg border border-zinc-300 dark:border-[#222222] transition-colors"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-zinc-500" />
            <span className="font-mono text-[11px] tracking-tight">{t.search.placeholder}</span>
          </div>
          <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] font-mono font-bold bg-white dark:bg-[#1F1F1F] text-zinc-600 dark:text-zinc-300 rounded border border-zinc-300 dark:border-[#333333] shadow-xs">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right side: Device Switcher, Notifications, Language, Profile */}
      <div className="flex items-center gap-2.5">
        {/* Device View Mode Switcher */}
        <div className="hidden sm:flex items-center bg-zinc-100 dark:bg-[#141414] p-0.5 rounded-lg border border-zinc-300 dark:border-[#222222]">
          <button
            onClick={() => setDeviceMode('web')}
            className={`px-2 py-1 rounded text-xs font-mono font-bold uppercase transition-all ${
              deviceMode === 'web'
                ? 'bg-black dark:bg-[#F5F5F5] text-white dark:text-black shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
            title="Web Layout"
          >
            <span className="text-[10px]">WEB</span>
          </button>
          <button
            onClick={() => setDeviceMode('ios')}
            className={`px-2 py-1 rounded text-xs font-mono font-bold uppercase transition-all ${
              deviceMode === 'ios'
                ? 'bg-black dark:bg-[#F5F5F5] text-white dark:text-black shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
            title="iOS Mobile Simulator"
          >
            <span className="text-[10px]">IOS</span>
          </button>
          <button
            onClick={() => setDeviceMode('android')}
            className={`px-2 py-1 rounded text-xs font-mono font-bold uppercase transition-all ${
              deviceMode === 'android'
                ? 'bg-black dark:bg-[#F5F5F5] text-white dark:text-black shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
            title="Android Mobile Simulator"
          >
            <span className="text-[10px]">AND</span>
          </button>
        </div>

        {/* Plan & Usage badge */}
        {usage && (
          <button
            onClick={openPaywall}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold rounded-lg border transition-all ${
              user?.plan === 'free'
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100'
                : 'bg-zinc-100 dark:bg-[#141414] text-zinc-900 dark:text-[#F5F5F5] border-zinc-300 dark:border-[#2A2A2A]'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className="text-[11px]">
              {usage.remaining}/{usage.maxAllowed}
            </span>
            {user?.plan === 'free' && (
              <span className="text-[9px] bg-black dark:bg-white text-white dark:text-black px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                UPGRADE
              </span>
            )}
          </button>
        )}

        {/* Language switch with Visual Flags */}
        <div className="relative">
          <button
            onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-[#141414] hover:bg-zinc-200 dark:hover:bg-[#1C1C1C] rounded-lg transition-colors border border-zinc-300 dark:border-[#2A2A2A]"
            title="Switch Language"
          >
            <FlagIcon country={language === 'pl' ? 'pl' : language === 'de' ? 'de' : 'gb'} size="sm" />
            <span className="uppercase font-mono text-[11px] font-bold">
              {language === 'pl' ? 'PL' : language === 'de' ? 'DE' : 'EN'}
            </span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {isLangMenuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#111111] rounded-xl shadow-xl border border-zinc-200 dark:border-[#222222] p-1.5 z-50 animate-in fade-in-50 zoom-in-95">
              <div className="px-2 py-1 text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                SELECT_LANGUAGE
              </div>
              <button
                onClick={() => {
                  setLanguage('pl');
                  setIsLangMenuOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono flex items-center justify-between transition-colors ${
                  language === 'pl'
                    ? 'bg-zinc-100 dark:bg-[#1F1F1F] text-black dark:text-[#00FF41] font-bold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#181818]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FlagIcon country="pl" size="sm" />
                  <span>Polski (PL)</span>
                </div>
                {language === 'pl' && <Check className="w-3.5 h-3.5 text-[#00FF41]" />}
              </button>
              <button
                onClick={() => {
                  setLanguage('de');
                  setIsLangMenuOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono flex items-center justify-between transition-colors ${
                  language === 'de'
                    ? 'bg-zinc-100 dark:bg-[#1F1F1F] text-black dark:text-[#00FF41] font-bold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#181818]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FlagIcon country="de" size="sm" />
                  <span>Deutsch (DE)</span>
                </div>
                {language === 'de' && <Check className="w-3.5 h-3.5 text-[#00FF41]" />}
              </button>
              <button
                onClick={() => {
                  setLanguage('en');
                  setIsLangMenuOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono flex items-center justify-between transition-colors ${
                  language === 'en'
                    ? 'bg-zinc-100 dark:bg-[#1F1F1F] text-black dark:text-[#00FF41] font-bold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#181818]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FlagIcon country="gb" size="sm" />
                  <span>English (EN)</span>
                </div>
                {language === 'en' && <Check className="w-3.5 h-3.5 text-[#00FF41]" />}
              </button>
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              if (!isNotifOpen && unreadNotifications > 0) {
                markNotificationsRead();
              }
            }}
            className="relative p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-3 z-50 animate-in fade-in-50 zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">Notifications</span>
                <span className="text-[10px] text-zinc-400">{notifications.length} updates</span>
              </div>
              <div className="max-h-64 overflow-y-auto mt-2 space-y-2">
                {notifications.length === 0 ? (
                  <p className="text-xs text-zinc-400 py-3 text-center">No notifications yet</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-lg text-xs transition-colors ${
                        !n.read ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100' : 'bg-zinc-50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      <div className="font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                        {n.title}
                      </div>
                      <p className="text-zinc-600 dark:text-zinc-300 mt-0.5 leading-snug">{n.message}</p>
                      <span className="text-[10px] text-zinc-400 mt-1 block">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700"
          >
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
              alt={user?.name || 'User'}
              className="w-7 h-7 rounded-full object-cover ring-1 ring-zinc-300 dark:ring-zinc-700"
            />
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-2 z-50 animate-in fade-in-50 zoom-in-95">
              <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800">
                <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-[11px] text-zinc-400 truncate">{user?.email}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                  Plan: {user?.plan.toUpperCase()}
                </div>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    setActiveTab('settings');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2"
                >
                  <Settings className="w-3.5 h-3.5 text-zinc-400" />
                  {t.nav.settings}
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    openPaywall();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 flex items-center gap-2"
                >
                  <Zap className="w-3.5 h-3.5" />
                  {t.nav.upgrade}
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    setActiveTab('admin');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center gap-2"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  {t.nav.admin}
                </button>
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-1 space-y-0.5">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-2 font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Zaloguj / Rejestracja
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Wyloguj się
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Settings,
  User,
  Globe,
  Moon,
  Sun,
  Zap,
  Gift,
  Download,
  Trash2,
  Copy,
  Check,
} from 'lucide-react';
import { FlagIcon } from '../components/FlagIcon';

export const SettingsView: React.FC = () => {
  const {
    user,
    token,
    language,
    setLanguage,
    theme,
    toggleTheme,
    openPaywall,
    generations,
    brands,
    logout,
    showToast,
    t,
  } = useApp();

  const [copiedReferral, setCopiedReferral] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const referralLink = `https://aicontentstudio.app/join?ref=${user?.referralCode || 'CREATOR2025'}`;

  const copyReferral = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedReferral(true);
    showToast(t.settings.copiedLink, 'success');
    setTimeout(() => setCopiedReferral(false), 2000);
  };

  const handleExportFullArchive = () => {
    const fullArchive = {
      exportedAt: new Date().toISOString(),
      user: { id: user?.id, email: user?.email, name: user?.name, plan: user?.plan },
      brands,
      generations,
    };
    const blob = new Blob([JSON.stringify(fullArchive, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-studio-backup-${Date.now()}.json`;
    a.click();
    showToast(t.common.success, 'success');
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm(t.settings.deleteWarning)) {
      return;
    }
    setIsDeleting(true);
    try {
      await fetch('/api/v1/auth/me', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast(t.common.success, 'info');
      logout();
    } catch {
      showToast(t.common.error, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-300 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
          <Settings className="w-7 h-7 text-blue-600" />
          <span>{t.settings.title}</span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {t.settings.subtitle}
        </p>
      </div>

      {/* Profile & Account Details */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
          <User className="w-4 h-4 text-blue-600" />
          <span>{t.settings.profile}</span>
        </h2>

        <div className="flex items-center gap-4 pt-1">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
            alt=""
            className="w-14 h-14 rounded-full object-cover ring-2 ring-blue-500/20"
          />
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">{user?.name}</h3>
            <p className="text-xs text-zinc-400">{user?.email}</p>
            <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              {user?.plan}
            </div>
          </div>
        </div>
      </div>

      {/* Preferences (Language & Theme) */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
          {t.settings.preferences}
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          {/* Language Switcher */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-blue-500" />
                <span>{t.settings.displayLanguage}</span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => setLanguage('pl')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  language === 'pl'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-600'
                }`}
              >
                <FlagIcon country="pl" size="xs" />
                <span>Polski</span>
              </button>
              <button
                onClick={() => setLanguage('de')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  language === 'de'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-600'
                }`}
              >
                <FlagIcon country="de" size="xs" />
                <span>Deutsch</span>
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  language === 'en'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-600'
                }`}
              >
                <FlagIcon country="gb" size="xs" />
                <span>English</span>
              </button>
            </div>
          </div>

          {/* Theme Switcher */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                {theme === 'dark' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                <span>{t.settings.appearance}</span>
              </span>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={toggleTheme}
                className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-white dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-600 transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <span>{theme === 'light' ? t.settings.darkMode : t.settings.lightMode}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription & Billing */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>{t.settings.subscription}</span>
          </h2>
          <span className="text-xs font-bold text-blue-600 uppercase">
            {t.settings.currentPlan}: {user?.plan}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-zinc-800 dark:to-blue-950/30 border border-blue-100 dark:border-zinc-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
              {user?.plan === 'free' ? t.pricing.freeTitle : t.pricing.proMonthly}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {user?.plan === 'free'
                ? t.pricing.features.generationsFree + ' • ' + t.pricing.features.brandVoicesFree
                : t.pricing.features.generationsProYearly + ' • ' + t.pricing.features.brandVoicesPro}
            </p>
          </div>

          <button
            onClick={openPaywall}
            className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs shrink-0"
          >
            {user?.plan === 'free' ? t.settings.upgradeBtn : t.pricing.restorePurchases}
          </button>
        </div>
      </div>

      {/* Referral Program */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              {t.settings.referralTitle}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.settings.referralDesc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <input
            type="text"
            readOnly
            value={referralLink}
            className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white font-mono"
          />
          <button
            onClick={copyReferral}
            className="py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 shrink-0"
          >
            {copiedReferral ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedReferral ? t.common.copied : t.settings.copyLink}</span>
          </button>
        </div>
      </div>

      {/* Data Export & GDPR */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
          {t.settings.dataExport}
        </h2>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
          <div>
            <div className="text-xs font-bold text-zinc-900 dark:text-white">{t.settings.exportJson}</div>
            <p className="text-xs text-zinc-400">JSON Archive (generations, brands, projects)</p>
          </div>
          <button
            onClick={handleExportFullArchive}
            className="py-2 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-800 dark:text-zinc-200 font-bold text-xs border border-zinc-200 dark:border-zinc-700 flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.settings.exportJson}</span>
          </button>
        </div>

        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-rose-600">{t.settings.deleteAccount}</div>
            <p className="text-xs text-zinc-400">{t.settings.deleteWarning}</p>
          </div>
          <button
            onClick={handleDeleteAccount}
            disabled={isDeleting}
            className="py-2 px-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 border border-rose-200 dark:border-rose-900 font-bold text-xs flex items-center gap-1.5 transition-colors shrink-0 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.settings.deleteAccount}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

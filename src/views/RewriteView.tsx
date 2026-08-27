import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FlagIcon } from '../components/FlagIcon';
import {
  RefreshCw,
  Copy,
  Check,
  Sparkles,
  Layers,
  Scissors,
  Maximize2,
  FileCheck,
  Zap,
  Globe2,
  MessageSquare,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const RewriteView: React.FC = () => {
  const { token, activeBrandId, showToast, language, t } = useApp();

  const [inputText, setInputText] = useState('');
  const [selectedMode, setSelectedMode] = useState<keyof typeof t.rewrite.modes>('hook');
  const [targetLanguage, setTargetLanguage] = useState(
    language === 'pl' ? 'Polish' : language === 'de' ? 'German' : 'English'
  );
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewrittenResult, setRewrittenResult] = useState('');
  const [copied, setCopied] = useState(false);

  const modeIcons: Record<string, React.ElementType> = {
    hook: Flame,
    shorten: Scissors,
    expand: Maximize2,
    professional: FileCheck,
    casual: MessageSquare,
    sales: Zap,
    story: Sparkles,
    bullet_points: Layers,
    translate: Globe2,
    fix_grammar: Check,
  };

  const modeKeys = Object.keys(t.rewrite.modes) as (keyof typeof t.rewrite.modes)[];

  const handleRewrite = async () => {
    if (!inputText.trim()) {
      showToast(t.rewrite.inputPlaceholder, 'error');
      return;
    }

    setIsRewriting(true);
    try {
      const res = await fetch('/api/v1/rewrite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          text: inputText,
          mode: selectedMode,
          targetLanguage,
          brandVoiceId: activeBrandId || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || 'Rewrite failed', 'error');
        return;
      }

      const data = await res.json();
      setRewrittenResult(data.rewrittenText);
      showToast(t.common.success, 'success');
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsRewriting(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(rewrittenResult);
    setCopied(true);
    showToast(t.rewrite.copied, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
          <RefreshCw className="w-7 h-7 text-blue-600" />
          <span>{t.rewrite.title}</span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {t.rewrite.subtitle}
        </p>
      </div>

      {/* Modes Grid */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
          {t.rewrite.modeLabel}
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {modeKeys.map((key) => {
            const mode = t.rewrite.modes[key];
            const Icon = modeIcons[key] || Sparkles;
            const isSelected = selectedMode === key;
            return (
              <button
                key={key}
                onClick={() => setSelectedMode(key)}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20 shadow-xs'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-blue-600' : 'text-zinc-500'}`} />
                  <span className="text-xs font-bold">{mode.label}</span>
                </div>
                <p className="text-[10px] text-zinc-400 leading-tight line-clamp-1">{mode.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Editor Workspace */}
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Original Draft Box */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <span className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              {t.rewrite.inputLabel}
            </span>
            <span className="text-[11px] text-zinc-400">
              {inputText.split(/\s+/).filter(Boolean).length} words • {inputText.length} chars
            </span>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={10}
            placeholder={t.rewrite.inputPlaceholder}
            className="w-full p-3.5 text-xs rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/70 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed placeholder-zinc-400"
          />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="w-full sm:w-auto flex items-center gap-2">
              <label className="text-[11px] font-bold text-zinc-500 flex items-center gap-1.5">
                <FlagIcon
                  country={
                    targetLanguage === 'Polish'
                      ? 'pl'
                      : targetLanguage === 'German'
                      ? 'de'
                      : targetLanguage === 'Spanish'
                      ? 'es'
                      : targetLanguage === 'French'
                      ? 'fr'
                      : 'gb'
                  }
                  size="xs"
                />
                <span>{t.rewrite.targetLangLabel}:</span>
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none font-medium"
              >
                <option value="Polish">🇵🇱 Polski</option>
                <option value="German">🇩🇪 Deutsch</option>
                <option value="English">🇬🇧 English</option>
                <option value="Spanish">🇪🇸 Español</option>
                <option value="French">🇫🇷 Français</option>
              </select>
            </div>

            <button
              onClick={handleRewrite}
              disabled={isRewriting || !inputText.trim()}
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isRewriting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>{t.rewrite.rewriting}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.rewrite.rewriteBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI Enhanced Output Box */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                {t.rewrite.resultsTitle}
              </span>
              {rewrittenResult && (
                <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full uppercase">
                  {t.rewrite.modes[selectedMode]?.label || selectedMode}
                </span>
              )}
            </div>

            {rewrittenResult && (
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t.common.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t.common.copy}</span>
                  </>
                )}
              </button>
            )}
          </div>

          {!rewrittenResult ? (
            <div className="py-16 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col items-center justify-center p-6 text-zinc-400 space-y-2">
              <Sparkles className="w-8 h-8 opacity-40 text-blue-500 animate-pulse" />
              <p className="text-xs font-medium max-w-xs">{t.rewrite.subtitle}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/60 text-xs text-zinc-900 dark:text-zinc-100 whitespace-pre-wrap leading-relaxed">
                {rewrittenResult}
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-400 px-1">
                <span>
                  {t.rewrite.originalWordCount}: {inputText.split(/\s+/).filter(Boolean).length} w
                </span>
                <span>
                  {t.rewrite.newWordCount}: {rewrittenResult.split(/\s+/).filter(Boolean).length} w
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

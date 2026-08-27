import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { FlagIcon } from '../components/FlagIcon';
import { PlatformGraphic, ScoreMeter } from '../components/VisualGraphics';
import {
  Sparkles,
  Copy,
  Check,
  Star,
  FolderPlus,
  RefreshCw,
  Sliders,
  ChevronDown,
  Layers,
  Zap,
  Share2,
  Bookmark,
  Eye,
  Scissors,
  Maximize2,
  Globe2,
  FileCheck,
  Lightbulb,
  Gauge,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GenerationOutput, GenerationRecord } from '../types';

export const GeneratorView: React.FC = () => {
  const {
    user,
    token,
    brands,
    activeBrandId,
    setActiveBrandId,
    projects,
    templates,
    selectedTemplateSlug,
    setSelectedTemplateSlug,
    openPaywall,
    toggleFavorite,
    refreshUserData,
    showToast,
    setActiveTab,
    language,
    t,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [tone, setTone] = useState('Conversational & Engaging');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [outputLanguage, setOutputLanguage] = useState(
    language === 'pl' ? 'Polish' : language === 'de' ? 'German' : 'English'
  );
  const [targetAudience, setTargetAudience] = useState('');
  const [goal, setGoal] = useState('Engagement & Shares');
  const [emojis, setEmojis] = useState<'none' | 'light' | 'heavy'>('light');
  const [includeCta, setIncludeCta] = useState(true);
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [customFields, setCustomFields] = useState<Record<string, string>>({});

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [currentGeneration, setCurrentGeneration] = useState<GenerationRecord | null>(null);
  const [activeVariantIndex, setActiveVariantIndex] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const selectedTemplate = templates.find((t) => t.slug === selectedTemplateSlug) || templates[0];

  useEffect(() => {
    if (selectedTemplate) {
      setPlatform(selectedTemplate.platform);
    }
  }, [selectedTemplateSlug]);

  useEffect(() => {
    setOutputLanguage(language === 'pl' ? 'Polish' : language === 'de' ? 'German' : 'English');
  }, [language]);

  const categories = [
    { id: 'all', label: t.generator.categories.all },
    { id: 'social', label: t.generator.categories.social },
    { id: 'video', label: t.generator.categories.video },
    { id: 'marketing', label: t.generator.categories.marketing },
    { id: 'ecommerce', label: t.generator.categories.ecommerce },
    { id: 'blog', label: t.generator.categories.blog },
  ];

  const filteredTemplates = templates.filter((tmpl) =>
    categoryFilter === 'all' ? true : tmpl.category === categoryFilter
  );

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(t.generator.copied, 'success');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      showToast('Please enter a topic or content idea', 'error');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/v1/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          templateSlug: selectedTemplateSlug,
          topic,
          platform,
          tone,
          length,
          language: outputLanguage,
          targetAudience,
          goal,
          emojis,
          includeCta,
          includeHashtags,
          brandVoiceId: activeBrandId || undefined,
          customFields,
          projectId: selectedProjectId || undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        if (res.status === 403 && errData.requiresUpgrade) {
          openPaywall();
        }
        showToast(errData.error || 'Generation failed', 'error');
        return;
      }

      const data = await res.json();
      setCurrentGeneration(data.generation);
      setActiveVariantIndex(0);
      showToast('✨ Content generated successfully!', 'success');
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      refreshUserData();
    } catch (err: any) {
      showToast(err.message || 'Error occurred during generation', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickRefine = async (mode: string) => {
    if (!currentGeneration) return;
    const currentText = currentGeneration.output.content;

    setIsRefining(true);
    try {
      const res = await fetch('/api/v1/rewrite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          text: currentText,
          mode,
          targetLanguage: outputLanguage,
          brandVoiceId: activeBrandId || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || 'Refinement failed', 'error');
        return;
      }

      const data = await res.json();
      setCurrentGeneration((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          output: {
            ...prev.output,
            content: data.rewrittenText,
          },
        };
      });
      showToast(`Refined with "${mode}"!`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsRefining(false);
    }
  };

  const variant =
    activeVariantIndex > 0 ? currentGeneration?.variants?.[activeVariantIndex - 1] : undefined;
  const displayedOutput: GenerationOutput | undefined = variant && currentGeneration
    ? {
        ...currentGeneration.output,
        hook: variant.hook,
        content: variant.content,
        cta: variant.cta,
        callToAction: variant.cta,
      }
    : currentGeneration?.output;

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-300">
      {/* Header & Template Selector bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-blue-600" />
              <span>{t.generator.title}</span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Select a specialized tool or create high-converting omnichannel marketing copy in seconds.
            </p>
          </div>

          {/* Active Brand Voice Selector Banner */}
          <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800/80 p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700/60">
            <Layers className="w-4 h-4 text-blue-600 ml-1.5 shrink-0" />
            <select
              value={activeBrandId || ''}
              onChange={(e) => setActiveBrandId(e.target.value || null)}
              className="text-xs bg-transparent border-none text-zinc-800 dark:text-zinc-200 font-semibold focus:outline-none pr-3 py-1 cursor-pointer"
            >
              <option value="" className="bg-white dark:bg-zinc-900">
                Brand: Standard (No Brand)
              </option>
              {brands.map((b) => (
                <option key={b.id} value={b.id} className="bg-white dark:bg-zinc-900">
                  Brand: {b.name} ({b.industry})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Categories Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                categoryFilter === cat.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Template Pills Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {filteredTemplates.map((tmpl) => {
            const isSelected = selectedTemplateSlug === tmpl.slug;
            return (
              <button
                key={tmpl.id}
                onClick={() => setSelectedTemplateSlug(tmpl.slug)}
                className={`p-3 rounded-2xl border text-left transition-all flex items-start justify-between gap-2 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20 shadow-xs'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-800 dark:text-zinc-200'
                }`}
              >
                <div>
                  <div className="text-xs font-bold leading-snug flex items-center gap-1.5">
                    <span>{tmpl.name}</span>
                    {tmpl.isPro && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold">
                        PRO
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-1">
                    {tmpl.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Form & Results Workspace */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Generator Configuration Form (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <span className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              Content Parameters
            </span>
            <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-lg">
              {selectedTemplate?.name}
            </span>
          </div>

          {/* Topic & Core Idea Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200">
              {t.generator.topicLabel} <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={4}
              placeholder={
                selectedTemplate?.customFields?.[0]?.placeholder ||
                t.generator.topicPlaceholder
              }
              className="w-full p-3 text-xs rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed placeholder-zinc-400"
            />
          </div>

          {/* Platform & Tone of Voice */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <PlatformGraphic platform={platform.toLowerCase()} size="xs" />
                <span>{t.generator.platform}</span>
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="Instagram">📸 Instagram</option>
                <option value="TikTok">🎵 TikTok / Reels</option>
                <option value="Facebook">👥 Facebook</option>
                <option value="LinkedIn">💼 LinkedIn</option>
                <option value="Twitter">✖️ X (Twitter)</option>
                <option value="YouTube">▶️ YouTube</option>
                <option value="Blog">✍️ Blog / Website</option>
                <option value="Email">✉️ Email Newsletter</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                {t.generator.tone}
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Conversational & Engaging">💬 Conversational & Engaging</option>
                <option value="Professional & Authoritative">👔 Professional & Authoritative</option>
                <option value="Bold & High-Energy">⚡ Bold & High-Energy</option>
                <option value="Direct-Response Sales">🎯 Direct-Response Sales</option>
                <option value="Humorous & Punchy">🔥 Humorous & Punchy</option>
                <option value="Empathetic & Warm">❤️ Empathetic & Warm</option>
                <option value="Luxury & Sophisticated">✨ Luxury & Sophisticated</option>
              </select>
            </div>
          </div>

          {/* Length & Language */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                {t.generator.length}
              </label>
              <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
                {(['short', 'medium', 'long'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLength(l)}
                    className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-lg transition-all ${
                      length === l
                        ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <FlagIcon
                  country={
                    outputLanguage === 'Polish'
                      ? 'pl'
                      : outputLanguage === 'Spanish'
                      ? 'es'
                      : outputLanguage === 'German'
                      ? 'de'
                      : outputLanguage === 'French'
                      ? 'fr'
                      : outputLanguage === 'Italian'
                      ? 'it'
                      : 'us'
                  }
                  size="xs"
                />
                <span>{t.generator.language}</span>
              </label>
              <select
                value={outputLanguage}
                onChange={(e) => setOutputLanguage(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="English">🇺🇸 English (US / Global)</option>
                <option value="Polish">🇵🇱 Polski (Polish)</option>
                <option value="Spanish">🇪🇸 Español (Spanish)</option>
                <option value="German">🇩🇪 Deutsch (German)</option>
                <option value="French">🇫🇷 Français (French)</option>
                <option value="Italian">🇮🇹 Italiano (Italian)</option>
              </select>
            </div>
          </div>

          {/* Target Audience & Goal */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                {t.generator.targetAudience}
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g. Founders, Shoppers"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                {t.generator.goal}
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Engagement & Shares">Engagement & Shares</option>
                <option value="Clicks & Traffic">Clicks & Traffic</option>
                <option value="Sales & Leads">Sales & Conversions</option>
                <option value="Brand Awareness">Brand Awareness</option>
              </select>
            </div>
          </div>

          {/* Toggles: Emojis, CTA, Hashtags */}
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-700/50 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Emoji Density</span>
              <div className="flex gap-1">
                {(['none', 'light', 'heavy'] as const).map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setEmojis(e)}
                    className={`px-2 py-1 rounded text-[10px] uppercase font-bold transition-colors ${
                      emojis === e
                        ? 'bg-blue-600 text-white'
                        : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-zinc-200/60 dark:border-zinc-700/40">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">{t.generator.cta}</span>
              <input
                type="checkbox"
                checked={includeCta}
                onChange={(e) => setIncludeCta(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-zinc-200/60 dark:border-zinc-700/40">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">{t.generator.hashtags}</span>
              <input
                type="checkbox"
                checked={includeHashtags}
                onChange={(e) => setIncludeHashtags(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Project destination selector */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
              Assign to Project Folder (Optional)
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">No Project (General History)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  📁 {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{t.generator.generating}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{t.generator.generateBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Right Side: Generated Output & AI Refinements (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                {t.generator.resultsTitle}
              </span>
              {currentGeneration && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <PlatformGraphic platform={currentGeneration.platform.toLowerCase()} size="xs" />
                    <span>{currentGeneration.platform}</span>
                  </span>
                  <span className="text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <FlagIcon
                      country={
                        currentGeneration.language === 'Polish'
                          ? 'pl'
                          : currentGeneration.language === 'Spanish'
                          ? 'es'
                          : currentGeneration.language === 'German'
                          ? 'de'
                          : currentGeneration.language === 'French'
                          ? 'fr'
                          : currentGeneration.language === 'Italian'
                          ? 'it'
                          : 'us'
                      }
                      size="xs"
                    />
                    <span>{currentGeneration.language}</span>
                  </span>
                </div>
              )}
            </div>

            {/* Multi-variants selector */}
            {currentGeneration && (
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveVariantIndex(idx)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                      activeVariantIndex === idx
                        ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    v{idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!currentGeneration ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center mx-auto">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                Ready to produce results
              </h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                Fill in the details on the left and click Generate. AI will craft high-converting hooks, tailored copy, CTA, hashtags, and image concepts.
              </p>
            </div>
          ) : displayedOutput ? (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Visual Performance Metrics Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <ScoreMeter
                  score={displayedOutput.hook ? 95 : 84}
                  label="VIRALITY INDEX"
                  unit=" pts"
                />
                <ScoreMeter
                  score={displayedOutput.content.length > 200 ? 88 : 96}
                  label="ENGAGEMENT PROB"
                  unit="%"
                />
                <div className="hidden sm:block">
                  <ScoreMeter
                    score={Math.min(100, Math.max(72, Math.round(100 - (displayedOutput.content.length / 50))))}
                    label="ATTENTION RETENTION"
                    unit="%"
                  />
                </div>
              </div>
              {/* Quick AI Refine Actions Bar */}
              <div className="p-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-zinc-400 mr-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-500" />
                  Quick Refine:
                </span>
                <button
                  onClick={() => handleQuickRefine('shorten')}
                  disabled={isRefining}
                  className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 rounded-lg border border-zinc-200 dark:border-zinc-600 transition-colors flex items-center gap-1"
                >
                  <Scissors className="w-3 h-3" />
                  <span>{t.generator.shorten}</span>
                </button>
                <button
                  onClick={() => handleQuickRefine('expand')}
                  disabled={isRefining}
                  className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 rounded-lg border border-zinc-200 dark:border-zinc-600 transition-colors flex items-center gap-1"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>{t.generator.expand}</span>
                </button>
                <button
                  onClick={() => handleQuickRefine('professional')}
                  disabled={isRefining}
                  className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 rounded-lg border border-zinc-200 dark:border-zinc-600 transition-colors"
                >
                  {t.generator.moreProfessional}
                </button>
                <button
                  onClick={() => handleQuickRefine('casual')}
                  disabled={isRefining}
                  className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 rounded-lg border border-zinc-200 dark:border-zinc-600 transition-colors"
                >
                  {t.generator.moreCasual}
                </button>
                <button
                  onClick={() => handleQuickRefine('fix_grammar')}
                  disabled={isRefining}
                  className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 rounded-lg border border-zinc-200 dark:border-zinc-600 transition-colors flex items-center gap-1"
                >
                  <FileCheck className="w-3 h-3" />
                  <span>{t.generator.fixGrammar}</span>
                </button>
              </div>

              {/* Hook Block */}
              {displayedOutput.hook && (
                <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-900 dark:text-blue-300">
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {t.generator.hook}
                    </span>
                    <button
                      onClick={() => handleCopy(displayedOutput.hook!, 'hook')}
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 p-1"
                    >
                      {copiedKey === 'hook' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                    "{displayedOutput.hook}"
                  </p>
                </div>
              )}

              {/* Core Content Block */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/60 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200/70 dark:border-zinc-700/60">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white">
                    {t.generator.content}
                  </span>
                  <button
                    onClick={() => handleCopy(displayedOutput.content, 'content')}
                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    {copiedKey === 'content' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Post</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="text-xs text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed font-normal">
                  {displayedOutput.content}
                </div>
              </div>

              {/* CTA & Hashtags Row */}
              <div className="grid sm:grid-cols-2 gap-3">
                {displayedOutput.callToAction && (
                  <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
                    <div className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300">
                      {t.generator.ctaLabel}
                    </div>
                    <p className="text-xs text-zinc-800 dark:text-zinc-200 mt-0.5 font-medium">
                      {displayedOutput.callToAction}
                    </p>
                  </div>
                )}

                {Array.isArray(displayedOutput.hashtags) && displayedOutput.hashtags.length > 0 && (
                  <div className="p-3 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40">
                    <div className="text-[11px] font-bold text-purple-900 dark:text-purple-300">
                      {t.generator.hashtagsLabel}
                    </div>
                    <p className="text-xs text-purple-700 dark:text-purple-300 mt-0.5 font-medium break-words">
                      {displayedOutput.hashtags.map((h) => (typeof h === 'string' && h.startsWith('#') ? h : `#${h}`)).join(' ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Image Concept & Art Direction */}
              {displayedOutput.imageIdea && (
                <div className="p-3.5 rounded-2xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 space-y-1">
                  <div className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                    <span>{t.generator.imageIdea}</span>
                  </div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {displayedOutput.imageIdea}
                  </p>
                  {displayedOutput.altText && (
                    <div className="text-[11px] text-zinc-500 mt-1 pt-1 border-t border-amber-200/50 dark:border-amber-900/30">
                      <span className="font-bold text-zinc-700 dark:text-zinc-300">Alt text:</span> {displayedOutput.altText}
                    </div>
                  )}

                  <button
                    onClick={() => setActiveTab('graphics')}
                    className="mt-2.5 w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Wygeneruj Gotową Grafikę AI w Studio 🖼️</span>
                  </button>
                </div>
              )}

              {/* Output Actions Bar */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleFavorite(currentGeneration.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                      currentGeneration.isFavorite
                        ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-300'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${currentGeneration.isFavorite ? 'fill-amber-500' : ''}`} />
                    <span>{currentGeneration.isFavorite ? 'Favorited' : 'Favorite'}</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    const hashtagsText = Array.isArray(displayedOutput.hashtags) && displayedOutput.hashtags.length
                      ? `\n\n${displayedOutput.hashtags.map((h) => (typeof h === 'string' && h.startsWith('#') ? h : `#${h}`)).join(' ')}`
                      : '';
                    const fullText = `${displayedOutput.hook ? `${displayedOutput.hook}\n\n` : ''}${displayedOutput.content}${displayedOutput.callToAction ? `\n\n${displayedOutput.callToAction}` : ''}${hashtagsText}`;
                    handleCopy(fullText, 'full');
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.generator.copyAll}</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

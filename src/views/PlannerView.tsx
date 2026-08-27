import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlatformGraphic } from '../components/VisualGraphics';
import {
  Calendar,
  Sparkles,
  RefreshCw,
  Zap,
  CheckCircle2,
  Clock,
  ArrowRight,
  Filter,
  Layers,
  ChevronRight,
  Share2,
  FileText,
} from 'lucide-react';
import { ContentPlanItem } from '../types';

export const PlannerView: React.FC = () => {
  const {
    user,
    contentPlan,
    generateContentPlan,
    updatePlanItem,
    brands,
    activeBrandId,
    openPaywall,
    setActiveTab,
    setSelectedTemplateSlug,
    showToast,
    t,
  } = useApp();

  const [selectedBrand, setSelectedBrand] = useState(activeBrandId || '');
  const [campaignGoal, setCampaignGoal] = useState('Omnichannel Growth & Conversions');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    'Instagram',
    'TikTok',
    'LinkedIn',
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');

  const platforms = ['Instagram', 'TikTok', 'LinkedIn', 'YouTube', 'Facebook', 'Blog'];

  const togglePlatform = (p: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleGenerate = async () => {
    if (user?.plan === 'free') {
      openPaywall();
      return;
    }
    setIsGenerating(true);
    await generateContentPlan(
      selectedBrand || undefined,
      campaignGoal,
      selectedPlatforms
    );
    setIsGenerating(false);
  };

  const handleCreatePostForDay = (item: ContentPlanItem) => {
    setSelectedTemplateSlug(
      item.platform.toLowerCase().includes('tiktok')
        ? 'tiktok-script'
        : item.platform.toLowerCase().includes('linkedin')
        ? 'linkedin-post'
        : 'instagram-post'
    );
    setActiveTab('create');
  };

  const filteredItems = contentPlan?.items.filter((item) => {
    const matchStatus = statusFilter === 'all' ? true : item.status === statusFilter;
    const matchPlatform = platformFilter === 'all' ? true : item.platform.toLowerCase() === platformFilter.toLowerCase();
    return matchStatus && matchPlatform;
  }) || [];

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-7 h-7 text-blue-600" />
            <span>{t.planner.title}</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.planner.subtitle}
          </p>
        </div>

        {/* Generate / Regenerate Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="py-2.5 px-5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>{t.planner.generatingPlan}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>{contentPlan ? 'Regenerate 30-Day Plan' : t.planner.generateCalendar}</span>
            </>
          )}
        </button>
      </div>

      {/* Free Plan Pro Banner if locked */}
      {user?.plan === 'free' && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-300 dark:border-amber-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500 text-white shrink-0 mt-0.5">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                Pro Feature: 30-Day Content Planner
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                Generate 30 full days of strategic marketing hooks, themes, and platform schedules mapped directly to your Brand Voice.
              </p>
            </div>
          </div>
          <button
            onClick={openPaywall}
            className="py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs shrink-0"
          >
            Unlock with Pro
          </button>
        </div>
      )}

      {/* Plan Settings Bar (Goal & Platforms) */}
      <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
              Brand Voice Profile
            </label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none"
            >
              <option value="">Standard (No Brand Voice)</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.industry})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
              Monthly Campaign Goal
            </label>
            <input
              type="text"
              value={campaignGoal}
              onChange={(e) => setCampaignGoal(e.target.value)}
              placeholder="e.g. Launching product line & growing newsletter"
              className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
              Target Channels
            </label>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {platforms.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 ${
                    selectedPlatforms.includes(p)
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  <PlatformGraphic platform={p.toLowerCase()} size="xs" />
                  <span>{p}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 30-Day Grid with Filters */}
      <div className="space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-900 dark:text-white">
              Calendar Days ({filteredItems.length} of 30)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="idea">Idea</option>
              <option value="draft">Draft</option>
              <option value="ready">Ready</option>
              <option value="published">Published</option>
            </select>

            {/* Platform Filter */}
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            >
              <option value="all">All Platforms</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="linkedin">LinkedIn</option>
              <option value="youtube">YouTube</option>
              <option value="facebook">Facebook</option>
            </select>
          </div>
        </div>

        {!contentPlan ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center mx-auto">
              <Calendar className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              No Content Calendar Generated Yet
            </h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
              Click "Generate 30-Day Editorial Plan" to let Gemini map out a full month of strategic topics, viral hooks, and multi-channel publication days.
            </p>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
            >
              Generate 30-Day Plan
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.dayNumber}
                className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col justify-between gap-4 shadow-xs group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full">
                      Day {item.dayNumber}
                    </span>

                    {/* Status Pill Switcher */}
                    <select
                      value={item.status}
                      onChange={(e) =>
                        updatePlanItem(item.id, {
                          status: e.target.value as any,
                        })
                      }
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border-none focus:outline-none cursor-pointer ${
                        item.status === 'published'
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : item.status === 'ready'
                          ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                          : item.status === 'draft'
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <option value="idea">Idea</option>
                      <option value="draft">Draft</option>
                      <option value="ready">Ready</option>
                      <option value="published">Published</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                    <PlatformGraphic platform={item.platform.toLowerCase()} size="xs" />
                    <span>{item.platform}</span>
                    <span className="text-zinc-400">•</span>
                    <span className="text-zinc-400 font-normal">{item.contentFormat}</span>
                  </div>

                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug">
                    {item.theme}
                  </h3>

                  <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-xs text-zinc-600 dark:text-zinc-300 italic">
                    "{item.hookIdea}"
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                  <button
                    onClick={() => handleCreatePostForDay(item)}
                    className="w-full py-2 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-blue-600 hover:text-white text-zinc-800 dark:text-zinc-200 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Full Post</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

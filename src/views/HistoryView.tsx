import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlatformGraphic } from '../components/VisualGraphics';
import { FlagIcon } from '../components/FlagIcon';
import {
  History,
  Search,
  Star,
  Trash2,
  Copy,
  Check,
  Clock,
  Zap,
  Download,
  Share2,
  Sparkles,
  Filter,
  X,
} from 'lucide-react';
import { GenerationRecord } from '../types';

export const HistoryView: React.FC = () => {
  const {
    generations,
    activeGeneration,
    setActiveGeneration,
    toggleFavorite,
    deleteGeneration,
    showToast,
    t,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'favorites'>('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = generations.filter((gen) => {
    const matchSearch =
      gen.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gen.output.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gen.topic.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFav = filterTab === 'all' ? true : gen.isFavorite;
    const matchPlatform =
      platformFilter === 'all' ? true : gen.platform.toLowerCase() === platformFilter.toLowerCase();
    return matchSearch && matchFav && matchPlatform;
  });

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(t.generator.copied, 'success');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportAll = () => {
    const dataStr = JSON.stringify(generations, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-studio-export-${Date.now()}.json`;
    a.click();
    showToast('Exported history as JSON!', 'success');
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <History className="w-7 h-7 text-blue-600" />
            <span>Generation History & Favorites</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Access past copies, favorite your best hooks, and review version revisions.
          </p>
        </div>

        <button
          onClick={handleExportAll}
          disabled={generations.length === 0}
          className="py-2.5 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 font-bold text-xs border border-zinc-200 dark:border-zinc-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>Export All Data</span>
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
        {/* Search */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved copies..."
            className="w-full text-xs bg-transparent border-none text-zinc-900 dark:text-white focus:outline-none placeholder-zinc-400"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-zinc-400">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tab switcher: All vs Favorites */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs">
            <button
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                filterTab === 'all'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              All ({generations.length})
            </button>
            <button
              onClick={() => setFilterTab('favorites')}
              className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1 transition-all ${
                filterTab === 'favorites'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>Favorites ({generations.filter((g) => g.isFavorite).length})</span>
            </button>
          </div>

          {/* Platform Filter */}
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="text-xs px-2.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
          >
            <option value="all">All Channels</option>
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
            <option value="linkedin">LinkedIn</option>
            <option value="facebook">Facebook</option>
            <option value="youtube">YouTube</option>
          </select>
        </div>
      </div>

      {/* Grid: Generations List & Modal Detail View */}
      {filtered.length === 0 ? (
        <div className="p-16 text-center bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
            <History className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">No records found</h3>
          <p className="text-xs text-zinc-400 max-w-xs mx-auto">
            {searchQuery
              ? `No copies matched "${searchQuery}".`
              : 'Start creating in the Universal Generator to populate your history.'}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((gen) => (
            <div
              key={gen.id}
              className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center gap-1">
                      <PlatformGraphic platform={gen.platform.toLowerCase()} size="xs" />
                      <span>{gen.platform}</span>
                    </span>
                    <span className="text-[10px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                      <FlagIcon
                        country={
                          gen.language === 'Polish'
                            ? 'pl'
                            : gen.language === 'Spanish'
                            ? 'es'
                            : gen.language === 'German'
                            ? 'de'
                            : gen.language === 'French'
                            ? 'fr'
                            : 'us'
                        }
                        size="xs"
                      />
                    </span>
                    <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(gen.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleFavorite(gen.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        gen.isFavorite
                          ? 'text-amber-500 bg-amber-50 dark:bg-amber-950'
                          : 'text-zinc-400 hover:text-amber-500 hover:bg-zinc-100'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${gen.isFavorite ? 'fill-amber-500' : ''}`} />
                    </button>
                    <button
                      onClick={() => deleteGeneration(gen.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-xs font-bold text-zinc-900 dark:text-white line-clamp-1">
                  {gen.title}
                </h3>

                {gen.output.hook && (
                  <div className="p-2 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 text-[11px] font-semibold text-blue-900 dark:text-blue-200 line-clamp-2">
                    "{gen.output.hook}"
                  </div>
                )}

                <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-3 leading-relaxed">
                  {gen.output.content}
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <button
                  onClick={() => handleCopy(gen.output.content, gen.id)}
                  className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1"
                >
                  {copiedKey === gen.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setActiveGeneration(gen)}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Inspect Full Post →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Generation Detail Inspection Modal */}
      {activeGeneration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 max-w-2xl w-full p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto space-y-5">
            <button
              onClick={() => setActiveGeneration(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                  {activeGeneration.platform}
                </span>
                <span className="text-xs text-zinc-400">
                  Created {new Date(activeGeneration.createdAt).toLocaleString()}
                </span>
              </div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                {activeGeneration.title}
              </h2>
            </div>

            {activeGeneration.output.hook && (
              <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 space-y-1">
                <div className="text-xs font-bold text-blue-900 dark:text-blue-300">
                  🪝 Hook (0-3s Attention Grabber)
                </div>
                <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  "{activeGeneration.output.hook}"
                </p>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700 space-y-2">
              <div className="text-xs font-bold text-zinc-900 dark:text-white pb-1 border-b border-zinc-200/60 dark:border-zinc-700/60">
                Core Content
              </div>
              <div className="text-xs text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {activeGeneration.output.content}
              </div>
            </div>

            {activeGeneration.output.callToAction && (
              <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 text-xs">
                <span className="font-bold text-emerald-900 dark:text-emerald-300">CTA:</span>{' '}
                <span className="text-zinc-800 dark:text-zinc-200">{activeGeneration.output.callToAction}</span>
              </div>
            )}

            {Array.isArray(activeGeneration.output.hashtags) && activeGeneration.output.hashtags.length > 0 && (
              <div className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                {activeGeneration.output.hashtags.map((h) => (typeof h === 'string' && h.startsWith('#') ? h : `#${h}`)).join(' ')}
              </div>
            )}

            <div className="flex gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(activeGeneration.output.content);
                  showToast(t.generator.copied, 'success');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Content</span>
              </button>
              <button
                onClick={() => setActiveGeneration(null)}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

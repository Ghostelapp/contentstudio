import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Sparkles,
  Layers,
  FolderKanban,
  FileText,
  X,
  ArrowRight,
} from 'lucide-react';

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setSearchOpen,
    templates,
    generations,
    projects,
    brands,
    setActiveTab,
    setSelectedTemplateSlug,
    setActiveGeneration,
    t,
  } = useApp();

  const [query, setQuery] = useState('');

  // Keyboard shortcut listener (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  if (!isSearchOpen) return null;

  const q = query.toLowerCase().trim();

  const filteredTemplates = templates.filter(
    (t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.tags.some((tag) => tag.includes(q))
  );

  const filteredGenerations = generations.filter(
    (g) => g.title.toLowerCase().includes(q) || g.topic.toLowerCase().includes(q) || g.output.content.toLowerCase().includes(q)
  );

  const filteredProjects = projects.filter(
    (p) => p.name.toLowerCase().includes(q) || (p.description && p.description.toLowerCase().includes(q))
  );

  const filteredBrands = brands.filter(
    (b) => b.name.toLowerCase().includes(q) || b.industry.toLowerCase().includes(q)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 max-w-2xl w-full overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search input header */}
        <div className="flex items-center px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 gap-3">
          <Search className="w-5 h-5 text-zinc-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            className="flex-1 text-sm bg-transparent border-none text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-200 dark:border-zinc-700">
            ESC
          </kbd>
        </div>

        {/* Results area */}
        <div className="overflow-y-auto p-3 space-y-4 flex-1">
          {/* Templates */}
          {filteredTemplates.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                {t.search.templates} ({filteredTemplates.length})
              </div>
              <div className="space-y-1">
                {filteredTemplates.slice(0, 5).map((tmpl) => (
                  <button
                    key={tmpl.id}
                    onClick={() => {
                      setSelectedTemplateSlug(tmpl.slug);
                      setActiveTab('create');
                      setSearchOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        {tmpl.name}
                        {tmpl.isPro && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-semibold">
                            PRO
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 truncate max-w-md">{tmpl.description}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Past Generations */}
          {filteredGenerations.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-1.5">
                <FileText className="w-3 h-3" />
                {t.search.generations} ({filteredGenerations.length})
              </div>
              <div className="space-y-1">
                {filteredGenerations.slice(0, 5).map((gen) => (
                  <button
                    key={gen.id}
                    onClick={() => {
                      setActiveGeneration(gen);
                      setActiveTab('history');
                      setSearchOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-white truncate max-w-md">
                        {gen.title}
                      </div>
                      <p className="text-[11px] text-zinc-400 truncate max-w-md">{gen.output.content}</p>
                    </div>
                    <span className="text-[10px] text-zinc-400 uppercase font-semibold">{gen.platform}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {filteredProjects.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-1.5">
                <FolderKanban className="w-3 h-3" />
                {t.search.projects} ({filteredProjects.length})
              </div>
              <div className="space-y-1">
                {filteredProjects.slice(0, 3).map((prj) => (
                  <button
                    key={prj.id}
                    onClick={() => {
                      setActiveTab('projects');
                      setSearchOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center justify-between"
                  >
                    <div className="text-xs font-bold text-zinc-900 dark:text-white">{prj.name}</div>
                    <span className="text-[10px] text-zinc-400">{prj.generationCount || 0} {t.search.items}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Brands */}
          {filteredBrands.length > 0 && (
            <div>
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider px-2 mb-1 flex items-center gap-1.5">
                <Layers className="w-3 h-3" />
                {t.search.brands} ({filteredBrands.length})
              </div>
              <div className="space-y-1">
                {filteredBrands.slice(0, 3).map((brand) => (
                  <button
                    key={brand.id}
                    onClick={() => {
                      setActiveTab('brandVoice');
                      setSearchOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-white">{brand.name}</div>
                      <div className="text-[11px] text-zinc-400">{brand.industry} • {brand.tone}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredTemplates.length === 0 &&
            filteredGenerations.length === 0 &&
            filteredProjects.length === 0 &&
            filteredBrands.length === 0 && (
              <div className="py-12 text-center text-zinc-400 text-xs">
                {t.search.noResults} "{query}".
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

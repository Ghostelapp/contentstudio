import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FolderKanban,
  Plus,
  Trash2,
  FileText,
  Clock,
  Sparkles,
  Layers,
  X,
  Check,
  Download,
} from 'lucide-react';

export const ProjectsView: React.FC = () => {
  const {
    projects,
    createProject,
    deleteProject,
    generations,
    brands,
    setActiveTab,
    setActiveGeneration,
    showToast,
  } = useApp();

  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [brandId, setBrandId] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const p = await createProject(name, description, brandId || undefined);
    if (p) {
      setIsCreating(false);
      setName('');
      setDescription('');
      setBrandId('');
    }
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId);
  const projectGenerations = generations.filter((g) => g.projectId === selectedProjectId);

  const handleExportProjectMarkdown = () => {
    if (!selectedProject || projectGenerations.length === 0) return;
    const content = projectGenerations
      .map(
        (g, i) =>
          `# ${i + 1}. ${g.title} (${g.platform})\n\n**Hook:** ${g.output.hook || 'N/A'}\n\n**Content:**\n${g.output.content}\n\n**CTA:** ${g.output.callToAction || 'N/A'}\n\n**Hashtags:** ${g.output.hashtags?.join(' ') || 'N/A'}\n\n---\n`
      )
      .join('\n');

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedProject.name.toLowerCase().replace(/\s+/g, '-')}-content.md`;
    a.click();
    showToast('Project content exported to Markdown file! 📥', 'success');
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <FolderKanban className="w-7 h-7 text-indigo-600" />
            <span>Campaigns & Projects</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Organize multi-channel launches, clients, and campaigns into structured folders.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="py-2.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((prj) => {
          const isSelected = selectedProjectId === prj.id;
          const assignedBrand = brands.find((b) => b.id === prj.brandId);
          return (
            <div
              key={prj.id}
              onClick={() => setSelectedProjectId(isSelected ? null : prj.id)}
              className={`p-5 rounded-3xl bg-white dark:bg-zinc-900 border transition-all cursor-pointer flex flex-col justify-between gap-4 shadow-xs ${
                isSelected
                  ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
                      <FolderKanban className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight">
                        {prj.name}
                      </h3>
                      {assignedBrand && (
                        <span className="text-[10px] text-zinc-400 flex items-center gap-1 mt-0.5">
                          <Layers className="w-3 h-3" />
                          {assignedBrand.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteProject(prj.id);
                    }}
                    className="p-1 rounded text-zinc-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {prj.description && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                    {prj.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-zinc-400 font-medium">
                  {generations.filter((g) => g.projectId === prj.id).length} items
                </span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                  {isSelected ? 'Collapse' : 'View Content →'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Project Drilldown Drawer */}
      {selectedProject && (
        <div className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <span>📁 {selectedProject.name}</span>
                <span className="text-xs text-zinc-400 font-normal">
                  ({projectGenerations.length} saved copies)
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportProjectMarkdown}
                disabled={projectGenerations.length === 0}
                className="py-1.5 px-3 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Markdown</span>
              </button>
            </div>
          </div>

          {projectGenerations.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400">
              No content saved to this project folder yet. Select this project when generating content in the Universal Generator!
            </div>
          ) : (
            <div className="space-y-3">
              {projectGenerations.map((gen) => (
                <div
                  key={gen.id}
                  className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        {gen.platform}
                      </span>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">
                        {gen.title}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 line-clamp-2 leading-relaxed">
                      {gen.output.content}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveGeneration(gen);
                      setActiveTab('history');
                    }}
                    className="shrink-0 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Project Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 max-w-md w-full p-6 relative">
            <button
              onClick={() => setIsCreating(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">
              Create New Project
            </h2>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Project Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Q3 Summer Product Launch"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="What is the goal of this campaign folder?"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Associated Brand Voice (Optional)
                </label>
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none"
                >
                  <option value="">None</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 flex items-center justify-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Create Project</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FlagIcon } from '../components/FlagIcon';
import {
  Layers,
  Sparkles,
  Plus,
  Globe,
  Trash2,
  Edit2,
  Check,
  ShieldCheck,
  RefreshCw,
  X,
  Target,
  MessageSquare,
  AlertCircle,
} from 'lucide-react';
import { BrandVoiceProfile } from '../types';

export const BrandVoiceView: React.FC = () => {
  const {
    brands,
    activeBrandId,
    setActiveBrandId,
    createBrand,
    deleteBrand,
    openPaywall,
    user,
    token,
    showToast,
    language,
    t,
  } = useApp();

  const [isCreating, setIsCreating] = useState(false);
  const [urlToAnalyze, setUrlToAnalyze] = useState('');
  const [isAnalyzingUrl, setIsAnalyzingUrl] = useState(false);

  // Form fields
  const [brandName, setBrandName] = useState('');
  const [industry, setIndustry] = useState('');
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [tone, setTone] = useState('Conversational, authoritative & energetic');
  const [wordsToUse, setWordsToUse] = useState('innovation, seamless, high-yield, scale');
  const [wordsToAvoid, setWordsToAvoid] = useState('cheap, basic, guaranteed, spam');
  const [ctaStyle, setCtaStyle] = useState('Action-oriented with low commitment (e.g. Try free today)');
  const [brandLanguage, setBrandLanguage] = useState(language === 'pl' ? 'Polish' : 'English');

  const handleAnalyzeUrl = async () => {
    if (!urlToAnalyze.trim()) {
      showToast('Please enter a website URL to analyze', 'error');
      return;
    }

    setIsAnalyzingUrl(true);
    try {
      const res = await fetch('/api/v1/brands/analyze-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url: urlToAnalyze }),
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || 'Failed to analyze URL', 'error');
        return;
      }

      const data = await res.json();
      const extracted = data.brandData;

      // Populate form
      setBrandName(extracted.name || '');
      setIndustry(extracted.industry || '');
      setDescription(extracted.description || '');
      setTargetAudience(extracted.targetAudience || '');
      setTone(extracted.tone || '');
      setWordsToUse((extracted.wordsToUse || []).join(', '));
      setWordsToAvoid((extracted.wordsToAvoid || []).join(', '));
      setCtaStyle(extracted.ctaStyle || '');

      setIsCreating(true);
      showToast('Website analyzed and brand profile extracted! 🌐', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsAnalyzingUrl(false);
    }
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) {
      showToast('Brand name is required', 'error');
      return;
    }

    const brandData: Partial<BrandVoiceProfile> = {
      name: brandName.trim(),
      industry: industry.trim() || 'General',
      description: description.trim(),
      targetAudience: targetAudience.trim() || 'General Consumers',
      tone: tone.trim() || 'Professional',
      wordsToUse: wordsToUse.split(',').map((w) => w.trim()).filter(Boolean),
      wordsToAvoid: wordsToAvoid.split(',').map((w) => w.trim()).filter(Boolean),
      ctaStyle: ctaStyle.trim(),
      language: brandLanguage,
    };

    const created = await createBrand(brandData);
    if (created) {
      setIsCreating(false);
      resetForm();
    }
  };

  const resetForm = () => {
    setBrandName('');
    setIndustry('');
    setDescription('');
    setTargetAudience('');
    setTone('Conversational, authoritative & energetic');
    setWordsToUse('');
    setWordsToAvoid('');
    setCtaStyle('');
    setUrlToAnalyze('');
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <Layers className="w-7 h-7 text-blue-600" />
            <span>{t.brandVoice.title}</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {t.brandVoice.subtitle}
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setIsCreating(true);
          }}
          className="py-2.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t.brandVoice.createNew}</span>
        </button>
      </div>

      {/* URL Auto-Extractor Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-zinc-900 dark:to-blue-950/30 border border-blue-100 dark:border-zinc-800 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-600 text-white">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Instant URL Brand Voice Extraction
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Enter any landing page or website URL. Gemini analyzes the copywriting, tone, audience persona, and guidelines automatically.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="url"
              value={urlToAnalyze}
              onChange={(e) => setUrlToAnalyze(e.target.value)}
              placeholder="https://yourcompany.com"
              className="w-full pl-3.5 pr-4 py-3 text-xs rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-zinc-400 shadow-xs"
            />
          </div>
          <button
            onClick={handleAnalyzeUrl}
            disabled={isAnalyzingUrl || !urlToAnalyze.trim()}
            className="py-3 px-6 rounded-2xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-900 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isAnalyzingUrl ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{t.brandVoice.analyzing}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-blue-500" />
                <span>{t.brandVoice.analyzeBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Brands Cards List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            Saved Brand Profiles ({brands.length})
          </h2>
          {user?.plan === 'free' && (
            <span className="text-xs text-zinc-500">
              Free plan: 1 Brand profile •{' '}
              <button onClick={openPaywall} className="text-blue-600 font-bold hover:underline">
                Upgrade for up to 25
              </button>
            </span>
          )}
        </div>

        {brands.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
              <Layers className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
              No Brand Voice Profiles Created
            </h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Create your first brand voice profile above or analyze a website URL to start training AI.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {brands.map((brand) => {
              const isActive = activeBrandId === brand.id;
              return (
                <div
                  key={brand.id}
                  className={`p-5 rounded-3xl bg-white dark:bg-zinc-900 border transition-all flex flex-col justify-between gap-4 shadow-xs ${
                    isActive
                      ? 'border-blue-600 ring-2 ring-blue-500/20'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                            {brand.name}
                          </h3>
                          <FlagIcon country={brand.name.toLowerCase().includes('pl') ? 'pl' : 'us'} size="xs" />
                        </div>
                        <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-full inline-block mt-0.5">
                          {brand.industry}
                        </span>
                      </div>

                      <button
                        onClick={() => deleteBrand(brand.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="Delete brand"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                      {brand.description}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
                      <div>
                        <span className="text-[11px] font-bold text-zinc-400 uppercase">Tone:</span>{' '}
                        <span className="text-zinc-800 dark:text-zinc-200">{brand.tone}</span>
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-zinc-400 uppercase">Audience:</span>{' '}
                        <span className="text-zinc-800 dark:text-zinc-200">{brand.targetAudience}</span>
                      </div>
                      {brand.wordsToUse?.length > 0 && (
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                          Use: {brand.wordsToUse.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                    <button
                      onClick={() => setActiveBrandId(brand.id)}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200'
                      }`}
                    >
                      {isActive ? '✓ Active Voice' : 'Set as Active Voice'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Brand Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 max-w-xl w-full p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsCreating(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 mb-5">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                {t.brandVoice.createNew}
              </h2>
              <p className="text-xs text-zinc-400">
                Define the style guidelines and voice characteristics for your brand.
              </p>
            </div>

            <form onSubmit={handleSaveBrand} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.brandVoice.brandName} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Apex Media"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.brandVoice.industry}
                  </label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. SaaS / Fitness"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  {t.brandVoice.description}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="What products or services do you offer, and what is your mission?"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  {t.brandVoice.targetAudience}
                </label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g. Tech Founders, Early Adopters, Marketing Directors"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  {t.brandVoice.tone}
                </label>
                <input
                  type="text"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  placeholder="e.g. Bold, High-Energy, Conversational & Direct"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.brandVoice.wordsToUse}
                  </label>
                  <input
                    type="text"
                    value={wordsToUse}
                    onChange={(e) => setWordsToUse(e.target.value)}
                    placeholder="Comma separated"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.brandVoice.wordsToAvoid}
                  </label>
                  <input
                    type="text"
                    value={wordsToAvoid}
                    onChange={(e) => setWordsToAvoid(e.target.value)}
                    placeholder="Comma separated"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Brand Voice Profile</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

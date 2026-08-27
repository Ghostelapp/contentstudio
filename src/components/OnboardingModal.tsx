import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  ArrowRight,
  Check,
  Building2,
  UserCheck,
  Share2,
  ShoppingBag,
  Briefcase,
  BookOpen,
  HelpCircle,
  Instagram,
  Video,
  Facebook,
  Linkedin,
  Twitter,
  Youtube,
  Globe,
  X,
} from 'lucide-react';

export const OnboardingModal: React.FC = () => {
  const { isOnboardingOpen, closeOnboarding, completeOnboarding, language, setLanguage } = useApp();
  const [step, setStep] = useState(1);

  // Form states
  const [contentFor, setContentFor] = useState('My Business');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['Instagram', 'TikTok', 'LinkedIn']);
  const [brandName, setBrandName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [brandDescription, setBrandDescription] = useState('');

  if (!isOnboardingOpen) return null;

  const contentForOptions = [
    { label: 'My Business', icon: Building2, desc: 'Promote products, services and local store' },
    { label: 'Personal Brand', icon: UserCheck, desc: 'Thought leadership & creator authority' },
    { label: 'Social Media', icon: Share2, desc: 'High-engagement posts, reels and hooks' },
    { label: 'E-commerce', icon: ShoppingBag, desc: 'Product listings, ads and conversion copy' },
    { label: 'Agency', icon: Briefcase, desc: 'Managing multi-client social campaigns' },
    { label: 'Blog & SEO', icon: BookOpen, desc: 'Long-form articles and search rankings' },
  ];

  const platformsList = [
    { name: 'Instagram', icon: Instagram },
    { name: 'TikTok', icon: Video },
    { name: 'Facebook', icon: Facebook },
    { name: 'LinkedIn', icon: Linkedin },
    { name: 'X (Twitter)', icon: Twitter },
    { name: 'YouTube', icon: Youtube },
    { name: 'Blog', icon: Globe },
    { name: 'E-commerce', icon: ShoppingBag },
  ];

  const togglePlatform = (p: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleFinish = async () => {
    await completeOnboarding({
      contentFor,
      platforms: selectedPlatforms,
      brandName: brandName.trim() || undefined,
      websiteUrl: websiteUrl.trim() || undefined,
      description: brandDescription.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 max-w-xl w-full p-6 sm:p-8 relative">
        {/* Step indicator */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step
                    ? 'w-8 bg-blue-600'
                    : s < step
                    ? 'w-4 bg-blue-400 dark:bg-blue-800'
                    : 'w-4 bg-zinc-200 dark:bg-zinc-800'
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-semibold text-zinc-400">Step {step} of 5</span>
        </div>

        {/* STEP 1: Welcome */}
        {step === 1 && (
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white mx-auto shadow-xl shadow-blue-500/25 animate-bounce">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Create better content in seconds.
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
              Transform your marketing from "I don't know what to post today" into ready-to-publish posts, viral hooks, CTAs, hashtags, and 30-day editorial plans.
            </p>
            <button
              onClick={() => setStep(2)}
              className="mt-6 w-full py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 transition-all"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Goal / What do you create for? */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-left">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                What do you create content for?
              </h3>
              <p className="text-xs text-zinc-400 mt-1">This helps Gemini tailor templates to your exact niche.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pt-2">
              {contentForOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = contentFor === opt.label;
                return (
                  <button
                    key={opt.label}
                    onClick={() => setContentFor(opt.label)}
                    className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-500/20'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-600 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-white">{opt.label}</div>
                      <div className="text-[11px] text-zinc-400 leading-tight mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Platforms selection */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="text-left">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                Which platforms do you publish on?
              </h3>
              <p className="text-xs text-zinc-400 mt-1">Select all that apply (multi-select).</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {platformsList.map((p) => {
                const Icon = p.icon;
                const isSelected = selectedPlatforms.includes(p.name);
                return (
                  <button
                    key={p.name}
                    onClick={() => togglePlatform(p.name)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 ring-2 ring-blue-500/20 font-bold'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs">{p.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                disabled={selectedPlatforms.length === 0}
                className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Preferred Language */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="text-left">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                Select your preferred language
              </h3>
              <p className="text-xs text-zinc-400 mt-1">You can always generate in other languages on any screen.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setLanguage('en')}
                className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  language === 'en'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 ring-2 ring-blue-500/20'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🇺🇸</span>
                  <div>
                    <div className="text-sm font-bold">English</div>
                    <div className="text-[11px] text-zinc-400">Default global language</div>
                  </div>
                </div>
                {language === 'en' && <Check className="w-5 h-5 text-blue-600" />}
              </button>

              <button
                onClick={() => setLanguage('pl')}
                className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  language === 'pl'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 ring-2 ring-blue-500/20'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🇵🇱</span>
                  <div>
                    <div className="text-sm font-bold">Polski</div>
                    <div className="text-[11px] text-zinc-400">Język polski</div>
                  </div>
                </div>
                {language === 'pl' && <Check className="w-5 h-5 text-blue-600" />}
              </button>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setStep(3)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(5)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: Create first Brand (Optional) */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="text-left">
              <div className="inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                Optional
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mt-1">
                Create your first Brand Voice
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Teach AI your brand identity or skip this step to jump directly to the dashboard.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Brand or Project Name
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Apex Studio / My Clothing Line"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Website URL
                </label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://yourbrand.com"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Short Description
                </label>
                <textarea
                  value={brandDescription}
                  onChange={(e) => setBrandDescription(e.target.value)}
                  rows={2}
                  placeholder="What products or services do you offer, and who is your target audience?"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3">
              <button
                onClick={handleFinish}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Skip for now
              </button>
              <button
                onClick={handleFinish}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Complete & Start Creating</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

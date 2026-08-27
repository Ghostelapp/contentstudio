import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FlagIcon } from '../components/FlagIcon';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Zap,
  Layers,
  Calendar,
  RefreshCw,
  Star,
  ShieldCheck,
  Globe,
  ChevronDown,
  Play,
  Copy,
  Check,
  Instagram,
  Video,
  Linkedin,
  MessageSquareText,
} from 'lucide-react';
import { PLAN_CONFIGS } from '../server/plans';

export const LandingPage: React.FC = () => {
  const {
    user,
    token,
    setActiveTab,
    setSelectedTemplateSlug,
    openPaywall,
    openAuthModal,
    language,
    setLanguage,
  } = useApp();

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedDemo, setCopiedDemo] = useState(false);

  // Interactive Live Demo state
  const [demoPlatform, setDemoPlatform] = useState('Instagram');
  const [demoTopic, setDemoTopic] = useState('Launch of our new eco-friendly water bottle');

  const demoOutput = {
    hook: "Most water bottles leach microplastics into your drink. Here is what we engineered instead 💧",
    content: "After 18 months of rigorous testing, our 100% plant-based insulated flask keeps drinks icy cold for 24h — without a single drop of plastic.\n\n✨ Triple-insulated Swedish stainless steel\n✨ Lifetime leak-proof cap guarantee\n✨ 1 bottle purchased = 10 lbs ocean plastic removed\n\nEarly bird backers get 25% off this week only.",
    cta: "Tap the link in bio to claim your 25% early bird discount before batch 1 sells out!",
    hashtags: "#SustainableLiving #EcoFriendly #HydrationGoals #PlasticFree",
  };

  const faqs = [
    {
      q: 'How does AI Content Studio differ from generic ChatGPT?',
      a: 'Unlike generic chatbots, AI Content Studio is purpose-built for high-converting marketing. It enforces proven copywriting frameworks (AIDA, PAS), automatically structures 0-3s video hooks, hashtags, and CTAs, and lets you train custom Brand Voice profiles by simply pasting your website URL.',
    },
    {
      q: 'Can I generate content in languages other than English?',
      a: 'Yes! Full multi-language support is built-in. You can create content in English, Polish, Spanish, German, French, Italian, and more with natural, native-sounding phrasing.',
    },
    {
      q: 'What is included in the 30-Day Content Planner?',
      a: 'The planner auto-generates 30 days of cohesive omnichannel marketing topics, hooks, and channel assignments mapped directly to your monthly business goals and Brand Voice.',
    },
    {
      q: 'Can I cancel or upgrade my subscription anytime?',
      a: 'Yes. You can upgrade, downgrade, or cancel your Pro subscription at any time with zero lock-in or cancellation fees.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] font-sans selection:bg-white selection:text-black">
      {/* Public Navbar */}
      <header className="sticky top-0 z-40 flex items-center justify-between h-20 px-6 sm:px-12 max-w-7xl mx-auto border-b border-[#222222] bg-[#0A0A0A]/90 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center font-black text-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-black text-lg tracking-tighter uppercase font-display">STUDIO.RARE</span>
        </div>

        <nav className="hidden md:flex items-center gap-10 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-zinc-400">
          <a href="#features" className="hover:text-white transition-colors">Workspace</a>
          <a href="#demo" className="hover:text-white transition-colors">Playground</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          <span className="text-zinc-600">(01)</span>
        </nav>

        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <div className="hidden sm:flex items-center gap-1 bg-[#141414] border border-[#222222] p-1 rounded-lg text-xs font-mono">
            <button
              onClick={() => setLanguage('pl')}
              className={`px-2 py-1 rounded flex items-center gap-1 transition-colors ${
                language === 'pl' ? 'bg-[#222222] text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <FlagIcon country="pl" size="xs" />
              <span>PL</span>
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded flex items-center gap-1 transition-colors ${
                language === 'en' ? 'bg-[#222222] text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <FlagIcon country="en" size="xs" />
              <span>EN</span>
            </button>
            <button
              onClick={() => setLanguage('de')}
              className={`px-2 py-1 rounded flex items-center gap-1 transition-colors ${
                language === 'de' ? 'bg-[#222222] text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <FlagIcon country="de" size="xs" />
              <span>DE</span>
            </button>
          </div>

          {!user || !token ? (
            <>
              <button
                onClick={() => openAuthModal('login')}
                className="py-2.5 px-4 rounded-lg bg-[#181818] hover:bg-[#222222] border border-[#2B2B2B] text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2"
              >
                <span>ZALOGUJ SIĘ</span>
              </button>
              <button
                onClick={() => openAuthModal('register')}
                className="py-2.5 px-6 rounded-lg bg-white hover:bg-zinc-200 text-black font-black text-xs uppercase tracking-wider shadow-sm active:scale-98 transition-all flex items-center gap-2"
              >
                <span>REJESTRACJA</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <button
              onClick={() => setActiveTab('dashboard')}
              className="py-2.5 px-6 rounded-lg bg-white hover:bg-zinc-200 text-black font-black text-xs uppercase tracking-wider shadow-sm active:scale-98 transition-all flex items-center gap-2"
            >
              <span>PRZEJDŹ DO APLIKACJI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section with Massive Bold Typography */}
      <section className="relative pt-12 sm:pt-20 pb-20 px-6 sm:px-12 max-w-7xl mx-auto space-y-12 overflow-hidden">
        {/* Subtle coordinate watermark */}
        <div className="hidden lg:block absolute top-12 right-12 text-[10px] font-mono uppercase tracking-[0.4em] text-zinc-600 [writing-mode:vertical-rl]">
          LAT: 52.5200° N // LON: 13.4050° E
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#141414] text-zinc-300 border border-[#222222] font-mono text-[10px] uppercase tracking-widest">
          <div className="w-2 h-2 rounded-full bg-[#00FF41] shadow-[0_0_8px_rgba(0,255,65,0.8)]"></div>
          <span>GEMINI 3.7 FLASH // SYSTEM_ACTIVE</span>
        </div>

        {/* Massive Brutalist Display Headline */}
        <div className="flex flex-col space-y-2">
          <h1 className="text-5xl sm:text-7xl lg:text-[110px] leading-[0.88] font-black uppercase tracking-[-0.05em] m-0 text-[#F5F5F5] font-display">
            OMNICHANNEL
          </h1>
          <div className="flex flex-wrap items-baseline gap-4 sm:gap-8">
            <h1 className="text-5xl sm:text-7xl lg:text-[110px] leading-[0.88] font-black uppercase tracking-[-0.05em] m-0 text-transparent bg-clip-text bg-gradient-to-r from-[#F5F5F5] via-zinc-300 to-[#555555] font-display">
              CONTENT AI
            </h1>
            <div className="h-3 sm:h-4 w-24 sm:w-48 bg-white mb-2 sm:mb-5 hidden sm:block"></div>
          </div>
        </div>

        <p className="text-sm sm:text-base text-zinc-400 max-w-2xl leading-relaxed tracking-tight">
          Exploring the intersection of high-conversion copywriting and brutalist precision. Generate viral video hooks, brand voice architectures, and full 30-day editorial strategies.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
          <button
            onClick={() => openAuthModal('register')}
            className="py-4 px-8 rounded-lg bg-white hover:bg-zinc-200 text-black font-black text-xs uppercase tracking-widest shadow-xl active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>ZAREJESTRUJ SIĘ (GOOGLE, APPLE ID)</span>
          </button>
          <button
            onClick={() => {
              setSelectedTemplateSlug('instagram-post');
              setActiveTab('create');
            }}
            className="py-4 px-8 rounded-lg bg-[#141414] hover:bg-[#1E1E1E] text-white font-bold text-xs uppercase tracking-widest border border-[#2A2A2A] transition-colors flex items-center justify-center gap-2"
          >
            <span>WYPRÓBUJ BEZ LOGOWANIA</span>
            <ArrowRight className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        {/* 4-Column Brutalist Spec Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-12 border-t border-[#222222]">
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#666666]">
              (01) SYSTEM_SPECS
            </span>
            <p className="text-xs leading-relaxed text-zinc-300">
              Purpose-built copywriting architectures with custom brand voice extraction and 12-mode neural rewriting.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#666666]">
              (02) SELECTED_SUITES
            </span>
            <div className="flex flex-col gap-1 text-xs font-mono font-bold">
              <span className="text-white">001. VIRAL_HOOK_ENGINE</span>
              <span className="text-zinc-400">002. BRAND_VOICE_STUDIO</span>
              <span className="text-zinc-500">003. 30_DAY_PLANNER</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#666666]">
              (03) CURRENT_STATUS
            </span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#00FF41]"></div>
              <span className="text-xs font-mono font-bold text-white">LATENCY: ~480ms</span>
            </div>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
              PRECISION_RATE: 99.8%
            </p>
          </div>

          <div className="flex flex-col sm:items-end justify-center">
            <div
              onClick={() => setActiveTab('dashboard')}
              className="w-28 h-28 border border-[#333333] flex flex-col items-center justify-center rounded-full hover:bg-[#F5F5F5] hover:text-[#0A0A0A] transition-colors cursor-pointer group select-none"
            >
              <span className="text-[10px] font-black uppercase tracking-tighter text-center group-hover:scale-105 transition-transform">
                EXPLORE<br />VOLUME
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Demo Playground Section */}
      <section id="demo" className="py-20 px-6 sm:px-12 max-w-7xl mx-auto space-y-12">
        <div className="space-y-3">
          <div className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-500">
            (02) INTERACTIVE_LABORATORY
          </div>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight font-display">
            LIVE PREVIEW MATRIX
          </h2>
          <p className="text-xs text-zinc-400 max-w-xl">
            Test how the copywriting model constructs scroll-stopping hooks, multi-variant body text, and direct calls to action.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 bg-[#121212] p-6 sm:p-8 rounded-2xl border border-[#222222]">
          {/* Left Inputs */}
          <div className="lg:col-span-5 space-y-5">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
              [INPUT_PROMPT]
            </div>
            <textarea
              value={demoTopic}
              onChange={(e) => setDemoTopic(e.target.value)}
              rows={4}
              className="w-full p-4 text-xs rounded-xl border border-[#2A2A2A] bg-[#0A0A0A] text-white focus:outline-none focus:border-white leading-relaxed font-sans"
            />

            <div className="space-y-2">
              <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                CHANNEL_TARGET:
              </label>
              <div className="flex gap-2">
                {['Instagram', 'TikTok', 'LinkedIn'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setDemoPlatform(p)}
                    className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold uppercase transition-all ${
                      demoPlatform === p
                        ? 'bg-white text-black'
                        : 'bg-[#1A1A1A] text-zinc-400 hover:text-white border border-[#282828]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedTemplateSlug('instagram-post');
                setActiveTab('create');
              }}
              className="w-full py-3.5 rounded-lg bg-white hover:bg-zinc-200 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>EXECUTE IN FULL STUDIO</span>
            </button>
          </div>

          {/* Right Live Output Preview */}
          <div className="lg:col-span-7 bg-[#0A0A0A] p-6 rounded-xl border border-[#222222] space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#222222]">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                  [STRUCTURED_OUTPUT_PREVIEW]
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${demoOutput.hook}\n\n${demoOutput.content}\n\n${demoOutput.cta}\n\n${demoOutput.hashtags}`);
                    setCopiedDemo(true);
                    setTimeout(() => setCopiedDemo(false), 2000);
                  }}
                  className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-zinc-400 hover:text-white"
                >
                  {copiedDemo ? <Check className="w-3.5 h-3.5 text-[#00FF41]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedDemo ? 'COPIED' : 'COPY'}</span>
                </button>
              </div>

              {/* Hook */}
              <div className="p-3.5 rounded-lg bg-[#141414] border border-[#2A2A2A] text-xs font-bold text-white">
                "{demoOutput.hook}"
              </div>

              {/* Body */}
              <div className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {demoOutput.content}
              </div>

              {/* CTA */}
              <div className="p-3 rounded-lg bg-[#161616] border border-[#282828] text-xs font-mono text-zinc-300">
                <span className="text-white font-bold">CTA:</span> {demoOutput.cta}
              </div>

              {/* Hashtags */}
              <div className="text-xs font-mono text-zinc-500">
                {demoOutput.hashtags}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="py-20 px-6 sm:px-12 max-w-7xl mx-auto space-y-12">
        <div className="space-y-3">
          <div className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-500">
            (03) CAPABILITIES_MATRIX
          </div>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight font-display">
            HIGH-THROUGHPUT ENGINE
          </h2>
          <p className="text-xs text-zinc-400 max-w-md">
            Purpose-built copywriting modules for aggressive growth marketing teams.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="p-6 rounded-xl bg-[#121212] border border-[#222222] space-y-4 hover:border-zinc-600 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-wider">MOD_01</span>
              <h3 className="text-sm font-black uppercase tracking-tight text-white font-display">BRAND VOICE REPLICATION</h3>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Extract company tone, target persona, and forbidden terms straight from URL metadata. AI guarantees strict brand conformity.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-xl bg-[#121212] border border-[#222222] space-y-4 hover:border-zinc-600 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-wider">MOD_02</span>
              <h3 className="text-sm font-black uppercase tracking-tight text-white font-display">30-DAY CONTENT MATRIX</h3>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Synthesize 30 days of strategic campaign angles, cross-platform distribution schedules, and 1-click status pipelines.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-xl bg-[#121212] border border-[#222222] space-y-4 hover:border-zinc-600 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-wider">MOD_03</span>
              <h3 className="text-sm font-black uppercase tracking-tight text-white font-display">12-MODE NEURAL REWRITER</h3>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Refactor rough drafts into punchy hooks, high-level C-suite summaries, direct response hooks, or rapid bullet points.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-6 rounded-xl bg-[#121212] border border-[#222222] space-y-4 hover:border-zinc-600 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <MessageSquareText className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-wider">MOD_04</span>
              <h3 className="text-sm font-black uppercase tracking-tight text-white font-display">MARKETING STRATEGIST GPT</h3>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Real-time campaign consultation for funnel architecture, value propositions, high-converting headline audits, and ad reviews.
            </p>
          </div>

          {/* Card 5 */}
          <div className="p-6 rounded-xl bg-[#121212] border border-[#222222] space-y-4 hover:border-zinc-600 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Zap className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-wider">MOD_05</span>
              <h3 className="text-sm font-black uppercase tracking-tight text-white font-display">3X VARIANT GENERATION</h3>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Auto-generate 3 distinct psychological angles (Direct Benefit, Curiosity/Story, Pain Point) for each post.
            </p>
          </div>

          {/* Card 6 */}
          <div className="p-6 rounded-xl bg-[#121212] border border-[#222222] space-y-4 hover:border-zinc-600 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Globe className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-wider">MOD_06</span>
              <h3 className="text-sm font-black uppercase tracking-tight text-white font-display">MULTILINGUAL SYNTHESIS</h3>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Generate native-sounding copy across English, Polish, Spanish, German, French, and Italian with zero awkward translations.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 sm:px-12 max-w-7xl mx-auto space-y-12">
        <div className="space-y-3">
          <div className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-500">
            (04) TIERS & ACCESS
          </div>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight font-display">
            PREDICTABLE PRICING
          </h2>

          <div className="pt-2">
            <div className="inline-flex bg-[#121212] p-1 rounded-lg border border-[#222222]">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 rounded text-xs font-mono font-bold uppercase transition-all ${
                  billingCycle === 'monthly' ? 'bg-white text-black' : 'text-zinc-400'
                }`}
              >
                MONTHLY ($19/MO)
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-1.5 rounded text-xs font-mono font-bold uppercase flex items-center gap-1.5 transition-all ${
                  billingCycle === 'yearly' ? 'bg-white text-black' : 'text-zinc-400'
                }`}
              >
                <span>YEARLY ($190/YR)</span>
                <span className="bg-[#00FF41] text-black text-[9px] px-1.5 py-0.2 rounded font-black">
                  -17%
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-8 max-w-4xl">
          {/* Free Tier */}
          <div className="p-8 rounded-xl bg-[#121212] border border-[#222222] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-500">
                PLAN_01 // STARTER
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight text-white font-display">FREE TIER</h3>
              <div className="text-4xl font-black text-white font-display">$0</div>
              <p className="text-xs text-zinc-400">For individual operators and small content experiments.</p>

              <ul className="space-y-2.5 text-xs text-zinc-300 pt-2 font-mono">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-zinc-600" />
                  <span>15 generations / month</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-zinc-600" />
                  <span>1 Brand Voice profile</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-zinc-600" />
                  <span>Standard social templates</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                if (user && token) {
                  setActiveTab('dashboard');
                } else {
                  openAuthModal('register');
                }
              }}
              className="w-full py-3.5 rounded-lg bg-[#1C1C1C] hover:bg-[#282828] text-white font-mono font-bold text-xs uppercase tracking-widest border border-[#333333] transition-colors"
            >
              ROZPOCZNIJ ZA DARMO
            </button>
          </div>

          {/* Pro Tier */}
          <div className="p-8 rounded-xl bg-[#141414] border-2 border-white flex flex-col justify-between space-y-6 relative shadow-2xl">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#00FF41]">
                  PLAN_02 // FULL_ACCESS
                </div>
                <span className="text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded bg-white text-black">
                  POLECANY
                </span>
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight text-white font-display">
                {billingCycle === 'yearly' ? 'PRO ROCZNY' : 'PRO MIESIĘCZNY'}
              </h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-white font-display">
                  ${billingCycle === 'yearly' ? '190' : '19'}
                </span>
                <span className="text-xs font-mono text-zinc-400">
                  {billingCycle === 'yearly' ? '/ROK' : '/MIESIĄC'}
                </span>
              </div>
              <p className="text-xs text-zinc-400">Kompletny silnik generowania treści dla agencji, marek i twórców.</p>

              <ul className="space-y-2.5 text-xs text-zinc-200 pt-2 font-mono">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41]" />
                  <span className="font-bold">{PLAN_CONFIGS.pro_monthly.entitlements.maxGenerationsPerMonth} generacji / miesiąc</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41]" />
                  <span>Do 10 profili Brand Voice</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41]" />
                  <span className="font-bold">30-dniowy Planer Kampanii</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41]" />
                  <span>Asystent AI Marketing Strategist</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41]" />
                  <span>3 warianty psychologiczne do każdego posta</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                if (user && token) {
                  openPaywall();
                } else {
                  openAuthModal('register');
                }
              }}
              className="w-full py-4 rounded-lg bg-white hover:bg-zinc-200 text-black font-black text-xs uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>AKTYWUJ PLAN PRO</span>
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 px-6 sm:px-12 max-w-4xl mx-auto space-y-8">
        <div className="space-y-3">
          <div className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-500">
            (05) KNOWLEDGE_BASE
          </div>
          <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight font-display">
            FREQUENTLY ASKED QUESTIONS
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={idx}
                className="p-5 rounded-xl bg-[#121212] border border-[#222222] transition-colors"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left text-sm font-bold uppercase tracking-tight text-white"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <p className="text-xs text-zinc-400 mt-3 leading-relaxed animate-in fade-in duration-150">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#222222] py-12 px-6 sm:px-12 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
        <div>DESIGN AS A FUNCTIONAL ARTIFACT</div>
        <div>© {new Date().getFullYear()} STUDIO.RARE RESEARCH LAB</div>
        <div>ALL RIGHTS RESERVED</div>
      </footer>
    </div>
  );
};

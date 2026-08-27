import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  Zap,
  Layers,
  FolderKanban,
  Calendar,
  ArrowRight,
  TrendingUp,
  Clock,
  Star,
  Copy,
  Plus,
  Compass,
  Lightbulb,
  Gift,
  Dices,
  Ticket,
  Send,
  CheckCircle2,
  RotateCw,
} from 'lucide-react';

const CONTENT_ANGLES: Record<string, string[]> = {
  pl: [
    '3 błędy, które ludzie popełniają podczas próby rozwiązania [problemu] — i 1 nieintuicyjny sposób, który naprawdę działa.',
    'Dlaczego 90% osób ponosi porażkę w [dziedzinie] (i jak znaleźć się w pozostałych 10% w 30 dni).',
    'Co zrobił(a)bym dzisiaj, gdybym musiał(a) zacząć od zera z [temat] bez budżetu.',
    'Niewygodna prawda o [temat], o której eksperci rzadko mówią głośno.',
    '1 prosta zmiana nawyku, która zaoszczędziła mi 10+ godzin tygodniowo na [czynność].',
    'Przestań robić [częsty błąd]. Zamiast tego wypróbuj tę sprawdzoną metodę w 3 krokach.',
    'Oto bezpłatny framework, który stosuję do osiągania [celu] każdego dnia.',
    '5 niedocenianych narzędzi w [dziedzinie], które podwoją Twoje rezultaty w tym miesiącu.',
    'Jak przeszedłem od [stan początkowy] do [cel] bez [częsty problem/wymówka].',
    'Pytanie, które każdy [rola/klient] powinien sobie zadać przed inwestycją w [temat].',
  ],
  en: [
    '3 mistakes people make when trying to solve [problem] — and the 1 counter-intuitive fix that actually works.',
    'Why 90% of people fail at [skill/field] (and how to be in the 10% who succeed in 30 days).',
    'What I would do if I had to start over from scratch in [topic] with $0 budget.',
    'The uncomfortable truth about [industry/topic] that experts rarely talk about out loud.',
    '1 simple habit shift that saved me 10+ hours a week on [task].',
    'Stop doing [common mistake]. Try this proven 3-step system instead.',
    'Here is the exact framework I use to achieve [goal] every single day.',
    '5 underrated tools & strategies for [topic] that will double your results.',
    'How I went from [starting state] to [goal] without [common pain point].',
    'The #1 question every [role/client] must ask before investing in [topic].',
  ],
  de: [
    '3 Fehler, die Menschen beim Lösen von [Problem] machen – und die 1 Gegenmaßnahme, die wirklich funktioniert.',
    'Warum 90% der Menschen bei [Thema] scheitern (und wie Sie in 30 Tagen zu den 10% gehören).',
    'Was ich tun würde, wenn ich bei [Thema] noch einmal bei Null anfangen müsste.',
    'Die unbequeme Wahrheit über [Thema], über die Experten selten sprechen.',
    '1 einfache Gewohnheit, die mir wöchentlich 10+ Stunden bei [Aufgabe] spart.',
    'Hören Sie auf, [häufiger Fehler] zu machen. Versuchen Sie stattdessen dieses 3-Schritte-System.',
    'Hier ist das genaue Framework, das ich verwende, um [Ziel] täglich zu erreichen.',
  ],
};

export const DashboardView: React.FC = () => {
  const {
    user,
    usage,
    generations,
    projects,
    brands,
    templates,
    setActiveTab,
    setSelectedTemplateSlug,
    setActiveGeneration,
    openPaywall,
    toggleFavorite,
    showToast,
    refreshUserData,
    token,
    language,
    t,
  } = useApp();

  const [promotions, setPromotions] = useState<{
    freeProCampaign: any;
    lotteries: any[];
    airdrops: any[];
  } | null>(null);
  const [airdropCodeInput, setAirdropCodeInput] = useState('');
  const [isClaimingPro, setIsClaimingPro] = useState(false);
  const [isEnteringLottery, setIsEnteringLottery] = useState<string | null>(null);

  // Daily Content Angle state
  const angles = CONTENT_ANGLES[language] || CONTENT_ANGLES.en;
  const [angleIndex, setAngleIndex] = useState(0);
  const [isRefreshingAngle, setIsRefreshingAngle] = useState(false);

  const handleRefreshAngle = () => {
    setIsRefreshingAngle(true);
    setTimeout(() => {
      setAngleIndex((prev) => (prev + 1) % angles.length);
      setIsRefreshingAngle(false);
    }, 200);
  };

  const fetchPromotions = async () => {
    try {
      const res = await fetch('/api/v1/promotions/active', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setPromotions(data);
      }
    } catch (err) {
      console.error('Error fetching promotions:', err);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, [token]);

  const handleClaimFreePro = async () => {
    setIsClaimingPro(true);
    try {
      const res = await fetch('/api/v1/promotions/free-pro/claim', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast('🎉 Aktywowano darmowy plan PRO na 30 dni!', 'success');
        refreshUserData();
        fetchPromotions();
      } else {
        const data = await res.json();
        showToast(data.error || 'Błąd przy odbieraniu planu PRO', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsClaimingPro(false);
    }
  };

  const handleEnterLottery = async (lotteryId: string) => {
    setIsEnteringLottery(lotteryId);
    try {
      const res = await fetch(`/api/v1/promotions/lotteries/${lotteryId}/enter`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast('🎲 Pomyślnie dołączono do losowania!', 'success');
        fetchPromotions();
      } else {
        const data = await res.json();
        showToast(data.error || 'Błąd przy dołączaniu do losowania', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsEnteringLottery(null);
    }
  };

  const handleRedeemAirdrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!airdropCodeInput.trim()) return;

    try {
      const res = await fetch('/api/v1/promotions/airdrops/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: airdropCodeInput }),
      });
      if (res.ok) {
        const data = await res.json();
        showToast(`🎁 ${data.rewardMsg}`, 'success');
        setAirdropCodeInput('');
        refreshUserData();
        fetchPromotions();
      } else {
        const data = await res.json();
        showToast(data.error || 'Błąd realizacji kodu', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const recentGens = generations.slice(0, 4);

  const quickTools = [
    {
      slug: 'instagram-post',
      name: t.dashboard.tools.instagram.name,
      desc: t.dashboard.tools.instagram.desc,
      icon: '📸',
      color: 'from-pink-500/10 to-purple-500/10 border-pink-200 dark:border-pink-900/40 text-pink-700 dark:text-pink-300',
    },
    {
      slug: 'tiktok-script',
      name: t.dashboard.tools.tiktok.name,
      desc: t.dashboard.tools.tiktok.desc,
      icon: '🎬',
      color: 'from-cyan-500/10 to-blue-500/10 border-cyan-200 dark:border-cyan-900/40 text-cyan-700 dark:text-cyan-300',
    },
    {
      slug: 'linkedin-post',
      name: t.dashboard.tools.linkedin.name,
      desc: t.dashboard.tools.linkedin.desc,
      icon: '💼',
      color: 'from-blue-500/10 to-indigo-500/10 border-blue-200 dark:border-blue-900/40 text-blue-700 dark:text-blue-300',
    },
    {
      slug: 'facebook-ad',
      name: t.dashboard.tools.facebook.name,
      desc: t.dashboard.tools.facebook.desc,
      icon: '🎯',
      color: 'from-emerald-500/10 to-teal-500/10 border-emerald-200 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-300',
    },
  ];

  return (
    <div className="space-y-8 pb-16 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 text-white p-6 sm:p-8 shadow-xl shadow-blue-500/10">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md border border-white/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.dashboard.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {t.dashboard.greeting}, {user?.name || 'Creator'}!
          </h1>
          <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
            {t.dashboard.subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => {
                setSelectedTemplateSlug('instagram-post');
                setActiveTab('create');
              }}
              className="py-2.5 px-5 rounded-xl bg-white text-blue-900 font-bold text-xs shadow-md hover:bg-blue-50 active:scale-98 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>{t.dashboard.createFirstPost}</span>
            </button>
            <button
              onClick={() => setActiveTab('graphics')}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-zinc-950 font-bold text-xs shadow-md hover:brightness-110 active:scale-98 transition-all flex items-center gap-1.5"
            >
              <span>Generator Grafik AI 🖼️</span>
            </button>
            <button
              onClick={() => setActiveTab('planner')}
              className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-colors flex items-center gap-1.5"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.nav.planner}</span>
            </button>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-gradient-to-l from-indigo-400/20 to-transparent pointer-events-none" />
      </div>

      {/* Idea of the Day Card */}
      <div className="p-5 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <div className="p-2.5 rounded-xl bg-amber-500 text-white shrink-0 mt-0.5">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                {t.dashboard.ideaOfTheDay}
              </span>
              <span className="text-[10px] font-mono text-amber-700/70 dark:text-amber-400/70">
                ({(angleIndex % angles.length) + 1}/{angles.length})
              </span>
            </div>
            <p className={`text-sm text-zinc-800 dark:text-zinc-200 font-medium mt-1 transition-opacity duration-200 ${isRefreshingAngle ? 'opacity-30' : 'opacity-100'}`}>
              "{angles[angleIndex % angles.length]}"
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            onClick={handleRefreshAngle}
            title="Odśwież kąt / Refresh angle"
            className="p-2 rounded-xl bg-amber-100/70 hover:bg-amber-200/80 dark:bg-amber-900/40 dark:hover:bg-amber-800/60 text-amber-900 dark:text-amber-200 transition-all active:scale-95 flex items-center gap-1.5 text-xs font-bold"
          >
            <RotateCw className={`w-3.5 h-3.5 transition-transform duration-300 ${isRefreshingAngle ? 'rotate-180' : ''}`} />
            <span>Odśwież 🎲</span>
          </button>
          <button
            onClick={() => {
              setSelectedTemplateSlug('linkedin-post');
              setActiveTab('create');
            }}
            className="py-2 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm hover:shadow-md active:scale-98 transition-all flex items-center gap-1.5"
          >
            <span>{t.dashboard.useThisAngle}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Promocje, Kampania 50 Konto PRO & Losowania */}
      {promotions && (
        <div className="grid md:grid-cols-2 gap-4">
          {/* 50 Free Pro Campaign Card */}
          {promotions.freeProCampaign && promotions.freeProCampaign.enabled && (
            <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-900 via-zinc-900 to-slate-950 text-white border border-indigo-500/30 shadow-xl space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                    <Gift className="w-5 h-5" />
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                    Promocja Specjalna
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-300">
                  {promotions.freeProCampaign.claimedCount} / {promotions.freeProCampaign.maxUsers} KONT
                </span>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-white">
                  Darmowy Plan PRO na 30 dni!
                </h3>
                <p className="text-xs text-zinc-300 mt-1">
                  Pierwsze {promotions.freeProCampaign.maxUsers} zarejestrowanych kont po włączeniu promocji otrzymuje pełny abonament miesięczny za darmo.
                </p>
              </div>

              <div className="pt-1">
                {user?.plan === 'pro_monthly' || user?.plan === 'pro_yearly' ? (
                  <div className="py-2 px-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Masz już aktywny Plan PRO!</span>
                  </div>
                ) : (
                  <button
                    onClick={handleClaimFreePro}
                    disabled={isClaimingPro || promotions.freeProCampaign.claimedCount >= promotions.freeProCampaign.maxUsers}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {promotions.freeProCampaign.claimedCount >= promotions.freeProCampaign.maxUsers
                        ? 'Wyprzedane!'
                        : 'Odbierz Darmowy Plan PRO'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Lotteries & Airdrop Code Box */}
          <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Dices className="w-4 h-4 text-indigo-600" />
                  <span>Losowania i Zrzuty (Airdropy)</span>
                </h3>
                <span className="text-[10px] font-mono text-zinc-400 uppercase">Nagrody AI</span>
              </div>

              {promotions.lotteries && promotions.lotteries.length > 0 ? (
                <div className="space-y-2">
                  {promotions.lotteries.map((lot: any) => {
                    const hasEntered = lot.participants?.includes(user?.id);
                    return (
                      <div
                        key={lot.id}
                        className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-white">{lot.title}</div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{lot.description}</div>
                        </div>
                        <button
                          onClick={() => handleEnterLottery(lot.id)}
                          disabled={hasEntered || isEnteringLottery === lot.id}
                          className={`py-1.5 px-3 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                            hasEntered
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          }`}
                        >
                          {hasEntered ? 'Dołączono ✓' : 'Dołącz'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Brak otwartych losowań w tej chwili. Sprawdzaj regularnie!</p>
              )}
            </div>

            {/* Redeem Promo Code Input */}
            <form onSubmit={handleRedeemAirdrop} className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
              <input
                type="text"
                value={airdropCodeInput}
                onChange={(e) => setAirdropCodeInput(e.target.value.toUpperCase())}
                placeholder="Kod zrzutu / Promo code..."
                className="flex-1 py-2 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono uppercase text-zinc-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={!airdropCodeInput.trim()}
                className="py-2 px-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors shrink-0"
              >
                Odbierz
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Popular AI Tools / Quick Create */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
              {t.dashboard.popularTools}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.dashboard.popularToolsSub}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('create')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            <span>{t.dashboard.viewAllTools}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickTools.map((tool) => (
            <button
              key={tool.slug}
              onClick={() => {
                setSelectedTemplateSlug(tool.slug);
                setActiveTab('create');
              }}
              className={`text-left p-4 rounded-2xl border bg-gradient-to-br transition-all hover:shadow-md hover:-translate-y-0.5 group flex flex-col justify-between ${tool.color}`}
            >
              <div>
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">{tool.icon}</div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight">
                  {tool.name}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                  {tool.desc}
                </p>
              </div>
              <div className="mt-4 flex items-center text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-blue-600 transition-colors">
                <span>{t.dashboard.startGenerating}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Recent Generations & Active Workspace Modules */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Generations */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
              {t.dashboard.recentGenerations}
            </h2>
            <button
              onClick={() => setActiveTab('history')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {t.dashboard.viewHistory} ({generations.length})
            </button>
          </div>

          {recentGens.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                {t.dashboard.noGenerationsYet}
              </div>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                {t.dashboard.noGenerationsSub}
              </p>
              <button
                onClick={() => {
                  setSelectedTemplateSlug('instagram-post');
                  setActiveTab('create');
                }}
                className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
              >
                {t.dashboard.createFirstPost}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentGens.map((gen) => (
                <div
                  key={gen.id}
                  className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                          {gen.platform}
                        </span>
                        <span className="text-xs font-bold text-zinc-900 dark:text-white truncate max-w-xs sm:max-w-md">
                          {gen.title}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 line-clamp-2 leading-relaxed">
                        {gen.output.content}
                      </p>
                    </div>

                    <button
                      onClick={() => toggleFavorite(gen.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        gen.isFavorite
                          ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                          : 'text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                      title={gen.isFavorite ? t.dashboard.removeFavorite : t.dashboard.saveFavorite}
                    >
                      <Star className={`w-4 h-4 ${gen.isFavorite ? 'fill-amber-500' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(gen.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(gen.output.content);
                          showToast(t.generator.copied, 'success');
                        }}
                        className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1 font-medium hover:underline"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.dashboard.copy}</span>
                      </button>
                      <button
                        onClick={() => {
                          setActiveGeneration(gen);
                          setActiveTab('history');
                        }}
                        className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                      >
                        {t.dashboard.viewFullOutput}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Brand Voice & Projects Overview */}
        <div className="space-y-6">
          {/* Brand Voice Widget */}
          <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>{t.brandVoice.title}</span>
              </div>
              <button
                onClick={() => setActiveTab('brandVoice')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {t.dashboard.manage} ({brands.length})
              </button>
            </div>

            <p className="text-xs text-zinc-500 leading-relaxed">
              {t.dashboard.brandVoiceSub}
            </p>

            {brands.length === 0 ? (
              <button
                onClick={() => setActiveTab('brandVoice')}
                className="w-full py-2 px-3 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.brandVoice.createNew}</span>
              </button>
            ) : (
              <div className="space-y-2">
                {brands.slice(0, 2).map((b) => (
                  <div
                    key={b.id}
                    className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50"
                  >
                    <div className="text-xs font-bold text-zinc-900 dark:text-white">{b.name}</div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">{b.industry} • {b.tone}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Projects Widget */}
          <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                <FolderKanban className="w-4 h-4 text-indigo-600" />
                <span>{t.dashboard.myProjects}</span>
              </div>
              <button
                onClick={() => setActiveTab('projects')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {t.dashboard.view} ({projects.length})
              </button>
            </div>

            <p className="text-xs text-zinc-500 leading-relaxed">
              {t.dashboard.myProjectsSub}
            </p>

            <div className="space-y-2">
              {projects.slice(0, 2).map((prj) => (
                <div
                  key={prj.id}
                  onClick={() => setActiveTab('projects')}
                  className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 cursor-pointer hover:border-blue-400 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-white">
                    <span>{prj.name}</span>
                    <span className="text-[10px] text-zinc-400 font-normal">{prj.generationCount || 0} {t.dashboard.items}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CheckCircle2,
  X,
  Zap,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Star,
} from 'lucide-react';
import { PLAN_CONFIGS } from '../server/plans';

export const PaywallModal: React.FC = () => {
  const { isPaywallOpen, closePaywall, upgradePlan, restorePurchases, user, t } = useApp();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isPaywallOpen) return null;

  const proConfig = billingCycle === 'yearly' ? PLAN_CONFIGS.pro_yearly : PLAN_CONFIGS.pro_monthly;
  const currentPlan = user?.plan || 'free';

  const handleUpgrade = async () => {
    setIsProcessing(true);
    const targetPlan = billingCycle === 'yearly' ? 'pro_yearly' : 'pro_monthly';
    await upgradePlan(targetPlan);
    setIsProcessing(false);
  };

  const handleRestore = async () => {
    setIsProcessing(true);
    await restorePurchases();
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="bg-[#0D0D0D] rounded-2xl shadow-2xl border border-[#262626] max-w-2xl w-full p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto text-[#F5F5F5]">
        {/* Close Button */}
        <button
          onClick={closePaywall}
          className="absolute top-5 right-5 p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-[#1A1A1A] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#1A1A1A] text-zinc-300 border border-[#2A2A2A] font-mono text-[10px] uppercase tracking-widest">
            <div className="w-2 h-2 rounded-full bg-[#00FF41]"></div>
            <span>{t.paywall.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight font-display">
            {t.paywall.title}
          </h2>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            {t.paywall.subtitle}
          </p>
        </div>

        {/* Billing Cycle Switcher */}
        <div className="flex items-center justify-center mt-6">
          <div className="bg-[#141414] p-1 rounded-lg flex items-center border border-[#282828]">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded text-xs font-mono font-bold uppercase transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.paywall.monthly}
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-1.5 rounded text-xs font-mono font-bold uppercase flex items-center gap-1.5 transition-all ${
                billingCycle === 'yearly'
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span>{t.paywall.yearly}</span>
              <span className="bg-[#00FF41] text-black text-[9px] px-1.5 py-0.2 rounded font-black">
                -17%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Comparison Card */}
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          {/* Free Starter */}
          <div className="p-5 rounded-xl border border-[#222222] bg-[#121212] flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-wider">PLAN_01</span>
                {currentPlan === 'free' && (
                  <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#222222] text-zinc-300">
                    {t.paywall.currentBadge}
                  </span>
                )}
              </div>
              <h3 className="text-base font-black uppercase text-white font-display mt-1">{t.paywall.starterTitle}</h3>
              <div className="mt-2 text-3xl font-black text-white font-display">{t.paywall.starterPrice}</div>
              <p className="text-xs text-zinc-400 mt-1">{t.paywall.starterDesc}</p>

              <ul className="mt-4 space-y-2 text-xs font-mono text-zinc-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-zinc-600 shrink-0" />
                  <span>{t.pricing.features.generationsFree}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-zinc-600 shrink-0" />
                  <span>{t.pricing.features.brandVoicesFree}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-zinc-600 shrink-0" />
                  <span>{t.pricing.features.modelsFree}</span>
                </li>
                <li className="flex items-center gap-2 text-zinc-600 line-through">
                  <span>{t.pricing.features.plannerFree}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Pro Plan */}
          <div className="p-5 rounded-xl border-2 border-white bg-[#161616] relative flex flex-col justify-between shadow-2xl">
            <div className="absolute -top-3 right-4 bg-white text-black text-[9px] font-mono font-black uppercase px-2.5 py-0.5 rounded shadow-sm flex items-center gap-1">
              <Star className="w-3 h-3 fill-black" />
              {t.paywall.recommendedBadge}
            </div>

            <div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold uppercase text-[#00FF41] tracking-wider">PLAN_02</span>
                {(currentPlan === 'pro_monthly' || currentPlan === 'pro_yearly') && (
                  <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#00FF41] text-black">
                    {t.paywall.activeBadge}
                  </span>
                )}
              </div>
              <h3 className="text-base font-black uppercase text-white font-display mt-1">
                {t.paywall.proTitle}
              </h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-black text-white font-display">
                  ${billingCycle === 'yearly' ? '190' : '19'}
                </span>
                <span className="text-xs font-mono text-zinc-400">
                  {billingCycle === 'yearly' ? t.paywall.yearly : t.paywall.monthly}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                {t.paywall.proDesc}
              </p>

              <ul className="mt-4 space-y-2 text-xs font-mono text-zinc-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41] shrink-0" />
                  <span className="font-bold">{proConfig.entitlements.maxGenerationsPerMonth} {t.pricing.features.generationsProMonthly}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41] shrink-0" />
                  <span>{t.pricing.features.brandVoicesPro}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41] shrink-0" />
                  <span className="font-bold">{t.pricing.features.plannerPro}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41] shrink-0" />
                  <span>{t.pricing.features.modelsPro}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00FF41] shrink-0" />
                  <span>{t.pricing.features.export}</span>
                </li>
              </ul>
            </div>

            <button
              onClick={handleUpgrade}
              disabled={isProcessing}
              className="w-full mt-5 py-3 px-4 rounded-lg bg-white hover:bg-zinc-200 text-black font-black text-xs uppercase tracking-widest shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isProcessing ? t.paywall.processing : t.paywall.activateBtn}</span>
            </button>
          </div>
        </div>

        {/* Footer & Restore purchases */}
        <div className="mt-6 pt-4 border-t border-[#222222] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-zinc-500">
          <button
            onClick={handleRestore}
            disabled={isProcessing}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors uppercase text-[11px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.paywall.restore}</span>
          </button>

          <div className="flex items-center gap-4 text-[10px] text-zinc-400 uppercase">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00FF41]" />
              {t.paywall.encryption}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

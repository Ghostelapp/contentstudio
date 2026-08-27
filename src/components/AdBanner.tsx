import React, { useEffect, useState } from 'react';
import { ExternalLink, Sparkles, X } from 'lucide-react';
import { AdBannerPlacement } from '../types';

interface AdBannerProps {
  placementKey: 'headerBanner' | 'sidebarBanner' | 'feedBanner' | 'bottomFloating';
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ placementKey, className = '' }) => {
  const [adConfig, setAdConfig] = useState<{
    enabled: boolean;
    adSenseClientId?: string;
    placement?: AdBannerPlacement;
  } | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchAds = async () => {
      try {
        const token = localStorage.getItem('ai_studio_token');
        const res = await fetch('/api/v1/ads/settings', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            if (data.enabled && data.placements?.[placementKey]?.enabled) {
              setAdConfig({
                enabled: true,
                adSenseClientId: data.adSenseClientId,
                placement: data.placements[placementKey],
              });

              // Track impression
              fetch('/api/v1/ads/track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ placementKey, type: 'impression' }),
              }).catch(() => {});
            } else {
              setAdConfig({ enabled: false });
            }
          }
        }
      } catch (err) {
        if (isMounted) setAdConfig({ enabled: false });
      }
    };

    fetchAds();
    return () => {
      isMounted = false;
    };
  }, [placementKey]);

  if (!adConfig || !adConfig.enabled || !adConfig.placement || !adConfig.placement.enabled || isDismissed) {
    return null;
  }

  const p = adConfig.placement;

  const handleClick = () => {
    fetch('/api/v1/ads/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ placementKey, type: 'click' }),
    }).catch(() => {});
  };

  // Google AdSense render placeholder / script injector
  if (p.type === 'adsense') {
    return (
      <div className={`p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-center ${className}`}>
        <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">REKLAMA ADSENSE</div>
        <div className="min-h-[90px] flex flex-col items-center justify-center p-3 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950">
          <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            AdSense Slot: <span className="font-mono text-indigo-500">{p.adSenseSlot || 'default-slot'}</span>
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">Client ID: {adConfig.adSenseClientId || 'ca-pub-XXXXXXXX'}</p>
        </div>
      </div>
    );
  }

  // Custom HTML embed
  if (p.type === 'custom_html' && p.customHtml) {
    return (
      <div
        className={`p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 ${className}`}
        dangerouslySetInnerHTML={{ __html: p.customHtml }}
      />
    );
  }

  // Default Image / Custom Banner Card
  if (placementKey === 'bottomFloating') {
    return (
      <div className="fixed bottom-4 right-4 z-40 max-w-sm w-full p-4 rounded-2xl bg-gradient-to-r from-indigo-900 via-zinc-900 to-black text-white shadow-2xl border border-indigo-500/30 animate-in slide-in-from-bottom duration-300">
        <button
          onClick={() => setIsDismissed(true)}
          className="absolute top-2 right-2 p-1 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/40 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                {p.badgeText || 'Sponsorowane'}
              </span>
            </div>
            <h4 className="text-xs font-bold text-white">{p.headline || 'Pobierz Bonusowe Generacje'}</h4>
            {p.tagline && <p className="text-[11px] text-zinc-300">{p.tagline}</p>}
            {p.targetUrl && (
              <a
                href={p.targetUrl}
                onClick={handleClick}
                target={p.targetUrl.startsWith('http') ? '_blank' : '_self'}
                rel="noreferrer"
                className="inline-flex items-center gap-1 mt-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 underline"
              >
                <span>Sprawdź szczegóły</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`group relative overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all ${className}`}>
      <a
        href={p.targetUrl || '#'}
        onClick={handleClick}
        target={p.targetUrl?.startsWith('http') ? '_blank' : '_self'}
        rel="noreferrer"
        className="block p-4 flex flex-col sm:flex-row items-center gap-4"
      >
        {p.imageUrl && (
          <img
            src={p.imageUrl}
            alt={p.altText || 'Sponsor'}
            referrerPolicy="no-referrer"
            className="w-full sm:w-28 h-20 object-cover rounded-xl shrink-0 group-hover:scale-105 transition-transform duration-300"
          />
        )}
        <div className="flex-1 space-y-1 text-left">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 uppercase">
              {p.badgeText || 'Reklama'}
            </span>
          </div>
          <h4 className="text-sm font-bold text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {p.headline || 'Promocja'}
          </h4>
          {p.tagline && <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">{p.tagline}</p>}
        </div>
        <div className="shrink-0 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          <span>Sprawdź</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </div>
      </a>
    </div>
  );
};

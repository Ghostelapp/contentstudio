import React from 'react';
import {
  Sparkles,
  TrendingUp,
  Flame,
  Search,
  Mail,
  FileText,
  Video,
  Share2,
  CheckCircle2,
  Zap,
  Globe,
  Award,
  Layers,
  BarChart3,
  Target,
  MessageSquare,
  Shield,
  Activity,
} from 'lucide-react';

export type PlatformType =
  | 'instagram'
  | 'tiktok'
  | 'linkedin'
  | 'youtube'
  | 'twitter'
  | 'x'
  | 'facebook'
  | 'pinterest'
  | 'email'
  | 'newsletter'
  | 'blog'
  | 'threads'
  | 'reddit'
  | 'google_ads'
  | 'meta_ads';

interface PlatformGraphicProps {
  platform: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  className?: string;
}

export const PlatformGraphic: React.FC<PlatformGraphicProps> = ({
  platform,
  size = 'sm',
  showLabel = false,
  className = '',
}) => {
  const p = (platform || '').toLowerCase().trim();

  const iconSizes = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8',
  };

  const containerSizes = {
    xs: 'w-5 h-5 rounded-md text-[10px]',
    sm: 'w-6 h-6 rounded-lg text-xs',
    md: 'w-8 h-8 rounded-xl text-sm',
    lg: 'w-10 h-10 rounded-2xl text-base',
    xl: 'w-12 h-12 rounded-2xl text-lg',
  };

  const getPlatformDetails = () => {
    switch (p) {
      case 'instagram':
        return {
          name: 'Instagram',
          bg: 'bg-gradient-to-tr from-[#fd5949] via-[#d6249f] to-[#285AEB]',
          color: 'text-white',
          svg: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconSizes[size]}>
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
          ),
        };
      case 'tiktok':
        return {
          name: 'TikTok',
          bg: 'bg-black text-[#00f2fe]',
          color: 'text-white',
          svg: (
            <svg viewBox="0 0 24 24" fill="currentColor" className={iconSizes[size]}>
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.86 4.43V10.7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-2.04-2.13z" />
            </svg>
          ),
        };
      case 'linkedin':
        return {
          name: 'LinkedIn',
          bg: 'bg-[#0A66C2]',
          color: 'text-white',
          svg: (
            <svg viewBox="0 0 24 24" fill="currentColor" className={iconSizes[size]}>
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.6a1.64 1.64 0 0 0-1.64 1.64c0 .9.74 1.64 1.64 1.64a1.64 1.64 0 0 0 1.64-1.64c0-.9-.74-1.64-1.64-1.64z" />
            </svg>
          ),
        };
      case 'youtube':
        return {
          name: 'YouTube',
          bg: 'bg-[#FF0000]',
          color: 'text-white',
          svg: (
            <svg viewBox="0 0 24 24" fill="currentColor" className={iconSizes[size]}>
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
          ),
        };
      case 'twitter':
      case 'x':
        return {
          name: 'X (Twitter)',
          bg: 'bg-black text-white border border-zinc-700',
          color: 'text-white',
          svg: (
            <svg viewBox="0 0 24 24" fill="currentColor" className={iconSizes[size]}>
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          ),
        };
      case 'facebook':
        return {
          name: 'Facebook',
          bg: 'bg-[#1877F2]',
          color: 'text-white',
          svg: (
            <svg viewBox="0 0 24 24" fill="currentColor" className={iconSizes[size]}>
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
          ),
        };
      case 'email':
      case 'newsletter':
        return {
          name: 'Newsletter',
          bg: 'bg-emerald-600',
          color: 'text-white',
          svg: <Mail className={iconSizes[size]} />,
        };
      case 'blog':
      case 'seo':
      case 'article':
        return {
          name: 'Blog / SEO',
          bg: 'bg-violet-600',
          color: 'text-white',
          svg: <FileText className={iconSizes[size]} />,
        };
      case 'pinterest':
        return {
          name: 'Pinterest',
          bg: 'bg-[#E60023]',
          color: 'text-white',
          svg: (
            <svg viewBox="0 0 24 24" fill="currentColor" className={iconSizes[size]}>
              <path d="M12 0a12 12 0 0 0-4.37 23.17c-.07-.94-.13-2.39.03-3.42l1.08-4.57s-.27-.55-.27-1.37c0-1.28.74-2.24 1.67-2.24.78 0 1.16.59 1.16 1.3 0 .79-.5 1.98-.77 3.08-.22.92.46 1.67 1.37 1.67 1.64 0 2.9-1.73 2.9-4.23 0-2.2-1.58-3.75-3.85-3.75-2.63 0-4.17 1.97-4.17 4.01 0 .79.3 1.64.68 2.11a.3.3 0 0 1 .07.29c-.08.33-.26 1.05-.3 1.2-.05.2-.16.24-.37.15-1.38-.64-2.24-2.65-2.24-4.27 0-3.47 2.52-6.66 7.28-6.66 3.82 0 6.79 2.73 6.79 6.37 0 3.8-2.39 6.85-5.71 6.85-1.12 0-2.17-.58-2.53-1.26l-.69 2.63c-.25.96-.92 2.16-1.37 2.89A12 12 0 1 0 12 0z" />
            </svg>
          ),
        };
      default:
        return {
          name: platform,
          bg: 'bg-zinc-700',
          color: 'text-white',
          svg: <Globe className={iconSizes[size]} />,
        };
    }
  };

  const details = getPlatformDetails();

  return (
    <span className={`inline-flex items-center gap-1.5 align-middle ${className}`}>
      <span
        className={`flex items-center justify-center shrink-0 shadow-xs ${details.bg} ${details.color} ${containerSizes[size]}`}
      >
        {details.svg}
      </span>
      {showLabel && (
        <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
          {details.name}
        </span>
      )}
    </span>
  );
};

// Visual Gauge for Neuromarketing / Readability Score
export const ScoreMeter: React.FC<{ score: number; max?: number; label: string; unit?: string }> = ({
  score,
  max = 100,
  label,
  unit = '%',
}) => {
  const pct = Math.min(100, Math.max(0, Math.round((score / max) * 100)));
  const getColor = () => {
    if (pct >= 85) return 'from-[#00FF41] to-emerald-400 text-[#00FF41]';
    if (pct >= 70) return 'from-blue-500 to-indigo-400 text-blue-400';
    if (pct >= 50) return 'from-amber-400 to-yellow-400 text-amber-400';
    return 'from-rose-500 to-pink-500 text-rose-400';
  };

  return (
    <div className="bg-[#111111] border border-[#222222] p-3 rounded-xl">
      <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
        <span className="text-zinc-400 uppercase tracking-wider text-[10px]">{label}</span>
        <span className="font-bold text-white">
          {score}
          <span className="text-zinc-500 text-[10px]">{unit}</span>
        </span>
      </div>
      <div className="w-full h-2 bg-[#1C1C1C] rounded-full overflow-hidden border border-[#2A2A2A]">
        <div
          className={`h-full bg-gradient-to-r ${getColor()} rounded-full transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

// Visual Feature Flag Badge
export const FeatureFlagBadge: React.FC<{ flagKey: string; enabled: boolean; onToggle?: () => void }> = ({
  flagKey,
  enabled,
  onToggle,
}) => {
  return (
    <div
      onClick={onToggle}
      className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
        enabled
          ? 'bg-[#151515] border-[#00FF41]/40 text-white shadow-[0_0_15px_rgba(0,255,65,0.08)]'
          : 'bg-[#0A0A0A] border-[#222222] text-zinc-500 hover:border-[#333333]'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
            enabled ? 'bg-[#00FF41] text-black shadow-xs' : 'bg-[#1C1C1C] text-zinc-600'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
        </div>
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-white">
            {flagKey.replace(/_/g, ' ')}
          </div>
          <div className="font-mono text-[9px] text-zinc-500">
            FLAG_STATUS: {enabled ? 'ENABLED' : 'DISABLED'}
          </div>
        </div>
      </div>

      <div
        className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
          enabled ? 'bg-[#00FF41]' : 'bg-[#222222]'
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-4 bg-black' : 'translate-x-0'
          }`}
        />
      </div>
    </div>
  );
};

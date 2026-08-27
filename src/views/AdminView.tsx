import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { FlagIcon } from '../components/FlagIcon';
import { FeatureFlagBadge, PlatformGraphic } from '../components/VisualGraphics';
import {
  ShieldAlert,
  Users,
  DollarSign,
  TrendingUp,
  Activity,
  Cpu,
  RefreshCw,
  Edit,
  Trash2,
  CheckCircle2,
  Sliders,
  Sparkles,
  Zap,
  Globe,
  Radio,
  Clock,
  Server,
  HardDrive,
  BarChart3,
  Layers,
  ArrowUpRight,
  Gauge,
  Terminal,
  Check,
  AlertTriangle,
  Play,
  Pause,
  Gift,
  Megaphone,
  LifeBuoy,
  Dices,
  Send,
  Plus,
  Ticket,
  Monitor,
} from 'lucide-react';
import { AdminStats, PlanType, User } from '../types';

export const AdminView: React.FC = () => {
  const { token, showToast, t } = useApp();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [featureFlags, setFeatureFlags] = useState<Record<string, boolean>>({
    AI_IMAGES: true,
    CONTENT_PLANNER: true,
    AI_CHAT: true,
    URL_WEBSITE_ANALYSIS: true,
    REFERRAL_BONUSES: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveAutoRefresh, setIsLiveAutoRefresh] = useState(true);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState<'overview' | 'telemetry' | 'feed' | 'users' | 'flags' | 'promotions' | 'ads' | 'broadcasts' | 'support'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | 'free' | 'pro_monthly' | 'pro_yearly'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');

  // Admin Promotions State
  const [freeProConfig, setFreeProConfig] = useState<{ enabled: boolean; maxUsers: number; claimedCount: number }>({
    enabled: true,
    maxUsers: 50,
    claimedCount: 0,
  });
  const [lotteries, setLotteries] = useState<any[]>([]);
  const [airdrops, setAirdrops] = useState<any[]>([]);
  const [newLotteryTitle, setNewLotteryTitle] = useState('');
  const [newLotteryDesc, setNewLotteryDesc] = useState('');
  const [newAirdropCode, setNewAirdropCode] = useState('');
  const [newAirdropRewardMsg, setNewAirdropRewardMsg] = useState('');
  const [newAirdropGenerations, setNewAirdropGenerations] = useState(50);

  // Admin Ads State
  const [adsSettings, setAdsSettings] = useState<{
    enabled: boolean;
    adSenseClientId: string;
    placements: Record<string, any>;
    metrics: Record<string, { impressions: number; clicks: number }>;
  }>({
    enabled: true,
    adSenseClientId: 'ca-pub-1234567890123456',
    placements: {
      headerBanner: { enabled: true, type: 'banner', headline: 'Sponsorowane: Oficjalny Partner AI', targetUrl: 'https://example.com' },
      sidebarBanner: { enabled: false, type: 'adsense', adSenseSlot: 'sidebar-123' },
      feedBanner: { enabled: true, type: 'banner', headline: 'Odbierz dodatkowe 100 generacji AI', tagline: 'Abonament Pro z rabatem -30%', targetUrl: '/pricing' },
      bottomFloating: { enabled: true, type: 'banner', headline: 'Specjalny Airdrop dla Twórców', badgeText: 'Bonus', targetUrl: '#' },
    },
    metrics: {},
  });

  // Admin Broadcasts State
  const [broadcasts, setBroadcasts] = useState<any[]>([]);
  const [newBcTitle, setNewBcTitle] = useState('');
  const [newBcMessage, setNewBcMessage] = useState('');
  const [newBcSeverity, setNewBcSeverity] = useState<'info' | 'warning' | 'urgent' | 'promo'>('info');
  const [newBcActionText, setNewBcActionText] = useState('');
  const [newBcActionUrl, setNewBcActionUrl] = useState('');
  const [newBcAsBanner, setNewBcAsBanner] = useState(true);
  const [newBcAsModal, setNewBcAsModal] = useState(false);

  // Admin Support Desk State
  const [adminSupportTickets, setAdminSupportTickets] = useState<any[]>([]);
  const [selectedAdminTicket, setSelectedAdminTicket] = useState<any | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');

  const autoRefreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchAdminData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [metricsRes, usersRes, flagsRes, promosRes, adsRes, bcRes, supportRes] = await Promise.all([
        fetch('/api/v1/admin/metrics', { headers }),
        fetch('/api/v1/admin/users', { headers }),
        fetch('/api/v1/admin/feature-flags', { headers }),
        fetch('/api/v1/admin/promotions', { headers }),
        fetch('/api/v1/admin/ads', { headers }),
        fetch('/api/v1/admin/broadcasts', { headers }),
        fetch('/api/v1/admin/support/tickets', { headers }),
      ]);

      if (metricsRes.ok) {
        const m = await metricsRes.json();
        const rawStats = m.stats || m.metrics;
        if (rawStats) {
          setStats(rawStats);
        }
      }
      if (usersRes.ok) {
        const u = await usersRes.json();
        setUsers(u.users || []);
      }
      if (flagsRes.ok) {
        const f = await flagsRes.json();
        if (f.flags && typeof f.flags === 'object') {
          setFeatureFlags(f.flags);
        } else if (Array.isArray(f.featureFlags)) {
          const rec: Record<string, boolean> = {};
          f.featureFlags.forEach((item: any) => {
            if (item && item.key) rec[item.key] = !!item.enabled;
          });
          setFeatureFlags(rec);
        }
      }
      if (promosRes.ok) {
        const pr = await promosRes.json();
        if (pr.freeProCampaign) setFreeProConfig(pr.freeProCampaign);
        if (pr.lotteries) setLotteries(pr.lotteries);
        if (pr.airdrops) setAirdrops(pr.airdrops);
      }
      if (adsRes.ok) {
        const ad = await adsRes.json();
        setAdsSettings(ad);
      }
      if (bcRes.ok) {
        const bc = await bcRes.json();
        setBroadcasts(bc.broadcasts || []);
      }
      if (supportRes.ok) {
        const sp = await supportRes.json();
        setAdminSupportTickets(sp.tickets || []);
      }
      setLastRefreshedAt(new Date());
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Real-time polling effect
  useEffect(() => {
    if (isLiveAutoRefresh) {
      autoRefreshTimerRef.current = setInterval(() => {
        fetchAdminData(true);
      }, 3000);
    } else if (autoRefreshTimerRef.current) {
      clearInterval(autoRefreshTimerRef.current);
    }

    return () => {
      if (autoRefreshTimerRef.current) {
        clearInterval(autoRefreshTimerRef.current);
      }
    };
  }, [isLiveAutoRefresh, token]);

  const handleUpdateUserPlan = async (userId: string, plan: PlanType) => {
    try {
      const res = await fetch(`/api/v1/admin/users/${userId}/plan`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan }),
      });
      if (res.ok) {
        showToast(`User plan updated to ${plan.toUpperCase()}`, 'success');
        fetchAdminData(true);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    if (!window.confirm(t.admin.deleteUserConfirm.replace('{email}', userEmail))) {
      return;
    }
    try {
      const res = await fetch(`/api/v1/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast(`Konto ${userEmail} zostało usunięte`, 'success');
        fetchAdminData(true);
      } else {
        const data = await res.json();
        showToast(data.error || 'Nie udało się usunąć konta', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleFlag = async (flagKey: string) => {
    const updatedFlags = { ...featureFlags, [flagKey]: !featureFlags[flagKey] };
    setFeatureFlags(updatedFlags);
    try {
      await fetch('/api/v1/admin/feature-flags', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ flags: updatedFlags }),
      });
      showToast(`Flag "${flagKey}" updated`, 'info');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Promotion Admin Handlers
  const handleSaveFreeProCampaign = async (enabled: boolean, maxUsers: number) => {
    try {
      const res = await fetch('/api/v1/admin/promotions/free-pro-campaign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ enabled, maxUsers }),
      });
      if (res.ok) {
        showToast('Zapisano ustawienia kampanii 50 Darmowych Kont PRO!', 'success');
        fetchAdminData(true);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateLottery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLotteryTitle.trim()) return;
    try {
      const res = await fetch('/api/v1/admin/lotteries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: newLotteryTitle, description: newLotteryDesc }),
      });
      if (res.ok) {
        showToast('Utworzono nowe losowanie!', 'success');
        setNewLotteryTitle('');
        setNewLotteryDesc('');
        fetchAdminData(true);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDrawLotteryWinner = async (lotteryId: string) => {
    try {
      const res = await fetch(`/api/v1/admin/lotteries/${lotteryId}/draw`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        showToast(`🎲 Wyłoniono zwycięzcę: ${data.winnerEmail || data.winnerId}`, 'success');
        fetchAdminData(true);
      } else {
        const data = await res.json();
        showToast(data.error || 'Błąd przy losowaniu', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateAirdrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAirdropCode.trim()) return;
    try {
      const res = await fetch('/api/v1/admin/airdrops', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: newAirdropCode.toUpperCase(),
          rewardMsg: newAirdropRewardMsg || `Otrzymujesz +${newAirdropGenerations} darmowych generacji AI!`,
          bonusGenerations: newAirdropGenerations,
        }),
      });
      if (res.ok) {
        showToast('Utworzono nowy kod airdropu!', 'success');
        setNewAirdropCode('');
        setNewAirdropRewardMsg('');
        fetchAdminData(true);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Ads Admin Handlers
  const handleSaveAdsSettings = async (updated: any) => {
    setAdsSettings(updated);
    try {
      const res = await fetch('/api/v1/admin/ads', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        showToast('Zapisano konfig modułu reklam!', 'success');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Broadcast Handlers
  const handleCreateBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBcTitle.trim() || !newBcMessage.trim()) return;
    try {
      const res = await fetch('/api/v1/admin/broadcasts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newBcTitle,
          message: newBcMessage,
          severity: newBcSeverity,
          actionText: newBcActionText,
          actionUrl: newBcActionUrl,
          showAsBanner: newBcAsBanner,
          showAsModal: newBcAsModal,
        }),
      });
      if (res.ok) {
        showToast('Wysłano komunikat do wszystkich użytkowników!', 'success');
        setNewBcTitle('');
        setNewBcMessage('');
        setNewBcActionText('');
        setNewBcActionUrl('');
        fetchAdminData(true);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Support Reply Handler
  const handleSendAdminSupportReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdminTicket || !adminReplyText.trim()) return;
    try {
      const res = await fetch(`/api/v1/admin/support/tickets/${selectedAdminTicket.id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: adminReplyText,
          status: 'waiting_user',
        }),
      });
      if (res.ok) {
        showToast('Wysłano odpowiedź agenta wsparcia!', 'success');
        setAdminReplyText('');
        fetchAdminData(true);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (planFilter !== 'all' && u.plan !== planFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.plan && u.plan.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Real-time Header with Live Pulse */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-indigo-600" />
              <span>Real-Time Admin & Telemetry Center</span>
            </h1>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <span className={`w-2 h-2 rounded-full ${isLiveAutoRefresh ? 'bg-emerald-500 animate-ping' : 'bg-zinc-400'}`} />
              <span>{isLiveAutoRefresh ? 'LIVE STREAMING' : 'PAUSED'}</span>
            </div>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-3">
            <span>Server Uptime: <strong>{stats?.liveSystem?.uptimeFormatted || 'Active'}</strong></span>
            <span>•</span>
            <span>Last Sync: {lastRefreshedAt.toLocaleTimeString()}</span>
            <span>•</span>
            <span>Latency: <strong>{stats?.liveSystem?.avgLatencyMs || 24}ms</strong></span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLiveAutoRefresh(!isLiveAutoRefresh)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              isLiveAutoRefresh
                ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
            title="Toggle 3s live polling"
          >
            {isLiveAutoRefresh ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isLiveAutoRefresh ? 'Auto 3s: ON' : 'Auto 3s: OFF'}</span>
          </button>

          <button
            onClick={() => fetchAdminData()}
            className="py-2 px-3.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-100 flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Now</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* MRR & ARR */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Real-Time MRR
            </span>
            <div className="w-7 h-7 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            ${stats ? stats.mrr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              ARR: ${stats ? stats.arr.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
            </span>
            <span className="text-zinc-400">{stats?.paidUsers || 0} Paid Accounts</span>
          </div>
        </div>

        {/* Registered Users */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Active Users
            </span>
            <div className="w-7 h-7 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            {stats ? stats.totalUsers : users.length}
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-blue-600 dark:text-blue-400 font-bold">
              {stats?.activeUsersToday || 1} Active Today
            </span>
            <span className="text-zinc-400">{stats?.freeUsers || 0} Free Tier</span>
          </div>
        </div>

        {/* AI Generations Total */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Total AI Content
            </span>
            <div className="w-7 h-7 rounded-xl bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-600">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            {stats ? stats.totalGenerations : '0'}
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-amber-600 dark:text-amber-400 font-bold">
              +{stats?.totalGenerationsToday || 0} Today
            </span>
            <span className="text-zinc-400">{stats?.totalBrands || 1} Brands • {stats?.totalProjects || 1} Prj</span>
          </div>
        </div>

        {/* Gemini Token Cost & Consumption */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              AI Token API Cost
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-50 dark:bg-purple-950 flex items-center justify-center text-purple-600">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            ${stats ? stats.totalAiSpendUsd.toFixed(4) : '0.0000'}
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-purple-600 dark:text-purple-400 font-bold">
              {stats ? (stats.totalTokensUsed / 1000).toFixed(1) : '0.0'}k Tokens
            </span>
            <span className="text-zinc-400">${stats?.aiSpendToday.toFixed(4) || '0.0000'} today</span>
          </div>
        </div>
      </div>

      {/* Live System Engine & Performance Telemetry Ribbon */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-zinc-900 to-zinc-950 text-white border border-zinc-800 shadow-md">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-semibold">
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              <span>Heap Memory (RAM)</span>
            </div>
            <div className="text-lg font-bold">
              {stats?.liveSystem?.memoryUsage ? `${stats.liveSystem.memoryUsage.heapUsedMb} MB` : '38.4 MB'}
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-blue-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(10, stats?.liveSystem?.memoryUsage?.heapUsedPercent || 35))}%` }}
              />
            </div>
            <div className="text-[10px] text-zinc-400">
              Allocated: {stats?.liveSystem?.memoryUsage?.heapTotalMb || 64} MB (RSS: {stats?.liveSystem?.memoryUsage?.rssMb || 85} MB)
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-semibold">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              <span>Throughput & Latency</span>
            </div>
            <div className="text-lg font-bold">
              {stats?.liveSystem?.avgLatencyMs || 24} ms <span className="text-xs font-normal text-zinc-400">avg</span>
            </div>
            <div className="text-[10px] text-emerald-400 font-semibold">
              p95: {stats?.liveSystem?.p95LatencyMs || 45} ms • {stats?.liveSystem?.requestsPerMinute || 0} req/min
            </div>
            <div className="text-[10px] text-zinc-400">
              Total Served: <strong>{stats?.liveSystem?.totalRequestsServed || 12}</strong> HTTP calls
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-semibold">
              <Server className="w-3.5 h-3.5 text-purple-400" />
              <span>Gemini Engine Cluster</span>
            </div>
            <div className="text-lg font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 text-sm">Operational</span>
            </div>
            <div className="text-[10px] text-zinc-400">
              Node: <strong>{stats?.liveSystem?.nodeVersion || 'v20.x'}</strong> (Express ESM + Vite)
            </div>
            <div className="text-[10px] text-zinc-400">
              Active concurrent: <strong>{stats?.liveSystem?.activeRequestsCount || 0}</strong>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-semibold">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              <span>Funnel Conversion</span>
            </div>
            <div className="text-lg font-bold">
              {stats ? `${stats.conversionRate}%` : '0%'}
            </div>
            <div className="text-[10px] text-amber-300 font-semibold">
              {stats?.funnel?.signups || 0} Signups → {stats?.paidUsers || 0} Subscribers
            </div>
            <div className="text-[10px] text-zinc-400">
              Avg Spend/User: ${stats?.avgCostPerUser ? stats.avgCostPerUser.toFixed(4) : '0.0000'}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>{t.admin.tabs.overview}</span>
        </button>

        <button
          onClick={() => setActiveTab('promotions')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'promotions'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Gift className="w-4 h-4 text-amber-500" />
          <span>{t.admin.tabs.promotions}</span>
        </button>

        <button
          onClick={() => setActiveTab('ads')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'ads'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Monitor className="w-4 h-4 text-blue-500" />
          <span>{t.admin.tabs.ads}</span>
        </button>

        <button
          onClick={() => setActiveTab('broadcasts')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'broadcasts'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Megaphone className="w-4 h-4 text-purple-500" />
          <span>{t.admin.tabs.broadcasts}</span>
        </button>

        <button
          onClick={() => setActiveTab('support')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'support'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <LifeBuoy className="w-4 h-4 text-emerald-500" />
          <span>{t.admin.tabs.support} ({adminSupportTickets.filter((t: any) => t.status === 'open').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('feed')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'feed'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Radio className="w-4 h-4 text-emerald-500" />
          <span>{t.admin.tabs.feed} ({stats?.liveActivityFeed?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t.admin.tabs.users} ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('flags')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'flags'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>{t.admin.tabs.flags}</span>
        </button>
      </div>

      {/* TAB 1: Real-Time Analytics & Distributions */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Platform Distribution */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Omnichannel Platform Share</span>
              </h2>
              <span className="text-[11px] text-zinc-400 font-mono">
                {stats?.totalGenerations || 0} Total Records
              </span>
            </div>

            <div className="space-y-3">
              {stats?.platformBreakdown && stats.platformBreakdown.length > 0 ? (
                stats.platformBreakdown.map((item) => (
                  <div key={item.platform} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                        <PlatformGraphic platform={item.platform.toLowerCase()} size="xs" />
                        <span className="capitalize">{item.platform}</span>
                      </span>
                      <span className="text-zinc-500 font-mono">
                        {item.count} posts ({item.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-zinc-400 py-4 text-center">No platform generations recorded yet</div>
              )}
            </div>
          </div>

          {/* Model Breakdown & Cost */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-purple-600" />
                <span>Gemini Models Consumption & Cost</span>
              </h2>
              <span className="text-[11px] text-zinc-400 font-mono">
                ${stats?.totalAiSpendUsd.toFixed(4) || '0.0000'} Total
              </span>
            </div>

            <div className="space-y-3">
              {stats?.modelBreakdown && stats.modelBreakdown.length > 0 ? (
                stats.modelBreakdown.map((m) => (
                  <div key={m.model} className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-zinc-900 dark:text-white font-mono">{m.model}</span>
                      <span className="font-bold text-purple-600 dark:text-purple-400">${m.cost.toFixed(4)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>{m.count} executions ({m.percentage}%)</span>
                      <span className="font-mono">{m.totalTokens.toLocaleString()} tokens</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-zinc-400 py-4 text-center">No model usage recorded yet</div>
              )}
            </div>
          </div>

          {/* Language Breakdown */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-500" />
              <span>Language Distribution</span>
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {stats?.languageBreakdown && stats.languageBreakdown.length > 0 ? (
                stats.languageBreakdown.map((l) => (
                  <div key={l.language} className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FlagIcon
                        country={
                          l.language === 'Polish'
                            ? 'pl'
                            : l.language === 'Spanish'
                            ? 'es'
                            : l.language === 'German'
                            ? 'de'
                            : l.language === 'French'
                            ? 'fr'
                            : l.language === 'Italian'
                            ? 'it'
                            : 'us'
                        }
                        size="xs"
                      />
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">{l.language}</span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-zinc-500">{l.count} posts</span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-zinc-400 py-2 col-span-2 text-center">Default: English & Polish</div>
              )}
            </div>
          </div>

          {/* Hourly Traffic Activity */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <span>Hourly Generation Activity (Last 12 Hours)</span>
            </h2>

            <div className="h-32 flex items-end justify-between gap-1.5 pt-4">
              {stats?.hourlyActivity && stats.hourlyActivity.length > 0 ? (
                stats.hourlyActivity.map((h, i) => {
                  const maxGen = Math.max(1, ...stats.hourlyActivity.map((item) => item.generations));
                  const heightPercent = Math.max(12, Math.round((h.generations / maxGen) * 100));
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group relative">
                      <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-t-lg h-24 flex items-end overflow-hidden">
                        <div
                          className="w-full bg-blue-600 dark:bg-blue-500 rounded-t-lg transition-all duration-300 group-hover:bg-blue-400"
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-zinc-400 rotate-[-45deg] origin-top-left mt-1">
                        {h.hour}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="text-xs text-zinc-400 w-full text-center">No hourly data</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Live Activity Feed */}
      {activeTab === 'feed' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
                <span>Live Event Stream</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Real-time stream of AI generations, user logins, brand voices, and model executions.
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full">
              Live Stream Active
            </span>
          </div>

          <div className="space-y-2.5">
            {stats?.liveActivityFeed && stats.liveActivityFeed.length > 0 ? (
              stats.liveActivityFeed.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 mt-0.5">
                      {evt.type === 'generation' ? (
                        <Sparkles className="w-3.5 h-3.5" />
                      ) : evt.type === 'chat' ? (
                        <Radio className="w-3.5 h-3.5" />
                      ) : evt.type === 'signup' ? (
                        <Users className="w-3.5 h-3.5" />
                      ) : (
                        <Terminal className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <span>{evt.title}</span>
                        {evt.platform && (
                          <span className="text-[10px] font-semibold bg-zinc-200 dark:bg-zinc-700 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300 capitalize">
                            {evt.platform}
                          </span>
                        )}
                        {evt.tokens && (
                          <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400">
                            {evt.tokens} tok
                          </span>
                        )}
                      </div>
                      <div className="text-zinc-500 dark:text-zinc-400 text-[11px] mt-0.5">{evt.details}</div>
                      <div className="text-[10px] text-zinc-400 font-mono mt-1">User: {evt.userEmail}</div>
                    </div>
                  </div>

                  <span className="text-[10px] text-zinc-400 whitespace-nowrap font-mono">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-xs text-zinc-400 py-8 text-center">No recent events in stream</div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: User Accounts & Plan Overrides & Filtering */}
      {activeTab === 'users' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                <span>Zarządzanie Kontami i Filtracja Użytkowników</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Filtruj, szukaj, zmieniaj plany subskrypcji oraz zarządzaj kontami użytkowników. Znaleziono: <strong className="text-zinc-900 dark:text-white">{filteredUsers.length}</strong> z {users.length} kont.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Filter by Plan */}
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value as any)}
                className="px-3 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="all">Wszystkie Plany</option>
                <option value="free">Plan Free</option>
                <option value="pro_monthly">Plan Pro Miesięczny</option>
                <option value="pro_yearly">Plan Pro Roczny</option>
              </select>

              {/* Filter by Role */}
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="px-3 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="all">Wszystkie Role</option>
                <option value="user">Użytkownik (User)</option>
                <option value="admin">Administrator (Admin)</option>
              </select>

              {/* Text Search */}
              <input
                type="text"
                placeholder="Szukaj (imię, email)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 text-[11px] uppercase tracking-wider font-bold">
                  <th className="pb-3">Użytkownik</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Rola</th>
                  <th className="pb-3">Zużycie (Ten Miesiąc)</th>
                  <th className="pb-3">Obecny Plan</th>
                  <th className="pb-3">Zmień Plan</th>
                  <th className="pb-3 text-right">Akcje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                      <td className="py-3 font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                        <img
                          src={u.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                          alt=""
                          className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                        />
                        <span>{u.name}</span>
                      </td>
                      <td className="py-3 text-zinc-500 dark:text-zinc-400 font-mono text-[11px]">{u.email}</td>
                      <td className="py-3">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            u.role === 'admin'
                              ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 font-mono text-zinc-700 dark:text-zinc-300">
                        <strong>{(u as any).usedGenerationsThisMonth || 0}</strong> gens ({ (u as any).totalGenerations || 0 } Łącznie)
                      </td>
                      <td className="py-3">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            u.plan === 'free'
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                              : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          {u.plan}
                        </span>
                      </td>
                      <td className="py-3">
                        <select
                          value={u.plan}
                          onChange={(e) => handleUpdateUserPlan(u.id, e.target.value as PlanType)}
                          className="text-xs px-2.5 py-1 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                        >
                          <option value="free">Free Starter (10 gens)</option>
                          <option value="pro_monthly">Pro Monthly ($19/mo)</option>
                          <option value="pro_yearly">Pro Yearly ($190/yr)</option>
                        </select>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleDeleteUser(u.id, u.email)}
                          className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors"
                          title="Usuń konto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-zinc-400">
                      Brak kont spełniających kryteria filtracji.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Feature Flags & International Gateways */}
      {activeTab === 'flags' && (
        <div className="space-y-6">
          {/* Feature Flags Manager */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" />
                <span>Platform Feature Flags & Runtime Toggles</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Instantly toggle feature availability across all client interfaces in real-time.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(featureFlags || {}).map(([key, enabled]) => (
                <FeatureFlagBadge
                  key={key}
                  flagKey={key}
                  enabled={enabled}
                  onToggle={() => handleToggleFlag(key)}
                />
              ))}
            </div>
          </div>

          {/* Global Locales & Language Deployment Grid */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-500" />
                <span>Active International Language Gateways</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Native prompt engineering pipelines, localized models, and cultural tone adaptors.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { code: 'pl', name: 'Polski', region: 'Poland / EU', status: 'Optimal (v3.5)' },
                { code: 'gb', name: 'English (UK)', region: 'United Kingdom', status: 'Optimal (v3.5)' },
                { code: 'us', name: 'English (US)', region: 'North America', status: 'Optimal (v3.5)' },
                { code: 'de', name: 'Deutsch', region: 'DACH Region', status: 'Optimal (v3.5)' },
                { code: 'es', name: 'Español', region: 'Spain & LATAM', status: 'Optimal (v3.5)' },
                { code: 'fr', name: 'Français', region: 'France & Francophonie', status: 'Optimal (v3.5)' },
                { code: 'it', name: 'Italiano', region: 'Italy', status: 'Optimal (v3.5)' },
                { code: 'pt', name: 'Português', region: 'Portugal & Brazil', status: 'Optimal (v3.5)' },
                { code: 'nl', name: 'Nederlands', region: 'Netherlands & Belgium', status: 'Optimal (v3.5)' },
                { code: 'ua', name: 'Українська', region: 'Ukraine', status: 'Optimal (v3.5)' },
                { code: 'cz', name: 'Čeština', region: 'Czech Republic', status: 'Optimal (v3.5)' },
                { code: 'jp', name: '日本語', region: 'Japan', status: 'Optimal (v3.5)' },
              ].map((loc) => (
                <div
                  key={loc.code}
                  className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex flex-col items-center text-center space-y-2"
                >
                  <FlagIcon country={loc.code} size="lg" />
                  <div>
                    <div className="font-bold text-xs text-zinc-900 dark:text-white">{loc.name}</div>
                    <div className="text-[10px] text-zinc-400 font-mono mt-0.5">{loc.region}</div>
                  </div>
                  <span className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    {loc.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Promocje & Kampanie */}
      {activeTab === 'promotions' && (
        <div className="space-y-6">
          {/* 50 Free Pro Campaign Config Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Gift className="w-5 h-5 text-amber-500" />
                  <span>Kampania: 50 Zarejestrowanych Kont z Darmowym Planem PRO</span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Po włączeniu funkcji pierwsze N nowo zarejestrowanych kont otrzyma bezpłatny 30-dniowy Plan PRO.
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                Odebrano: {freeProConfig.claimedCount} / {freeProConfig.maxUsers}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <label className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={freeProConfig.enabled}
                  onChange={(e) => setFreeProConfig({ ...freeProConfig, enabled: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span>Aktywuj Promocję w Aplikacji</span>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-500">Liczba Darmowych Kont:</span>
                <input
                  type="number"
                  value={freeProConfig.maxUsers}
                  onChange={(e) => setFreeProConfig({ ...freeProConfig, maxUsers: parseInt(e.target.value) || 50 })}
                  className="w-20 py-1.5 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white"
                />
              </div>

              <button
                onClick={() => handleSaveFreeProCampaign(freeProConfig.enabled, freeProConfig.maxUsers)}
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
              >
                Zapisz Kampanię
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Lotteries Creator & Drawer */}
            <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Dices className="w-4 h-4 text-indigo-600" />
                <span>Twórca i Losowanie Nagród</span>
              </h3>

              <form onSubmit={handleCreateLottery} className="space-y-3">
                <input
                  type="text"
                  value={newLotteryTitle}
                  onChange={(e) => setNewLotteryTitle(e.target.value)}
                  placeholder="Tytuł losowania (np. Wielkie Losowanie 500 AI)"
                  className="w-full py-2 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                  required
                />
                <input
                  type="text"
                  value={newLotteryDesc}
                  onChange={(e) => setNewLotteryDesc(e.target.value)}
                  placeholder="Krótki opis nagrody..."
                  className="w-full py-2 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Utwórz Nowe Losowanie
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 max-h-56 overflow-y-auto">
                <span className="text-[11px] font-bold text-zinc-400 uppercase">Aktywne Losowania ({lotteries.length})</span>
                {lotteries.map((lot: any) => (
                  <div key={lot.id} className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">{lot.title}</span>
                      <span className="text-[10px] font-mono text-indigo-600">Uczestnicy: {lot.participants?.length || 0}</span>
                    </div>
                    {lot.winnerId ? (
                      <div className="text-[11px] text-emerald-600 font-bold">🎉 Zwycięzca: {lot.winnerEmail || lot.winnerId}</div>
                    ) : (
                      <button
                        onClick={() => handleDrawLotteryWinner(lot.id)}
                        className="py-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition-colors"
                      >
                        Losuj Zwycięzcę Teraz!
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Airdrops Manager */}
            <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Ticket className="w-4 h-4 text-emerald-600" />
                <span>Kody Zrzutów (Airdrops) dla Użytkowników</span>
              </h3>

              <form onSubmit={handleCreateAirdrop} className="space-y-3">
                <input
                  type="text"
                  value={newAirdropCode}
                  onChange={(e) => setNewAirdropCode(e.target.value.toUpperCase())}
                  placeholder="KOD AIRDROPU (np. BONUS2026)"
                  className="w-full py-2 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono uppercase font-bold text-zinc-900 dark:text-white"
                  required
                />
                <input
                  type="number"
                  value={newAirdropGenerations}
                  onChange={(e) => setNewAirdropGenerations(parseInt(e.target.value) || 50)}
                  placeholder="Liczba bonusowych generacji AI..."
                  className="w-full py-2 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Generuj Kod Airdropu
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 max-h-56 overflow-y-auto">
                <span className="text-[11px] font-bold text-zinc-400 uppercase">Wygenerowane Kody ({airdrops.length})</span>
                {airdrops.map((air: any) => (
                  <div key={air.id} className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-indigo-600">{air.code}</span>
                      <div className="text-[10px] text-zinc-400">Bonus: +{air.bonusGenerations} generacji</div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400">Użyto: {air.redeemedBy?.length || 0}x</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Reklamy AdSense & Banery */}
      {activeTab === 'ads' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Monitor className="w-5 h-5 text-blue-500" />
                <span>Zarządzanie Reklamami AdSense & Banerami</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Ustaw sloty AdSense, dodawaj własne banery sponsorów i śledź statystyki kliknięć w czasie rzeczywistym.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={adsSettings.enabled}
                onChange={(e) => handleSaveAdsSettings({ ...adsSettings, enabled: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-600"
              />
              <span>Główny Przełącznik Modułu Reklam</span>
            </label>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">AdSense Publisher Client ID</label>
              <input
                type="text"
                value={adsSettings.adSenseClientId}
                onChange={(e) => setAdsSettings({ ...adsSettings, adSenseClientId: e.target.value })}
                placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                className="w-full max-w-md py-2 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono text-zinc-900 dark:text-white"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-2">
              {Object.entries(adsSettings.placements || {}).map(([key, placement]: [string, any]) => (
                <div key={key} className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">{key}</span>
                    <input
                      type="checkbox"
                      checked={placement.enabled}
                      onChange={(e) => {
                        const updated = {
                          ...adsSettings,
                          placements: {
                            ...adsSettings.placements,
                            [key]: { ...placement, enabled: e.target.checked },
                          },
                        };
                        handleSaveAdsSettings(updated);
                      }}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400">Typ Reklamy:</span>
                      <select
                        value={placement.type}
                        onChange={(e) => {
                          const updated = {
                            ...adsSettings,
                            placements: {
                              ...adsSettings.placements,
                              [key]: { ...placement, type: e.target.value },
                            },
                          };
                          handleSaveAdsSettings(updated);
                        }}
                        className="w-full py-1.5 px-2 rounded-lg bg-white dark:bg-zinc-900 border text-xs"
                      >
                        <option value="banner">Baner Własny / Sponsor</option>
                        <option value="adsense">Google AdSense Slot</option>
                        <option value="custom_html">Dedykowany HTML Embed</option>
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-zinc-400">Nagłówek Baneru:</span>
                      <input
                        type="text"
                        value={placement.headline || ''}
                        onChange={(e) => {
                          const updated = {
                            ...adsSettings,
                            placements: {
                              ...adsSettings.placements,
                              [key]: { ...placement, headline: e.target.value },
                            },
                          };
                          handleSaveAdsSettings(updated);
                        }}
                        className="w-full py-1 px-2 rounded-lg bg-white dark:bg-zinc-900 border text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-zinc-400">
                    <span>Wyświetlenia: {adsSettings.metrics?.[key]?.impressions || 0}</span>
                    <span>Kliknięcia: {adsSettings.metrics?.[key]?.clicks || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Komunikaty Admina */}
      {activeTab === 'broadcasts' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-purple-500" />
                <span>Narzędzie Komunikatów do Wszystkich Użytkowników</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Wysyłaj ogłoszenia, powiadomienia o nowościach oraz pilne komunikaty techniczne pojawiające się na żywo wszystkim zalogowanym użytkownikom.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateBroadcast} className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <input
                type="text"
                value={newBcTitle}
                onChange={(e) => setNewBcTitle(e.target.value)}
                placeholder="Tytuł komunikatu (np. Nowy Silnik Gemini 2.5 Flash!)"
                className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white"
                required
              />
              <textarea
                value={newBcMessage}
                onChange={(e) => setNewBcMessage(e.target.value)}
                placeholder="Treść powiadomienia..."
                rows={3}
                className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                required
              />
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 block mb-1">Priorytet:</label>
                  <select
                    value={newBcSeverity}
                    onChange={(e) => setNewBcSeverity(e.target.value as any)}
                    className="w-full py-2 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border text-xs"
                  >
                    <option value="info">Informacja (Standard)</option>
                    <option value="promo">Promocja (Złoty Akcent)</option>
                    <option value="warning">Ostrzeżenie (Żółty)</option>
                    <option value="urgent">Pilny (Czerwony Alert)</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end space-y-1">
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newBcAsBanner}
                      onChange={(e) => setNewBcAsBanner(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    <span>Górny Baner</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newBcAsModal}
                      onChange={(e) => setNewBcAsModal(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    <span>Popup Modal</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newBcActionText}
                  onChange={(e) => setNewBcActionText(e.target.value)}
                  placeholder="Etykieta Przycisku (np. Sprawdź)"
                  className="py-2 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border text-xs"
                />
                <input
                  type="text"
                  value={newBcActionUrl}
                  onChange={(e) => setNewBcActionUrl(e.target.value)}
                  placeholder="URL akcji (np. /pricing)"
                  className="py-2 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Megaphone className="w-4 h-4" />
                <span>Wyślij Komunikat Rozgłoszeniowy</span>
              </button>
            </div>
          </form>

          {/* Broadcasts History */}
          <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <span className="text-xs font-bold text-zinc-400 uppercase">Historia Wysłanych Komunikatów ({broadcasts.length})</span>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {broadcasts.map((bc: any) => (
                <div key={bc.id} className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-white">{bc.title}</span>
                    <p className="text-[11px] text-zinc-500">{bc.message}</p>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400">{new Date(bc.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Support Helpdesk Desk */}
      {activeTab === 'support' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-emerald-500" />
                <span>Panel Konsoli Support Desk (Wsparcie Klienta)</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Przeglądaj wszystkie zgłoszenia od użytkowników i odpowiadaj jako oficjalny Agent Wsparcia Technicznego.
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 min-h-[400px]">
            {/* Ticket List */}
            <div className="lg:col-span-5 space-y-2 max-h-96 overflow-y-auto pr-1">
              {adminSupportTickets.map((t: any) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedAdminTicket(t)}
                  className={`w-full p-3 rounded-2xl text-left border transition-all ${
                    selectedAdminTicket?.id === t.id
                      ? 'bg-indigo-50/60 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800'
                      : 'bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                    <span>#{t.id}</span>
                    <span className="font-bold uppercase text-indigo-600">{t.status}</span>
                  </div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white line-clamp-1">{t.subject}</h4>
                  <div className="text-[10px] text-zinc-400 mt-1">Użytkownik: {t.userName || t.userEmail}</div>
                </button>
              ))}
            </div>

            {/* Selected Ticket Reply Drawer */}
            <div className="lg:col-span-7 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/60 flex flex-col justify-between space-y-4">
              {selectedAdminTicket ? (
                <>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    <div className="pb-2 border-b border-zinc-200 dark:border-zinc-700">
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{selectedAdminTicket.subject}</h4>
                      <p className="text-[10px] text-zinc-400">Kategoria: {selectedAdminTicket.category} • Priorytet: {selectedAdminTicket.priority}</p>
                    </div>

                    {selectedAdminTicket.messages?.map((m: any) => (
                      <div key={m.id} className={`p-2.5 rounded-xl text-xs space-y-1 ${m.senderRole === 'user' ? 'bg-white dark:bg-zinc-900' : 'bg-indigo-50 dark:bg-indigo-950/60'}`}>
                        <div className="flex items-center justify-between text-[10px] font-bold text-zinc-400">
                          <span>{m.senderName}</span>
                          <span>{new Date(m.createdAt).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-zinc-800 dark:text-zinc-200">{m.content}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendAdminSupportReply} className="pt-2 border-t border-zinc-200 dark:border-zinc-700 flex items-center gap-2">
                    <input
                      type="text"
                      value={adminReplyText}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      placeholder="Odpowiedź jako Agent Wsparcia..."
                      className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-zinc-900 border text-xs font-medium"
                    />
                    <button
                      type="submit"
                      disabled={!adminReplyText.trim()}
                      className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
                    >
                      Odpowiedz
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-zinc-400">
                  Wybierz zgłoszenie z listy po lewej, aby odpowiedzieć
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Bell, CheckCircle2, ExternalLink, Info, Megaphone, Sparkles, X } from 'lucide-react';
import { AdminBroadcast } from '../types';

export const BroadcastNotifier: React.FC = () => {
  const [broadcasts, setBroadcasts] = useState<AdminBroadcast[]>([]);
  const [modalBroadcast, setModalBroadcast] = useState<AdminBroadcast | null>(null);

  const fetchBroadcasts = async () => {
    try {
      const token = localStorage.getItem('ai_studio_token');
      const res = await fetch('/api/v1/broadcasts', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        const list: AdminBroadcast[] = data.broadcasts || [];
        setBroadcasts(list.filter((b) => b.showAsBanner));
        
        // Find first modal broadcast
        const modal = list.find((b) => b.showAsModal);
        if (modal) setModalBroadcast(modal);
      }
    } catch (err) {
      console.error('Failed to load broadcasts:', err);
    }
  };

  useEffect(() => {
    fetchBroadcasts();
  }, []);

  const handleDismiss = async (id: string) => {
    setBroadcasts((prev) => prev.filter((b) => b.id !== id));
    if (modalBroadcast?.id === id) setModalBroadcast(null);

    try {
      const token = localStorage.getItem('ai_studio_token');
      await fetch(`/api/v1/broadcasts/${id}/dismiss`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch (err) {
      console.error('Error dismissing broadcast:', err);
    }
  };

  if (broadcasts.length === 0 && !modalBroadcast) return null;

  return (
    <>
      {/* Top Banner Announcements */}
      {broadcasts.map((bc) => {
        const isUrgent = bc.severity === 'urgent' || bc.severity === 'warning';
        const isPromo = bc.severity === 'promo';

        return (
          <div
            key={bc.id}
            className={`w-full py-2.5 px-4 flex items-center justify-between gap-3 text-xs font-medium border-b animate-in slide-in-from-top duration-300 ${
              isUrgent
                ? 'bg-red-500 text-white border-red-600'
                : isPromo
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white border-amber-600 shadow-sm'
                : 'bg-zinc-900 text-white border-zinc-800'
            }`}
          >
            <div className="flex items-center gap-2.5 max-w-5xl mx-auto flex-1">
              {isUrgent ? (
                <AlertTriangle className="w-4 h-4 shrink-0 text-white animate-bounce" />
              ) : isPromo ? (
                <Sparkles className="w-4 h-4 shrink-0 text-amber-200" />
              ) : (
                <Bell className="w-4 h-4 shrink-0 text-indigo-300" />
              )}
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <span className="font-extrabold uppercase tracking-wider text-[11px] px-2 py-0.5 rounded bg-white/20 text-white shrink-0">
                  {bc.title}
                </span>
                <span className="line-clamp-1">{bc.message}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {bc.actionText && bc.actionUrl && (
                <a
                  href={bc.actionUrl}
                  className="px-3 py-1 rounded-lg bg-white text-zinc-900 text-[11px] font-extrabold hover:bg-zinc-100 transition-colors flex items-center gap-1 shadow-xs"
                >
                  <span>{bc.actionText}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <button
                onClick={() => handleDismiss(bc.id)}
                className="p-1 rounded-lg hover:bg-white/20 text-white transition-colors"
                title="Zamknij powiadomienie"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}

      {/* Modal Popup Broadcast */}
      {modalBroadcast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center mx-auto border border-indigo-200 dark:border-indigo-800">
              <Bell className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-zinc-900 dark:text-white">{modalBroadcast.title}</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{modalBroadcast.message}</p>
            </div>

            <div className="pt-2 flex items-center gap-3">
              {modalBroadcast.actionText && modalBroadcast.actionUrl && (
                <a
                  href={modalBroadcast.actionUrl}
                  onClick={() => handleDismiss(modalBroadcast.id)}
                  className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-xl transition-colors"
                >
                  {modalBroadcast.actionText}
                </a>
              )}
              <button
                onClick={() => handleDismiss(modalBroadcast.id)}
                className="flex-1 py-2.5 px-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-extrabold rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

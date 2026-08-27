import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Clock,
  HelpCircle,
  LifeBuoy,
  MessageSquare,
  Paperclip,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { SupportCategory, SupportPriority, SupportStatus, SupportTicket } from '../types';

export const SupportChatView: React.FC = () => {
  const { token, user, showToast, t } = useApp();

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [newMessageText, setNewMessageText] = useState('');

  // New ticket modal state
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState<SupportCategory>('technical');
  const [newPriority, setNewPriority] = useState<SupportPriority>('normal');
  const [initialMessage, setInitialMessage] = useState('');

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/support/tickets', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const list: SupportTicket[] = data.tickets || [];
        setTickets(list);
        if (list.length > 0 && !activeTicket) {
          setActiveTicket(list[0]);
        } else if (activeTicket) {
          const updated = list.find((t) => t.id === activeTicket.id);
          if (updated) setActiveTicket(updated);
        }
      }
    } catch (err) {
      console.error('Failed to load support tickets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [token]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !initialMessage.trim()) {
      showToast('Wypełnij temat i treść wiadomości', 'error');
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch('/api/v1/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: newSubject,
          category: newCategory,
          priority: newPriority,
          message: initialMessage,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast('Zgłoszenie zostało utworzone!', 'success');
        setIsNewTicketOpen(false);
        setNewSubject('');
        setInitialMessage('');
        fetchTickets();
        if (data.ticket) setActiveTicket(data.ticket);
      } else {
        const err = await res.json();
        showToast(err.error || 'Błąd przy tworzeniu zgłoszenia', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSending(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !newMessageText.trim()) return;

    setIsSending(true);
    try {
      const res = await fetch(`/api/v1/support/tickets/${activeTicket.id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: newMessageText,
        }),
      });

      if (res.ok) {
        setNewMessageText('');
        fetchTickets();
      } else {
        const err = await res.json();
        showToast(err.error || 'Błąd przy wysyłaniu wiadomości', 'error');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSending(false);
    }
  };

  const getStatusBadge = (status: SupportStatus) => {
    switch (status) {
      case 'open':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">{t.support.statuses.open}</span>;
      case 'in_progress':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">{t.support.statuses.in_progress}</span>;
      case 'waiting_user':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">{t.support.statuses.waiting_user}</span>;
      case 'resolved':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">{t.support.statuses.resolved}</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">{t.support.statuses.closed}</span>;
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <LifeBuoy className="w-6 h-6 text-indigo-600" />
            <span>{t.support.title}</span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.support.subtitle}
          </p>
        </div>

        <button
          onClick={() => setIsNewTicketOpen(true)}
          className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.support.newTicket}</span>
        </button>
      </div>

      {/* Main Grid: Ticket List + Live Chat Drawer */}
      <div className="grid lg:grid-cols-12 gap-6 min-h-[550px]">
        {/* Ticket List (Left 4 cols) */}
        <div className="lg:col-span-4 p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{t.support.yourTickets} ({tickets.length})</span>
              <button
                onClick={fetchTickets}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                title="Odśwież"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {tickets.length === 0 ? (
              <div className="p-6 text-center space-y-3 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
                <HelpCircle className="w-8 h-8 text-zinc-300 mx-auto" />
                <p className="text-xs text-zinc-500">{t.support.noTicketsSub}</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {tickets.map((tItem) => {
                  const isSelected = activeTicket?.id === tItem.id;
                  return (
                    <button
                      key={tItem.id}
                      onClick={() => setActiveTicket(tItem)}
                      className={`w-full p-3.5 rounded-2xl text-left transition-all border ${
                        isSelected
                          ? 'bg-indigo-50/60 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 shadow-xs'
                          : 'bg-zinc-50/50 dark:bg-zinc-800/40 border-zinc-200/60 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-mono text-zinc-400">#{tItem.id}</span>
                        {getStatusBadge(tItem.status)}
                      </div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white line-clamp-1">{tItem.subject}</h4>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-1">
                        {tItem.messages[tItem.messages.length - 1]?.content || t.support.noMessages}
                      </p>
                      <span className="text-[10px] text-zinc-400 block mt-2">
                        {new Date(tItem.lastMessageAt).toLocaleString()}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Live Chat Window (Right 8 cols) */}
        <div className="lg:col-span-8 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between space-y-4">
          {activeTicket ? (
            <>
              {/* Active Ticket Header */}
              <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-indigo-600">#{activeTicket.id}</span>
                    <span className="text-xs font-bold text-zinc-400 uppercase">• {t.support.ticketCategory}: {t.support.categories[activeTicket.category as keyof typeof t.support.categories] || activeTicket.category}</span>
                    {getStatusBadge(activeTicket.status)}
                  </div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white">{activeTicket.subject}</h3>
                </div>

                <div className="text-right text-[11px] text-zinc-400">
                  {t.support.startedOn} {new Date(activeTicket.createdAt).toLocaleDateString()}
                </div>
              </div>

              {/* Message Transcript */}
              <div className="flex-1 space-y-4 max-h-[380px] overflow-y-auto p-2">
                {activeTicket.messages.map((m) => {
                  const isUser = m.senderRole === 'user';
                  const isAi = m.senderRole === 'ai_assistant';

                  return (
                    <div key={m.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                      {!isUser && (
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-200 dark:border-indigo-800">
                          {isAi ? <Bot className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4 text-emerald-600" />}
                        </div>
                      )}

                      <div className={`max-w-md space-y-1 ${isUser ? 'text-right' : 'text-left'}`}>
                        <div className="flex items-center gap-2 text-[10px] text-zinc-400 px-1">
                          <span className="font-bold">{m.senderName}</span>
                          <span>•</span>
                          <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            isUser
                              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-tr-none'
                              : isAi
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-zinc-900 dark:text-white border border-indigo-200 dark:border-indigo-800 rounded-tl-none'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-tl-none'
                          }`}
                        >
                          {m.content}
                        </div>
                      </div>

                      {isUser && (
                        <div className="w-8 h-8 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center shrink-0 font-bold text-xs">
                          {user?.name?.[0] || 'U'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Message Reply Box */}
              <form onSubmit={handleSendMessage} className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                <input
                  type="text"
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  placeholder={t.support.replyPlaceholder}
                  className="flex-1 py-3 px-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={isSending || !newMessageText.trim()}
                  className="py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.support.sendReply}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
              <LifeBuoy className="w-12 h-12 text-zinc-300" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">{t.support.selectTicketTitle}</h3>
              <p className="text-xs text-zinc-500 max-w-sm">{t.support.selectTicketSub}</p>
            </div>
          )}
        </div>
      </div>

      {/* New Ticket Modal */}
      {isNewTicketOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="max-w-lg w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-base font-black text-zinc-900 dark:text-white flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-indigo-600" />
                <span>{t.support.modalTitle}</span>
              </h3>
              <button
                onClick={() => setIsNewTicketOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{t.support.ticketSubject}</label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder={t.support.subjectPlaceholder}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{t.support.ticketCategory}</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as SupportCategory)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                  >
                    <option value="technical">{t.support.categories.technical}</option>
                    <option value="billing">{t.support.categories.billing}</option>
                    <option value="generation_quality">{t.support.categories.generation_quality}</option>
                    <option value="feature_request">{t.support.categories.feature_request}</option>
                    <option value="account">{t.support.categories.account}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{t.support.ticketPriority}</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as SupportPriority)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                  >
                    <option value="low">{t.support.priorities.low}</option>
                    <option value="normal">{t.support.priorities.normal}</option>
                    <option value="high">{t.support.priorities.high}</option>
                    <option value="urgent">{t.support.priorities.urgent}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{t.support.ticketMessage}</label>
                <textarea
                  value={initialMessage}
                  onChange={(e) => setInitialMessage(e.target.value)}
                  placeholder={t.support.messagePlaceholder}
                  rows={4}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewTicketOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSending}
                  className="py-2.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.support.sendTicket}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Ticket,
  Sparkles,
  Fingerprint,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, authModalInitialTab, login, register, loginWithProvider, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>(authModalInitialTab || 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      showToast('Wprowadź adres e-mail', 'error');
      return;
    }

    setIsSubmitting(true);
    if (activeTab === 'login') {
      const ok = await login(email.trim());
      if (ok) closeAuthModal();
    } else {
      const ok = await register(email.trim(), name.trim() || email.split('@')[0], referralCode.trim());
      if (ok) closeAuthModal();
    }
    setIsSubmitting(false);
  };

  const handleSocialAuth = async (provider: 'google' | 'apple' | 'github' | 'microsoft' | 'facebook' | 'passkey') => {
    setSocialLoading(provider);

    // Simulate authentic provider authorization window/flow
    setTimeout(async () => {
      let mockEmail = email;
      let mockName = name;
      let mockAvatar = '';

      switch (provider) {
        case 'google':
          mockEmail = mockEmail || 'user.google@gmail.com';
          mockName = mockName || 'Konto Google';
          mockAvatar = 'https://lh3.googleusercontent.com/a/default-user';
          break;
        case 'apple':
          mockEmail = mockEmail || 'user.apple@privaterelay.appleid.com';
          mockName = mockName || 'Użytkownik Apple';
          break;
        case 'github':
          mockEmail = mockEmail || 'dev.github@users.noreply.github.com';
          mockName = mockName || 'GitHub Developer';
          mockAvatar = 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png';
          break;
        case 'microsoft':
          mockEmail = mockEmail || 'user.microsoft@outlook.com';
          mockName = mockName || 'Konto Microsoft';
          break;
        case 'facebook':
          mockEmail = mockEmail || 'user.fb@facebook.com';
          mockName = mockName || 'Użytkownik Facebook';
          break;
        case 'passkey':
          mockEmail = mockEmail || 'passkey.user@biometric.secure';
          mockName = mockName || 'Biometric Passkey User';
          break;
      }

      const ok = await loginWithProvider(provider, mockEmail, mockName, mockAvatar, referralCode.trim());
      setSocialLoading(null);
      if (ok) {
        closeAuthModal();
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0D0D0D] dark:bg-[#0D0D0D] rounded-3xl shadow-2xl border border-[#262626] max-w-md w-full p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto text-[#F5F5F5] font-sans">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-[#1A1A1A] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title & Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A1A] text-zinc-300 border border-[#2A2A2A] font-mono text-[10px] uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-[#00FF41]" />
            <span>STUDIO.RARE // BEZPIECZNA AUTORYZACJA</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight font-display">
            {activeTab === 'login' ? 'Witaj ponownie!' : 'Utwórz nowe konto'}
          </h2>
          <p className="text-xs text-zinc-400">
            {activeTab === 'login'
              ? 'Zaloguj się, aby uzyskać dostęp do generatora treści i panelu marki'
              : 'Dołącz teraz, aby otrzymać 50 darmowych generacji AI miesięcznie!'}
          </p>
        </div>

        {/* Auth Tab Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#141414] border border-[#262626] mb-6">
          <button
            onClick={() => setActiveTab('login')}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'login'
                ? 'bg-white text-black shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Zaloguj się
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'register'
                ? 'bg-white text-black shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Rejestracja
          </button>
        </div>

        {/* Social Authentication Providers Grid */}
        <div className="space-y-3 mb-6">
          <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 font-bold text-center">
            Szybkie logowanie jednym kliknięciem
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Google */}
            <button
              onClick={() => handleSocialAuth('google')}
              disabled={!!socialLoading}
              className="py-2.5 px-3 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#2B2B2B] text-xs font-bold text-white transition-all flex items-center justify-center gap-2 hover:border-zinc-500 active:scale-98 disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{socialLoading === 'google' ? 'Łączenie...' : 'Google'}</span>
            </button>

            {/* Apple ID */}
            <button
              onClick={() => handleSocialAuth('apple')}
              disabled={!!socialLoading}
              className="py-2.5 px-3 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#2B2B2B] text-xs font-bold text-white transition-all flex items-center justify-center gap-2 hover:border-zinc-500 active:scale-98 disabled:opacity-50"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 170 170">
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.34.13-9.14-1.9-14.4-6.09-3.41-2.73-7.3-7.42-11.68-14.07-6.28-9.45-11.28-19.98-15.01-31.59-3.73-11.62-5.6-22.75-5.6-33.39 0-14.31 3.65-26.15 10.96-35.53 7.31-9.38 16.51-14.17 27.61-14.38 4.83 0 10.12 1.25 15.88 3.74 5.76 2.49 9.87 3.74 12.33 3.74 2.13 0 6.3-1.29 12.52-3.87 6.22-2.58 11.48-3.79 15.78-3.63 9.42.53 17.5 3.82 24.23 9.88 5.66 5.09 9.94 11.39 12.84 18.9-12.51 7.57-18.66 17.84-18.45 30.82.21 10.15 4.12 18.68 11.73 25.59 7.61 6.91 16.51 10.74 26.7 11.49-2.35 7.15-5.46 13.91-9.33 20.27zM119.22 31.84c0-6.91 2.51-13.72 7.53-20.43 5.02-6.71 11.47-10.99 19.35-12.84.43 2.13.64 4.15.64 6.07 0 7.03-2.56 13.92-7.68 20.67-5.12 6.75-11.52 11.02-19.2 12.81-.11-1.81-.64-4.24-.64-6.28z" />
              </svg>
              <span>{socialLoading === 'apple' ? 'Łączenie...' : 'Apple ID'}</span>
            </button>

            {/* GitHub */}
            <button
              onClick={() => handleSocialAuth('github')}
              disabled={!!socialLoading}
              className="py-2.5 px-3 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#2B2B2B] text-xs font-bold text-white transition-all flex items-center justify-center gap-2 hover:border-zinc-500 active:scale-98 disabled:opacity-50"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>{socialLoading === 'github' ? 'Łączenie...' : 'GitHub'}</span>
            </button>

            {/* Microsoft */}
            <button
              onClick={() => handleSocialAuth('microsoft')}
              disabled={!!socialLoading}
              className="py-2.5 px-3 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#2B2B2B] text-xs font-bold text-white transition-all flex items-center justify-center gap-2 hover:border-zinc-500 active:scale-98 disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 23 23">
                <path fill="#f35325" d="M1 1h10v10H1z" />
                <path fill="#81bc06" d="M12 1h10v10H12z" />
                <path fill="#05a6f0" d="M1 12h10v10H1z" />
                <path fill="#ffba08" d="M12 12h10v10H12z" />
              </svg>
              <span>{socialLoading === 'microsoft' ? 'Łączenie...' : 'Microsoft'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {/* Facebook */}
            <button
              onClick={() => handleSocialAuth('facebook')}
              disabled={!!socialLoading}
              className="py-2.5 px-3 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#2B2B2B] text-xs font-bold text-white transition-all flex items-center justify-center gap-2 hover:border-zinc-500 active:scale-98 disabled:opacity-50"
            >
              <svg className="w-4 h-4 fill-[#1877F2] shrink-0" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span>{socialLoading === 'facebook' ? 'Łączenie...' : 'Facebook'}</span>
            </button>

            {/* Biometric Passkey / Touch ID */}
            <button
              onClick={() => handleSocialAuth('passkey')}
              disabled={!!socialLoading}
              className="py-2.5 px-3 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#2B2B2B] text-xs font-bold text-emerald-400 transition-all flex items-center justify-center gap-2 hover:border-emerald-500/50 active:scale-98 disabled:opacity-50"
            >
              <Fingerprint className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{socialLoading === 'passkey' ? 'Skanowanie...' : 'Passkey'}</span>
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#262626]"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-mono font-bold tracking-widest">
            <span className="bg-[#0D0D0D] px-3 text-zinc-400">LUB ADRES E-MAIL</span>
          </div>
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'register' && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-zinc-400" />
                <span>Twoje Imię / Nazwa Marki</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="np. Anna Kowalska"
                className="w-full py-2.5 px-3.5 rounded-xl bg-[#141414] border border-[#2B2B2B] text-xs font-medium text-white placeholder-zinc-400 focus:outline-none focus:border-white transition-colors"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-zinc-400" />
              <span>Adres E-mail</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="twoj@email.com"
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#141414] border border-[#2B2B2B] text-xs font-medium text-white placeholder-zinc-400 focus:outline-none focus:border-white transition-colors"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-zinc-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                <span>Hasło / Kod Dostępu</span>
              </span>
              {activeTab === 'login' && (
                <button
                  type="button"
                  onClick={() => showToast('Link do resetu hasła został wysłany na Twój e-mail!', 'info')}
                  className="text-[10px] text-zinc-400 hover:text-white transition-colors"
                >
                  Zapomniałeś?
                </button>
              )}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#141414] border border-[#2B2B2B] text-xs font-medium text-white placeholder-zinc-400 focus:outline-none focus:border-white transition-colors"
            />
          </div>

          {activeTab === 'register' && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-amber-500" />
                <span>Kod Polecający (Opcjonalny)</span>
              </label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="np. REF123 (Daje +5 bonusowych AI)"
                className="w-full py-2.5 px-3.5 rounded-xl bg-[#141414] border border-[#2B2B2B] text-xs font-mono uppercase font-bold text-amber-400 placeholder-zinc-400 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-zinc-200 text-black font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg active:scale-98 disabled:opacity-50 mt-2"
          >
            {isSubmitting ? (
              <span>Przetwarzanie...</span>
            ) : (
              <>
                <span>{activeTab === 'login' ? 'Zaloguj się do Studio' : 'Utwórz Konto i Zyskaj Dostęp'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#222222] text-center text-[11px] text-zinc-400 flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Szyfrowane połączenie SSL 256-bit • Bezpieczna ochrona danych</span>
        </div>
      </div>
    </div>
  );
};

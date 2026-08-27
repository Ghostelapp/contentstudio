import React, { createContext, useContext, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  BrandVoiceProfile,
  ContentPlan,
  ContentPlanItem,
  ContentTemplate,
  GenerationRecord,
  NotificationItem,
  PlanEntitlements,
  PlanType,
  Project,
  User,
} from '../types';
import { Language, translations } from '../i18n';
import { AuthModal } from '../components/AuthModal';

export type NavigationTab =
  | 'dashboard'
  | 'create'
  | 'graphics'
  | 'rewrite'
  | 'planner'
  | 'brandVoice'
  | 'chat'
  | 'projects'
  | 'history'
  | 'support'
  | 'admin'
  | 'settings'
  | 'landing';

export type DeviceViewMode = 'web' | 'ios' | 'android';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  deviceMode: DeviceViewMode;
  setDeviceMode: (mode: DeviceViewMode) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  t: typeof translations['en'];

  // Data & State
  brands: BrandVoiceProfile[];
  activeBrandId: string | null;
  setActiveBrandId: (id: string | null) => void;
  projects: Project[];
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  generations: GenerationRecord[];
  activeGeneration: GenerationRecord | null;
  setActiveGeneration: (gen: GenerationRecord | null) => void;
  contentPlan: ContentPlan | null;
  templates: ContentTemplate[];
  notifications: NotificationItem[];
  unreadNotifications: number;
  entitlements: PlanEntitlements | null;
  usage: { usedThisMonth: number; maxAllowed: number; remaining: number } | null;

  // Actions
  login: (email: string) => Promise<boolean>;
  register: (email: string, name: string, referralCode?: string) => Promise<boolean>;
  loginWithProvider: (
    provider: string,
    email?: string,
    name?: string,
    avatarUrl?: string,
    referralCode?: string
  ) => Promise<boolean>;
  logout: () => void;
  refreshUserData: () => Promise<void>;
  createBrand: (brandData: Partial<BrandVoiceProfile>) => Promise<BrandVoiceProfile | null>;
  deleteBrand: (id: string) => Promise<boolean>;
  createProject: (name: string, description?: string, brandId?: string) => Promise<Project | null>;
  deleteProject: (id: string) => Promise<boolean>;
  toggleFavorite: (id: string) => Promise<void>;
  deleteGeneration: (id: string) => Promise<void>;
  generateContentPlan: (brandId?: string, goal?: string, platforms?: string[]) => Promise<boolean>;
  updatePlanItem: (itemId: string, updates: Partial<ContentPlanItem>) => Promise<void>;
  markNotificationsRead: () => Promise<void>;
  upgradePlan: (plan: PlanType) => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;

  // Modals & UI
  isAuthModalOpen: boolean;
  authModalInitialTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  isPaywallOpen: boolean;
  openPaywall: () => void;
  closePaywall: () => void;
  isOnboardingOpen: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  completeOnboarding: (data?: any) => Promise<void>;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  selectedTemplateSlug: string;
  setSelectedTemplateSlug: (slug: string) => void;

  // Toasts
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('studio_token') || 'usr-demo-002');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [deviceMode, setDeviceMode] = useState<DeviceViewMode>('web');
  const [language, setLanguageState] = useState<Language>(
    (localStorage.getItem('studio_language') as Language) || 'pl'
  );
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const [brands, setBrands] = useState<BrandVoiceProfile[]>([]);
  const [activeBrandId, setActiveBrandId] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [generations, setGenerations] = useState<GenerationRecord[]>([]);
  const [activeGeneration, setActiveGeneration] = useState<GenerationRecord | null>(null);
  const [contentPlan, setContentPlan] = useState<ContentPlan | null>(null);
  const [templates, setTemplates] = useState<ContentTemplate[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [entitlements, setEntitlements] = useState<PlanEntitlements | null>(null);
  const [usage, setUsage] = useState<{ usedThisMonth: number; maxAllowed: number; remaining: number } | null>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState<'login' | 'register'>('login');
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [selectedTemplateSlug, setSelectedTemplateSlug] = useState('instagram-post');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const t = translations[language];

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('studio_language', lang);
    if (user) {
      fetch('/api/v1/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ preferences: { ...user.preferences, language: lang } }),
      }).catch(console.error);
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const refreshUserData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token || 'usr-demo-002'}` };
      const [meRes, brandsRes, prjRes, genRes, planRes, tmplRes, notifRes] = await Promise.all([
        fetch('/api/v1/auth/me', { headers }),
        fetch('/api/v1/brands', { headers }),
        fetch('/api/v1/projects', { headers }),
        fetch('/api/v1/history', { headers }),
        fetch('/api/v1/planner', { headers }),
        fetch('/api/v1/templates', { headers }),
        fetch('/api/v1/notifications', { headers }),
      ]);

      if (meRes.ok) {
        const meData = await meRes.json();
        setUser(meData.user);
        setEntitlements(meData.entitlements);
        setUsage(meData.usage);
        if (meData.user?.preferences?.language) {
          const storedLang = localStorage.getItem('studio_language') as Language | null;
          if (storedLang) {
            setLanguageState(storedLang);
          } else {
            setLanguageState(meData.user.preferences.language);
          }
        }
        if (!meData.user?.onboardingCompleted && !localStorage.getItem('studio_onboarded')) {
          setIsOnboardingOpen(true);
        }
      }

      if (brandsRes.ok) {
        const bData = await brandsRes.json();
        setBrands(bData.brands || []);
        if (bData.brands?.length > 0 && !activeBrandId) {
          setActiveBrandId(bData.brands[0].id);
        }
      }

      if (prjRes.ok) {
        const pData = await prjRes.json();
        setProjects(pData.projects || []);
      }

      if (genRes.ok) {
        const gData = await genRes.json();
        setGenerations(gData.generations || []);
      }

      if (planRes.ok) {
        const plData = await planRes.json();
        setContentPlan(plData.plan || null);
      }

      if (tmplRes.ok) {
        const tData = await tmplRes.json();
        setTemplates(tData.templates || []);
      }

      if (notifRes.ok) {
        const nData = await notifRes.json();
        setNotifications(nData.notifications || []);
        setUnreadNotifications(nData.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to load user state:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUserData();
  }, [token]);

  const login = async (email: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || 'Login failed', 'error');
        return false;
      }
      const data = await res.json();
      localStorage.setItem('studio_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setActiveTab('dashboard');
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      return true;
    } catch (err: any) {
      showToast(err.message || 'Login error', 'error');
      return false;
    }
  };

  const register = async (email: string, name: string, referralCode?: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, referralCode }),
      });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || 'Registration failed', 'error');
        return false;
      }
      const data = await res.json();
      localStorage.setItem('studio_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setActiveTab('dashboard');
      setIsOnboardingOpen(true);
      showToast(`Account created! Let's set up your brand.`, 'success');
      return true;
    } catch (err: any) {
      showToast(err.message || 'Registration error', 'error');
      return false;
    }
  };

  const loginWithProvider = async (
    provider: string,
    email?: string,
    name?: string,
    avatarUrl?: string,
    referralCode?: string
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/auth/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, email, name, avatarUrl, referralCode }),
      });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || 'Social login failed', 'error');
        return false;
      }
      const data = await res.json();
      localStorage.setItem('studio_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setActiveTab('dashboard');
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      showToast(`Zalogowano pomyślnie przez ${provider.toUpperCase()}!`, 'success');
      return true;
    } catch (err: any) {
      showToast(err.message || 'Error during social login', 'error');
      return false;
    }
  };

  const openAuthModal = (tab: 'login' | 'register' = 'login') => {
    setAuthModalInitialTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    localStorage.removeItem('studio_token');
    setToken(null);
    setUser(null);
    setActiveTab('landing');
    showToast('Wylogowano pomyślnie', 'info');
  };

  const createBrand = async (brandData: Partial<BrandVoiceProfile>): Promise<BrandVoiceProfile | null> => {
    try {
      const res = await fetch('/api/v1/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(brandData),
      });
      if (!res.ok) {
        const data = await res.json();
        if (res.status === 403) {
          setIsPaywallOpen(true);
        }
        showToast(data.error || 'Failed to create brand', 'error');
        return null;
      }
      const data = await res.json();
      setBrands((prev) => [data.brand, ...prev]);
      setActiveBrandId(data.brand.id);
      showToast(`Brand "${data.brand.name}" created!`, 'success');
      return data.brand;
    } catch (err: any) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deleteBrand = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/v1/brands/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return false;
      setBrands((prev) => prev.filter((b) => b.id !== id));
      if (activeBrandId === id) setActiveBrandId(null);
      showToast('Brand deleted', 'info');
      return true;
    } catch {
      return false;
    }
  };

  const createProject = async (name: string, description?: string, brandId?: string): Promise<Project | null> => {
    try {
      const res = await fetch('/api/v1/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, description, brandId }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      setProjects((prev) => [data.project, ...prev]);
      setActiveProjectId(data.project.id);
      showToast(`Project "${data.project.name}" created!`, 'success');
      return data.project;
    } catch {
      return null;
    }
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/v1/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return false;
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (activeProjectId === id) setActiveProjectId(null);
      showToast('Project deleted', 'info');
      return true;
    } catch {
      return false;
    }
  };

  const toggleFavorite = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/history/${id}/favorite`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setGenerations((prev) => prev.map((g) => (g.id === id ? data.generation : g)));
        showToast(data.generation.isFavorite ? 'Added to favorites ⭐' : 'Removed from favorites', 'info');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteGeneration = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/history/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setGenerations((prev) => prev.filter((g) => g.id !== id));
        showToast('Generation deleted', 'info');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const generateContentPlan = async (brandId?: string, goal?: string, platforms?: string[]): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/planner/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ brandId, goal, platforms }),
      });
      if (!res.ok) {
        const data = await res.json();
        if (data.requiresPro) setIsPaywallOpen(true);
        showToast(data.error || 'Planner requires Pro', 'error');
        return false;
      }
      const data = await res.json();
      setContentPlan(data.plan);
      showToast('30-Day Content Calendar generated! 📅', 'success');
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      return true;
    } catch (err: any) {
      showToast(err.message, 'error');
      return false;
    }
  };

  const updatePlanItem = async (itemId: string, updates: Partial<ContentPlanItem>) => {
    try {
      const res = await fetch(`/api/v1/planner/items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        setContentPlan(data.plan);
        showToast('Plan item updated', 'success');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const markNotificationsRead = async () => {
    try {
      await fetch('/api/v1/notifications/read-all', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadNotifications(0);
    } catch (err) {
      console.error(err);
    }
  };

  const upgradePlan = async (plan: PlanType): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ plan }),
      });
      if (!res.ok) {
        const errData = await res.json();
        showToast(errData.error || 'Failed to initiate checkout', 'error');
        return false;
      }
      const data = await res.json();

      if (data.url) {
        // Redirect to Stripe Checkout hosted payment page
        window.location.href = data.url;
        return true;
      } else if (data.isSandbox) {
        // Stripe keys not set yet: auto-upgraded in sandbox mode
        setUser(data.user);
        setEntitlements(data.entitlements);
        setIsPaywallOpen(false);
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
        showToast(`🎉 Upgraded to ${plan.toUpperCase()}! (Sandbox Mode)`, 'success');
        refreshUserData();
        return true;
      }
      return false;
    } catch (err: any) {
      showToast(err.message, 'error');
      return false;
    }
  };

  const restorePurchases = async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/subscriptions/restore', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast('Purchases verified and restored!', 'success');
        refreshUserData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const completeOnboarding = async (data?: any) => {
    localStorage.setItem('studio_onboarded', 'true');
    setIsOnboardingOpen(false);
    if (data?.brandName) {
      await createBrand({
        name: data.brandName,
        industry: data.industry || 'General',
        description: data.description || '',
        targetAudience: data.audience || 'Customers',
        tone: 'Professional & High-Energy',
        language: language === 'pl' ? 'Polish' : 'English',
      });
    }
    await fetch('/api/v1/auth/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ onboardingCompleted: true }),
    });
    showToast('Onboarding complete! Welcome aboard.', 'success');
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        isLoading,
        activeTab,
        setActiveTab,
        deviceMode,
        setDeviceMode,
        language,
        setLanguage,
        theme,
        toggleTheme,
        t,

        brands,
        activeBrandId,
        setActiveBrandId,
        projects,
        activeProjectId,
        setActiveProjectId,
        generations,
        activeGeneration,
        setActiveGeneration,
        contentPlan,
        templates,
        notifications,
        unreadNotifications,
        entitlements,
        usage,

        login,
        register,
        loginWithProvider,
        logout,
        refreshUserData,
        createBrand,
        deleteBrand,
        createProject,
        deleteProject,
        toggleFavorite,
        deleteGeneration,
        generateContentPlan,
        updatePlanItem,
        markNotificationsRead,
        upgradePlan,
        restorePurchases,

        isAuthModalOpen,
        authModalInitialTab,
        openAuthModal,
        closeAuthModal,
        isPaywallOpen,
        openPaywall: () => setIsPaywallOpen(true),
        closePaywall: () => setIsPaywallOpen(false),
        isOnboardingOpen,
        openOnboarding: () => setIsOnboardingOpen(true),
        closeOnboarding: () => setIsOnboardingOpen(false),
        completeOnboarding,
        isSearchOpen,
        setSearchOpen,
        selectedTemplateSlug,
        setSelectedTemplateSlug,

        toasts,
        showToast,
        removeToast,
      }}
    >
      {children}
      <AuthModal />
    </AppContext.Provider>
  );
};

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

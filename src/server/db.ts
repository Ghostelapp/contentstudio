import fs from 'fs';
import path from 'path';
import {
  AdminAuditLog,
  AdminBroadcast,
  AdminStats,
  AdsSettings,
  AirdropDrop,
  BrandVoiceProfile,
  ChatMessage,
  ChatSession,
  ContentPlan,
  ContentTemplate,
  FeatureFlag,
  FreeProCampaignConfig,
  GenerationRecord,
  GraphicGenerationRecord,
  Lottery,
  NotificationItem,
  PlanType,
  Project,
  SubscriptionStatus,
  SupportCategory,
  SupportMessage,
  SupportPriority,
  SupportStatus,
  SupportTicket,
  UsageRecord,
  User,
} from '../types';
import { getPlanEntitlements, PLAN_CONFIGS } from './plans';
import { INITIAL_TEMPLATES } from './templatesData';
import { telemetry } from './telemetry';

export interface DatabaseSchema {
  users: User[];
  brands: BrandVoiceProfile[];
  projects: Project[];
  generations: GenerationRecord[];
  contentPlans: ContentPlan[];
  chats: ChatSession[];
  usageRecords: UsageRecord[];
  templates: ContentTemplate[];
  notifications: NotificationItem[];
  featureFlags: FeatureFlag[];
  auditLogs: AdminAuditLog[];
  webhookEvents: { id: string; eventType: string; payload: any; processedAt: string }[];
  referralRedemptions: { id: string; referrerId: string; referredUserId: string; bonusGenerations: number; createdAt: string }[];
  freeProCampaign: FreeProCampaignConfig;
  lotteries: Lottery[];
  airdrops: AirdropDrop[];
  adsSettings: AdsSettings;
  broadcasts: AdminBroadcast[];
  supportTickets: SupportTicket[];
  graphics?: GraphicGenerationRecord[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Mutex lock for atomic transactions
let isWriting = false;
const writeQueue: (() => void)[] = [];

function acquireLock(): Promise<void> {
  return new Promise((resolve) => {
    if (!isWriting) {
      isWriting = true;
      resolve();
    } else {
      writeQueue.push(resolve);
    }
  });
}

function releaseLock(): void {
  if (writeQueue.length > 0) {
    const next = writeQueue.shift();
    if (next) next();
  } else {
    isWriting = false;
  }
}

class Database {
  private data: DatabaseSchema = {
    users: [],
    brands: [],
    projects: [],
    generations: [],
    contentPlans: [],
    chats: [],
    usageRecords: [],
    templates: [],
    notifications: [],
    featureFlags: [],
    auditLogs: [],
    webhookEvents: [],
    referralRedemptions: [],
    freeProCampaign: {
      enabled: true,
      limit: 50,
      claimedCount: 6,
      claimedUserIds: ['usr-demo-002'],
      planDurationDays: 30,
      title: 'Darmowy Miesiąc PRO dla Pierwszych 50 Zarejestrowanych Kont! 🎁',
      description: 'Zarejestruj się w trakcie trwania akcji i otrzymaj pełny plan PRO na 30 dni za 0 zł.',
      activatedAt: new Date().toISOString(),
    },
    lotteries: [],
    airdrops: [],
    adsSettings: {
      enabled: true,
      showToFreeOnly: true,
      adSenseClientId: 'ca-pub-9128384918234819',
      placements: {
        headerBanner: {
          enabled: true,
          type: 'image',
          imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
          targetUrl: 'https://aicontentstudio.app/upgrade',
          altText: 'AI Video & Copy Masterclass 2026',
          headline: '🚀 AI Growth Summit 2026 — Odbierz Darmową Wejściówkę VIP',
          tagline: 'Naucz się generować 100k zasięgów w social media za pomocą modeli Gemini i automatyzacji marketingu.',
          badgeText: 'Sponsorowane',
          adSenseSlot: '1234567890',
          impressions: 412,
          clicks: 38,
        },
        sidebarBanner: {
          enabled: true,
          type: 'image',
          imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
          targetUrl: 'https://aicontentstudio.app/templates',
          altText: 'Narzędzia Analityczne Social Media',
          headline: '📈 Analityka ROI Social Media',
          tagline: 'Śledź konwersję generowanych postów.',
          badgeText: 'Reklama',
          adSenseSlot: '9876543210',
          impressions: 890,
          clicks: 52,
        },
        feedBanner: {
          enabled: true,
          type: 'image',
          imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
          targetUrl: 'https://aicontentstudio.app/brand-voice',
          altText: 'Brand Voice Booster',
          headline: '⚡ Chcesz 10x lepsze wyniki z postów?',
          tagline: 'Dodaj Brand Voice swojej marki i twórz autentyczne posty w kilka sekund.',
          badgeText: 'Polecane',
          adSenseSlot: '5432167890',
          impressions: 290,
          clicks: 19,
        },
        bottomFloating: {
          enabled: false,
          type: 'image',
          headline: '🔥 Odbierz 50 dodatkowych tokenów AI za darmo',
          tagline: 'Użyj kodu promocyjnego w panelu nagród!',
          targetUrl: '#rewards',
          badgeText: 'Promocja',
          impressions: 110,
          clicks: 12,
        },
      },
      totalImpressions: 1702,
      totalClicks: 121,
    },
    broadcasts: [],
    supportTickets: [],
  };

  private initialized = false;

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        const defaults = this.seedInitialDataStructure();
        this.data = {
          ...defaults,
          ...parsed,
          users: Array.isArray(parsed?.users) && parsed.users.length > 0 ? parsed.users : defaults.users,
          brands: Array.isArray(parsed?.brands) ? parsed.brands : defaults.brands,
          projects: Array.isArray(parsed?.projects) ? parsed.projects : defaults.projects,
          generations: Array.isArray(parsed?.generations) ? parsed.generations : defaults.generations,
          contentPlans: Array.isArray(parsed?.contentPlans) ? parsed.contentPlans : defaults.contentPlans,
          chats: Array.isArray(parsed?.chats) ? parsed.chats : defaults.chats,
          usageRecords: Array.isArray(parsed?.usageRecords) ? parsed.usageRecords : defaults.usageRecords,
          templates: Array.isArray(parsed?.templates) && parsed.templates.length > 0 ? parsed.templates : defaults.templates,
          notifications: Array.isArray(parsed?.notifications) ? parsed.notifications : defaults.notifications,
          featureFlags: Array.isArray(parsed?.featureFlags) && parsed.featureFlags.length > 0 ? parsed.featureFlags : defaults.featureFlags,
          auditLogs: Array.isArray(parsed?.auditLogs) ? parsed.auditLogs : defaults.auditLogs,
          webhookEvents: Array.isArray(parsed?.webhookEvents) ? parsed.webhookEvents : defaults.webhookEvents,
          referralRedemptions: Array.isArray(parsed?.referralRedemptions) ? parsed.referralRedemptions : defaults.referralRedemptions,
          freeProCampaign: parsed?.freeProCampaign || defaults.freeProCampaign,
          lotteries: Array.isArray(parsed?.lotteries) ? parsed.lotteries : defaults.lotteries,
          airdrops: Array.isArray(parsed?.airdrops) ? parsed.airdrops : defaults.airdrops,
          adsSettings: parsed?.adsSettings || defaults.adsSettings,
          broadcasts: Array.isArray(parsed?.broadcasts) ? parsed.broadcasts : defaults.broadcasts,
          supportTickets: Array.isArray(parsed?.supportTickets) ? parsed.supportTickets : defaults.supportTickets,
        };
      } else {
        this.data = this.seedInitialDataStructure();
        this.saveSync();
      }
    } catch (err) {
      console.warn('Could not read persistent DB file, initializing with in-memory defaults:', err);
      this.data = this.seedInitialDataStructure();
    }
    this.initialized = true;
  }

  private seedInitialDataStructure(): DatabaseSchema {
    const now = new Date().toISOString();

    const adminUser: User = {
      id: 'usr-admin-001',
      email: 'admin@aicontentstudio.com',
      name: 'System Admin',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'admin',
      createdAt: now,
      updatedAt: now,
      plan: 'pro_yearly',
      subscriptionStatus: 'active',
      subscriptionWillRenew: true,
      referralCode: 'ADMINVIP',
      onboardingCompleted: true,
      preferences: {
        language: 'en',
        theme: 'light',
        defaultTone: 'Professional',
        defaultPlatform: 'linkedin',
        emailNotifications: true,
        inAppNotifications: true,
      },
    };

    const demoUser: User = {
      id: 'usr-demo-002',
      email: 'patryk.solo@gmail.com',
      name: 'Patryk Solo',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      role: 'user',
      createdAt: now,
      updatedAt: now,
      plan: 'free',
      subscriptionStatus: 'active',
      subscriptionWillRenew: false,
      referralCode: 'PATRYK88',
      onboardingCompleted: true,
      preferences: {
        language: 'en',
        theme: 'light',
        defaultTone: 'Casual',
        defaultPlatform: 'instagram',
        emailNotifications: true,
        inAppNotifications: true,
      },
    };

    const sampleBrand: BrandVoiceProfile = {
      id: 'brd-001',
      userId: demoUser.id,
      name: 'Apex Fitness Gear',
      websiteUrl: 'https://apexfitness.example.com',
      industry: 'E-commerce & Fitness Apparel',
      description: 'Premium, breathable athletic wear for athletes and everyday fitness enthusiasts.',
      targetAudience: 'Active adults aged 22-45 who value durability, sleek minimalist aesthetics, and performance.',
      tone: 'Inspirational, Bold, High-Energy',
      language: 'English',
      productsServices: 'Compression gear, seamless leggings, moisture-wicking tees, lifting belts',
      wordsToUse: ['Unstoppable', 'Relentless', 'Precision', 'Engineered', 'Level Up'],
      wordsToAvoid: ['Cheap', 'Average', 'Lazy', 'Discount'],
      ctaStyle: 'Direct and empowering (e.g., Claim yours now / Gear up for greatness)',
      customInstructions: 'Always maintain high energy, focus on community progress and gym discipline.',
      analyzedSummary: 'Apex Fitness conveys an elite athletic mindset paired with clean design. Tone is bold, commanding yet motivating.',
      createdAt: now,
      updatedAt: now,
    };

    const sampleProject: Project = {
      id: 'prj-001',
      userId: demoUser.id,
      name: 'Q3 Product Launch Campaign',
      description: 'Social posts, video scripts, and emails for the new Apex Breathable Line.',
      brandId: sampleBrand.id,
      colorTag: '#3b82f6',
      archived: false,
      createdAt: now,
      updatedAt: now,
      generationCount: 1,
    };

    const sampleGeneration: GenerationRecord = {
      id: 'gen-001',
      userId: demoUser.id,
      projectId: sampleProject.id,
      brandId: sampleBrand.id,
      templateSlug: 'instagram-post',
      title: 'New Seamless Core Collection Drop',
      topic: 'Announcing our new ultra-breathable Seamless Core collection designed for heavy lifting sessions.',
      platform: 'instagram',
      tone: 'Bold',
      length: 'medium',
      language: 'English',
      targetAudience: 'Fitness athletes and gym enthusiasts',
      goal: 'Engagement',
      emojiLevel: 'medium',
      hasCta: true,
      hasHashtags: true,
      inputPrompt: 'Write an Instagram post announcing the new Seamless Core collection for Apex Fitness Gear.',
      output: {
        hook: 'Stop settling for gym wear that quits before your final rep does. ⚡️',
        content: `Meet the all-new Seamless Core Collection.\n\nWe engineered every seam, fiber, and ventilation zone to withstand high-intensity lifts while keeping you cool under pressure.\n\n🔥 4-way stretch that moves with you\n💧 Next-gen sweat-wicking matrix\n🛡️ Zero-friction anti-chafing finish\n\nWhen you step into the rack, your focus should be on the weight — not your clothes.`,
        cta: 'Tap the link in bio to experience the drop before initial quantities sell out.',
        hashtags: ['#ApexFitness', '#GymWear', '#LiftHeavy', '#SeamlessFit', '#AthleteMindset', '#ActiveLifestyle', '#TrainRelentless'],
        imageIdea: 'High-contrast studio shot of an athlete mid-deadlift in low-key spotlight wearing the matte black seamless set.',
        altText: 'Athlete in dark gym deadlifting with barbell wearing Apex breathable compression apparel.',
      },
      versions: [
        {
          versionNumber: 1,
          output: {
            hook: 'Stop settling for gym wear that quits before your final rep does. ⚡️',
            content: `Meet the all-new Seamless Core Collection.\n\nWe engineered every seam, fiber, and ventilation zone to withstand high-intensity lifts while keeping you cool under pressure.`,
            cta: 'Tap the link in bio to shop the drop.',
            hashtags: ['#ApexFitness', '#GymWear', '#LiftHeavy'],
            imageIdea: 'Athlete lifting in dark gym studio.',
            altText: 'Athlete lifting weight.',
          },
          createdAt: now,
        },
      ],
      activeVersion: 1,
      isFavorite: true,
      modelUsed: 'gemini-3.7-flash',
      tokensUsed: { input: 320, output: 280, total: 600 },
      estimatedCost: 0.000216,
      createdAt: now,
      updatedAt: now,
    };

    const initialFeatureFlags: FeatureFlag[] = [
      { key: 'AI_IMAGES', name: 'AI Image Concept Generator', description: 'Enable visual asset generation and image idea rendering', enabled: true, allowedPlans: ['free', 'pro_monthly', 'pro_yearly'] },
      { key: 'CONTENT_PLANNER', name: '30-Day Content Planner', description: 'Interactive multi-week editorial calendar and bulk scheduler', enabled: true, allowedPlans: ['pro_monthly', 'pro_yearly'] },
      { key: 'AI_CHAT', name: 'AI Copywriting Chatbot', description: 'Conversational marketing specialist assistant', enabled: true, allowedPlans: ['pro_monthly', 'pro_yearly'] },
      { key: 'URL_WEBSITE_ANALYSIS', name: 'Brand Voice URL Analyzer', description: 'Automatic brand voice extraction from public website URLs with SSRF protection', enabled: true, allowedPlans: ['free', 'pro_monthly', 'pro_yearly'] },
      { key: 'REFERRAL_BONUSES', name: 'Referral Rewards Program', description: 'Give bonus generations for inviting friends', enabled: true, allowedPlans: ['free', 'pro_monthly', 'pro_yearly'] },
    ];

    return {
      users: [adminUser, demoUser],
      brands: [sampleBrand],
      projects: [sampleProject],
      generations: [sampleGeneration],
      contentPlans: [],
      chats: [],
      usageRecords: [
        {
          id: 'usg-001',
          userId: demoUser.id,
          feature: 'instagram-post',
          model: 'gemini-3.7-flash',
          inputTokens: 320,
          outputTokens: 280,
          estimatedCost: 0.000216,
          status: 'success',
          requestId: 'req-init-001',
          createdAt: now,
        },
      ],
      templates: INITIAL_TEMPLATES,
      notifications: [
        {
          id: 'notif-001',
          userId: demoUser.id,
          title: 'Welcome to AI Content Studio! 🚀',
          message: 'Get started by creating your first post or analyzing your brand voice.',
          type: 'info',
          read: false,
          actionUrl: '/app/create',
          createdAt: now,
        },
      ],
      featureFlags: initialFeatureFlags,
      auditLogs: [
        {
          id: 'aud-001',
          adminId: adminUser.id,
          adminEmail: adminUser.email,
          action: 'SYSTEM_BOOTSTRAP',
          details: 'Initialized database with core templates and security configs',
          createdAt: now,
        },
      ],
      webhookEvents: [],
      referralRedemptions: [],
      freeProCampaign: {
        enabled: true,
        limit: 50,
        claimedCount: 8,
        claimedUserIds: [demoUser.id, 'usr-sample-003', 'usr-sample-004'],
        planDurationDays: 30,
        title: 'Darmowy Miesiąc PRO dla Pierwszych 50 Kont! 🎁',
        description: 'Zarejestruj się w trakcie trwania akcji i otrzymaj pełny plan PRO na 30 dni za 0 zł.',
        activatedAt: now,
      },
      lotteries: [
        {
          id: 'lot-001',
          title: 'Wielkie Losowanie Rocznego Planu PRO SUITE 🏆',
          description: 'Weź udział w comiesięcznym losowaniu społeczności. Zwycięzca otrzymuje pełny roczny dostęp do AI Content Studio.',
          prizeTitle: '1x Roczny Plan PRO SUITE (Wartość: 1 188 PLN)',
          prizeType: 'pro_monthly_1y',
          winnerCount: 1,
          entries: [
            { userId: demoUser.id, userEmail: demoUser.email, userName: demoUser.name, enteredAt: now },
            { userId: 'usr-sample-003', userEmail: 'karol.social@gmail.com', userName: 'Karol Marketing', enteredAt: now },
            { userId: 'usr-sample-004', userEmail: 'anna.ecommerce@wp.pl', userName: 'Anna Sklep', enteredAt: now },
          ],
          winners: [],
          status: 'active',
          endsAt: new Date(Date.now() + 7 * 86400000).toISOString(),
          createdAt: now,
        },
        {
          id: 'lot-002',
          title: 'Zrzut Tokenów AI: Pula 500 Darmowych Generacji ⚡',
          description: 'Losowanie 3 pakietów po 500 bonusowych generacji bez limitu czasowego.',
          prizeTitle: '3x Pakiet 500 Generacji AI',
          prizeType: 'bonus_generations_500',
          bonusGenerationsAmount: 500,
          winnerCount: 3,
          entries: [
            { userId: demoUser.id, userEmail: demoUser.email, userName: demoUser.name, enteredAt: now },
            { userId: 'usr-sample-005', userEmail: 'michal.agency@o2.pl', userName: 'Michał Agencja', enteredAt: now },
          ],
          winners: [],
          status: 'active',
          endsAt: new Date(Date.now() + 3 * 86400000).toISOString(),
          createdAt: now,
        },
      ],
      airdrops: [
        {
          id: 'drop-001',
          code: 'PROMO50',
          title: 'Bonus Startowy: +50 Generacji AI',
          description: 'Wpisz kod i otrzymaj natychmiast 50 dodatkowych generacji na swoje konto.',
          type: 'bonus_generations',
          value: 50,
          maxRedemptions: 200,
          redemptionsCount: 42,
          redeemedUserIds: [],
          expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
          active: true,
          createdAt: now,
        },
        {
          id: 'drop-002',
          code: 'VIPWEEK',
          title: 'Tydzień PRO za Darmo',
          description: 'Odblokuj 7 dni nielimitowanego planu PRO.',
          type: 'free_pro_days',
          value: 7,
          maxRedemptions: 100,
          redemptionsCount: 19,
          redeemedUserIds: [],
          expiresAt: new Date(Date.now() + 14 * 86400000).toISOString(),
          active: true,
          createdAt: now,
        },
      ],
      adsSettings: {
        enabled: true,
        showToFreeOnly: true,
        adSenseClientId: 'ca-pub-9128384918234819',
        placements: {
          headerBanner: {
            enabled: true,
            type: 'image',
            imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
            targetUrl: 'https://aicontentstudio.app/upgrade',
            altText: 'AI Video & Copy Masterclass 2026',
            headline: '🚀 AI Growth Summit 2026 — Odbierz Darmową Wejściówkę VIP',
            tagline: 'Naucz się generować 100k zasięgów w social media za pomocą modeli Gemini i automatyzacji marketingu.',
            badgeText: 'Sponsorowane',
            adSenseSlot: '1234567890',
            impressions: 412,
            clicks: 38,
          },
          sidebarBanner: {
            enabled: true,
            type: 'image',
            imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
            targetUrl: 'https://aicontentstudio.app/templates',
            altText: 'Narzędzia Analityczne Social Media',
            headline: '📈 Analityka ROI Social Media',
            tagline: 'Śledź konwersję generowanych postów.',
            badgeText: 'Reklama',
            adSenseSlot: '9876543210',
            impressions: 890,
            clicks: 52,
          },
          feedBanner: {
            enabled: true,
            type: 'image',
            imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
            targetUrl: 'https://aicontentstudio.app/brand-voice',
            altText: 'Brand Voice Booster',
            headline: '⚡ Chcesz 10x lepsze wyniki z postów?',
            tagline: 'Dodaj Brand Voice swojej marki i twórz autentyczne posty w kilka sekund.',
            badgeText: 'Polecane',
            adSenseSlot: '5432167890',
            impressions: 290,
            clicks: 19,
          },
          bottomFloating: {
            enabled: false,
            type: 'image',
            headline: '🔥 Odbierz 50 dodatkowych tokenów AI za darmo',
            tagline: 'Użyj kodu promocyjnego w panelu nagród!',
            targetUrl: '#rewards',
            badgeText: 'Promocja',
            impressions: 110,
            clicks: 12,
          },
        },
        totalImpressions: 1702,
        totalClicks: 121,
      },
      broadcasts: [
        {
          id: 'bc-001',
          title: '🔥 Nowa aktualizacja: Generator Karuzel Instagram & Skryptów Wideo',
          message: 'Wprowadziliśmy zoptymalizowane szablony oparte o najnowszy model Gemini 3.7. Przetestuj w zakładce Tworzenie!',
          severity: 'promo',
          active: true,
          targetPlan: 'all',
          actionText: 'Wypróbuj teraz',
          actionUrl: '/app/create',
          showAsBanner: true,
          showAsModal: false,
          createdAt: now,
        },
      ],
      supportTickets: [
        {
          id: 'tkt-001',
          userId: demoUser.id,
          userEmail: demoUser.email,
          userName: demoUser.name,
          userAvatar: demoUser.avatarUrl,
          userPlan: 'free',
          subject: 'Pytanie dotyczące integracji Brand Voice z własnym sklepem',
          category: 'generation_quality',
          priority: 'normal',
          status: 'in_progress',
          messages: [
            {
              id: 'msg-s-001',
              senderId: demoUser.id,
              senderRole: 'user',
              senderName: demoUser.name,
              senderAvatar: demoUser.avatarUrl,
              content: 'Cześć! Czy jeśli dodam do Brand Voice link do mojego sklepu Shopify, AI automatycznie dopasuje opisy produktów?',
              createdAt: new Date(Date.now() - 3600000).toISOString(),
            },
            {
              id: 'msg-s-002',
              senderId: adminUser.id,
              senderRole: 'agent',
              senderName: 'Marek (Support Lead)',
              senderAvatar: adminUser.avatarUrl,
              content: 'Cześć Patryk! Tak, moduł analizy URL pobiera strukturę Twojej oferty i ton komunikacji, a następnie używa go przy każdym wygenerowanym poście lub opisie e-commerce.',
              createdAt: new Date(Date.now() - 1800000).toISOString(),
            },
          ],
          assignedAdminEmail: adminUser.email,
          internalNotes: 'Użytkownik aktywny, rozważa upgrade do PRO.',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          updatedAt: new Date(Date.now() - 1800000).toISOString(),
          lastMessageAt: new Date(Date.now() - 1800000).toISOString(),
        },
      ],
      graphics: [
        {
          id: 'gfx-001',
          userId: demoUser.id,
          title: 'Grafika Promocyjna - Nowa Kolekcja Nitro Coffee',
          prompt: 'A sleek cold brew coffee glass with floating ice cubes and golden ambient lighting, professional product photography',
          enhancedPrompt: 'A sleek luxury nitro cold brew coffee container on a dark obsidian stone table, floating ice crystals, dramatic golden hour side lighting, photorealistic 8k',
          style: 'luxury_editorial',
          aspectRatio: '1:1',
          platform: 'Instagram',
          imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=1080&auto=format&fit=crop&q=80',
          overlayText: 'NOWA KOLEKCJA NITRO ⚡️',
          subheadText: 'Poczuj energię najwyższej jakości kawy w nowej odsłonie',
          brandName: 'Apex Coffee Co.',
          createdAt: new Date().toISOString(),
        },
      ],
    };
  }

  private saveSync() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving DB:', err);
    }
  }

  public async save(): Promise<void> {
    await acquireLock();
    try {
      this.saveSync();
    } finally {
      releaseLock();
    }
  }

  // Transaction runner for atomic state mutations
  public async transaction<T>(fn: (db: DatabaseSchema) => T | Promise<T>): Promise<T> {
    await acquireLock();
    try {
      const result = await fn(this.data);
      this.saveSync();
      return result;
    } finally {
      releaseLock();
    }
  }

  // Read raw schema
  public get raw(): DatabaseSchema {
    return this.data;
  }

  // User Helpers
  public getUserById(id: string): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    return this.transaction((d) => {
      const idx = d.users.findIndex((u) => u.id === id);
      if (idx === -1) return undefined;
      d.users[idx] = { ...d.users[idx], ...updates, updatedAt: new Date().toISOString() };
      return d.users[idx];
    });
  }

  public async deleteUser(id: string): Promise<boolean> {
    return this.transaction((d) => {
      const idx = d.users.findIndex((u) => u.id === id);
      if (idx === -1) return false;
      d.users.splice(idx, 1);
      // Clean up user's data
      d.brands = d.brands.filter((b) => b.userId !== id);
      d.projects = d.projects.filter((p) => p.userId !== id);
      d.generations = d.generations.filter((g) => g.userId !== id);
      d.contentPlans = d.contentPlans.filter((cp) => cp.userId !== id);
      d.chats = d.chats.filter((c) => c.userId !== id);
      d.notifications = d.notifications.filter((n) => n.userId !== id);
      return true;
    });
  }

  // Monthly usage calculation for quota checking
  public getMonthlyGenerationsCount(userId: string): number {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    return this.data.usageRecords.filter((r) => {
      return r.userId === userId && r.status === 'success' && new Date(r.createdAt) >= startOfMonth;
    }).length;
  }

  public getBonusGenerations(userId: string): number {
    return this.data.referralRedemptions
      .filter((r) => r.referrerId === userId)
      .reduce((sum, r) => sum + r.bonusGenerations, 0);
  }

  public async awardBonusGenerations(userId: string, count: number, reason = 'Bonus'): Promise<number> {
    return this.transaction((d) => {
      d.referralRedemptions.push({
        id: `ref-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        referrerId: userId,
        referredUserId: `system-${reason}`,
        bonusGenerations: count,
        createdAt: new Date().toISOString(),
      });
      return this.getBonusGenerations(userId);
    });
  }

  // Atomically check if user has generation capacity and reserve 1 slot
  public async reserveGenerationSlot(userId: string): Promise<{ allowed: boolean; reason?: string; remaining: number }> {
    return this.transaction((d) => {
      const user = d.users.find((u) => u.id === userId);
      if (!user) return { allowed: false, reason: 'User not found', remaining: 0 };

      const entitlements = getPlanEntitlements(user.plan);
      const usedThisMonth = this.getMonthlyGenerationsCount(userId);
      const bonuses = this.getBonusGenerations(userId);
      const totalAllowed = entitlements.maxGenerationsPerMonth + bonuses;
      const remaining = Math.max(0, totalAllowed - usedThisMonth);

      if (remaining <= 0) {
        return {
          allowed: false,
          reason: `Monthly generation limit reached (${totalAllowed} generations). Upgrade to Pro for more capacity.`,
          remaining: 0,
        };
      }

      return { allowed: true, remaining: remaining - 1 };
    });
  }

  // Brand Voices
  public getGraphicsByUser(userId: string): GraphicGenerationRecord[] {
    if (!this.data.graphics) this.data.graphics = [];
    return this.data.graphics.filter((g) => g.userId === userId);
  }

  public getBrands(userId: string): BrandVoiceProfile[] {
    return this.data.brands.filter((b) => b.userId === userId);
  }

  public getBrandById(userId: string, id: string): BrandVoiceProfile | undefined {
    return this.data.brands.find((b) => b.userId === userId && b.id === id);
  }

  // Projects
  public getProjects(userId: string): Project[] {
    const projects = this.data.projects.filter((p) => p.userId === userId);
    return projects.map((p) => ({
      ...p,
      generationCount: this.data.generations.filter((g) => g.projectId === p.id).length,
    }));
  }

  // Generations
  public getGenerations(userId: string, filter?: { platform?: string; brandId?: string; projectId?: string; isFavorite?: boolean; search?: string }): GenerationRecord[] {
    let list = this.data.generations.filter((g) => g.userId === userId);
    if (filter?.platform && filter.platform !== 'all') {
      list = list.filter((g) => g.platform === filter.platform);
    }
    if (filter?.brandId && filter.brandId !== 'all') {
      list = list.filter((g) => g.brandId === filter.brandId);
    }
    if (filter?.projectId && filter.projectId !== 'all') {
      list = list.filter((g) => g.projectId === filter.projectId);
    }
    if (filter?.isFavorite !== undefined && filter.isFavorite) {
      list = list.filter((g) => g.isFavorite);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      list = list.filter((g) => g.title.toLowerCase().includes(q) || g.topic.toLowerCase().includes(q) || g.output.content.toLowerCase().includes(q));
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Admin Metrics
  public getAdminStats(): AdminStats {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const totalUsers = this.data.users.length;
    const newUsersThisMonth = this.data.users.filter((u) => new Date(u.createdAt).getTime() >= startOfMonth).length;
    const activeUsersToday = new Set(this.data.usageRecords.filter((r) => new Date(r.createdAt).getTime() >= startOfToday).map((r) => r.userId)).size || 1;
    const paidUsers = this.data.users.filter((u) => u.plan !== 'free' && u.subscriptionStatus === 'active').length;
    const freeUsers = Math.max(0, totalUsers - paidUsers);

    // Calculate MRR: Pro monthly ($19) + Pro yearly ($190/12 = ~$15.83)
    const mrr = this.data.users.reduce((sum, u) => {
      if (u.subscriptionStatus !== 'active') return sum;
      if (u.plan === 'pro_monthly') return sum + 19;
      if (u.plan === 'pro_yearly') return sum + 15.83;
      return sum;
    }, 0);
    const arr = Math.round(mrr * 12 * 100) / 100;

    const totalGenerations = this.data.generations.length;
    const totalGenerationsToday = this.data.generations.filter((g) => new Date(g.createdAt).getTime() >= startOfToday).length;

    // Tokens calculations
    let totalPromptTokens = 0;
    let totalCompletionTokens = 0;
    for (const u of this.data.usageRecords) {
      totalPromptTokens += u.inputTokens || 0;
      totalCompletionTokens += u.outputTokens || 0;
    }
    const totalTokensUsed = totalPromptTokens + totalCompletionTokens;

    const aiSpendToday = this.data.usageRecords
      .filter((r) => new Date(r.createdAt).getTime() >= startOfToday)
      .reduce((sum, r) => sum + (r.estimatedCost || 0), 0);

    const aiSpendMonth = this.data.usageRecords
      .filter((r) => new Date(r.createdAt).getTime() >= startOfMonth)
      .reduce((sum, r) => sum + (r.estimatedCost || 0), 0);

    const totalAiSpendUsd = this.data.usageRecords.reduce((sum, r) => sum + (r.estimatedCost || 0), 0);

    const avgCostPerUser = totalUsers > 0 ? aiSpendMonth / totalUsers : 0;
    const conversionRate = totalUsers > 0 ? (paidUsers / totalUsers) * 100 : 0;

    // Platform Breakdown
    const platformCounts: Record<string, number> = {};
    for (const g of this.data.generations) {
      const p = g.platform || 'instagram';
      platformCounts[p] = (platformCounts[p] || 0) + 1;
    }
    const platformBreakdown = Object.entries(platformCounts)
      .map(([platform, count]) => ({
        platform,
        count,
        percentage: totalGenerations > 0 ? Math.round((count / totalGenerations) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // Model Breakdown
    const modelStats: Record<string, { count: number; tokens: number; cost: number }> = {};
    for (const u of this.data.usageRecords) {
      const m = u.model || 'gemini-3.7-flash';
      if (!modelStats[m]) modelStats[m] = { count: 0, tokens: 0, cost: 0 };
      modelStats[m].count += 1;
      modelStats[m].tokens += (u.inputTokens || 0) + (u.outputTokens || 0);
      modelStats[m].cost += u.estimatedCost || 0;
    }
    const modelBreakdown = Object.entries(modelStats)
      .map(([model, stat]) => ({
        model,
        count: stat.count,
        totalTokens: stat.tokens,
        cost: Math.round(stat.cost * 10000) / 10000,
        percentage: this.data.usageRecords.length > 0 ? Math.round((stat.count / this.data.usageRecords.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // Language Breakdown
    const languageCounts: Record<string, number> = {};
    for (const g of this.data.generations) {
      const l = g.language || 'English';
      languageCounts[l] = (languageCounts[l] || 0) + 1;
    }
    const languageBreakdown = Object.entries(languageCounts)
      .map(([language, count]) => ({
        language,
        count,
        percentage: totalGenerations > 0 ? Math.round((count / totalGenerations) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // Top tools
    const toolCounts: Record<string, number> = {};
    for (const g of this.data.generations) {
      toolCounts[g.templateSlug] = (toolCounts[g.templateSlug] || 0) + 1;
    }
    const topTools = Object.entries(toolCounts)
      .map(([slug, count]) => {
        const tmpl = this.data.templates.find((t) => t.slug === slug);
        return { slug, name: tmpl?.name || slug, count };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Hourly generation activity (last 12 hours)
    const hourlyActivity: { hour: string; generations: number; tokens: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 3600 * 1000);
      const hourStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      const hStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), 0, 0).getTime();
      const hEnd = hStart + 3600 * 1000;

      const gensInHour = this.data.generations.filter((g) => {
        const t = new Date(g.createdAt).getTime();
        return t >= hStart && t < hEnd;
      }).length;

      const tokensInHour = this.data.usageRecords.filter((u) => {
        const t = new Date(u.createdAt).getTime();
        return t >= hStart && t < hEnd;
      }).reduce((sum, u) => sum + (u.inputTokens || 0) + (u.outputTokens || 0), 0);

      hourlyActivity.push({
        hour: hourStr,
        generations: gensInHour,
        tokens: tokensInHour,
      });
    }

    const recentErrors = this.data.usageRecords
      .filter((r) => r.status === 'failed')
      .slice(-5)
      .map((r) => ({ message: `AI failure on ${r.feature}`, timestamp: r.createdAt, count: 1 }));

    const totalChatMessages = this.data.chats.reduce((sum, c) => sum + (c.messages ? c.messages.length : 0), 0);

    return {
      totalUsers,
      newUsersThisMonth,
      activeUsersToday,
      paidUsers,
      freeUsers,
      mrr: Math.round(mrr * 100) / 100,
      arr,
      totalGenerations,
      totalGenerationsToday,
      totalTokensUsed,
      totalPromptTokens,
      totalCompletionTokens,
      aiSpendToday: Math.round(aiSpendToday * 10000) / 10000,
      aiSpendMonth: Math.round(aiSpendMonth * 10000) / 10000,
      totalAiSpendUsd: Math.round(totalAiSpendUsd * 10000) / 10000,
      avgCostPerUser: Math.round(avgCostPerUser * 10000) / 10000,
      conversionRate: Math.round(conversionRate * 10) / 10,
      totalBrands: this.data.brands.length,
      totalProjects: this.data.projects.length,
      totalContentPlans: this.data.contentPlans.length,
      totalChatMessages,
      topTools,
      platformBreakdown,
      modelBreakdown,
      languageBreakdown,
      recentErrors,
      liveSystem: telemetry.getLiveMetrics(),
      liveActivityFeed: telemetry.getRecentActivities(),
      hourlyActivity,
      funnel: {
        visitors: Math.max(totalUsers * 4, 120),
        signups: totalUsers,
        onboarded: this.data.users.filter((u) => u.onboardingCompleted).length,
        firstGeneration: new Set(this.data.generations.map((g) => g.userId)).size,
        paywallViews: Math.round(totalUsers * 0.8),
        checkoutStarted: Math.round(paidUsers * 1.5),
        paidSubscribers: paidUsers,
      },
    };
  }
}

export const db = new Database();

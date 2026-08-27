export type Language = 'en' | 'pl' | 'de';

export interface TranslationSchema {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    create: string;
    graphics: string;
    rewrite: string;
    planner: string;
    brandVoice: string;
    chat: string;
    projects: string;
    history: string;
    admin: string;
    settings: string;
    pricing: string;
    landing: string;
    upgrade: string;
    workspaceSection: string;
    systemSection: string;
    searchPlaceholder: string;
    defaultVoice: string;
    standardVoice: string;
    notifications: string;
    noNotifications: string;
    updates: string;
    logout: string;
    selectLanguage: string;
    plan: string;
  };
  dashboard: {
    greeting: string;
    badge: string;
    subtitle: string;
    whatToCreate: string;
    quickCreate: string;
    recentGenerations: string;
    popularTools: string;
    popularToolsSub: string;
    viewAllTools: string;
    myProjects: string;
    myProjectsSub: string;
    noGenerationsYet: string;
    noGenerationsSub: string;
    createFirstPost: string;
    ideaOfTheDay: string;
    ideaOfTheDayQuote: string;
    useThisAngle: string;
    monthlyUsage: string;
    generationsLeft: string;
    viewAll: string;
    viewHistory: string;
    startGenerating: string;
    activeBrands: string;
    brandVoiceSub: string;
    quickStats: string;
    copy: string;
    viewFullOutput: string;
    manage: string;
    view: string;
    items: string;
    starterPlan: string;
    proPlan: string;
    removeFavorite: string;
    saveFavorite: string;
    tools: {
      instagram: { name: string; desc: string };
      tiktok: { name: string; desc: string };
      linkedin: { name: string; desc: string };
      facebook: { name: string; desc: string };
    };
  };
  generator: {
    title: string;
    subtitle: string;
    topicLabel: string;
    topicPlaceholder: string;
    platform: string;
    tone: string;
    length: string;
    language: string;
    targetAudience: string;
    goal: string;
    emojis: string;
    cta: string;
    hashtags: string;
    brandVoice: string;
    noBrand: string;
    generateBtn: string;
    generating: string;
    resultsTitle: string;
    hook: string;
    content: string;
    ctaLabel: string;
    hashtagsLabel: string;
    imageIdea: string;
    altText: string;
    copyAll: string;
    copied: string;
    saveToProject: string;
    addToFavorites: string;
    versions: string;
    quickRefine: string;
    shorten: string;
    expand: string;
    moreProfessional: string;
    moreCasual: string;
    translate: string;
    fixGrammar: string;
    viralityScore: string;
    engagementScore: string;
    retentionScore: string;
    categories: {
      all: string;
      social: string;
      video: string;
      marketing: string;
      ecommerce: string;
      blog: string;
    };
  };
  rewrite: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    modeLabel: string;
    targetLangLabel: string;
    brandVoiceLabel: string;
    rewriteBtn: string;
    rewriting: string;
    resultsTitle: string;
    copied: string;
    originalWordCount: string;
    newWordCount: string;
    modes: {
      hook: { label: string; desc: string };
      shorten: { label: string; desc: string };
      expand: { label: string; desc: string };
      professional: { label: string; desc: string };
      casual: { label: string; desc: string };
      sales: { label: string; desc: string };
      story: { label: string; desc: string };
      bullet_points: { label: string; desc: string };
      translate: { label: string; desc: string };
      fix_grammar: { label: string; desc: string };
    };
  };
  planner: {
    title: string;
    subtitle: string;
    generateCalendar: string;
    generatingPlan: string;
    allStatus: string;
    idea: string;
    draft: string;
    ready: string;
    published: string;
    createPostForDay: string;
    day: string;
    platformFilter: string;
    brandFilter: string;
    totalDays: string;
  };
  brandVoice: {
    title: string;
    subtitle: string;
    createNew: string;
    urlAnalyzer: string;
    urlPlaceholder: string;
    analyzeBtn: string;
    analyzing: string;
    brandName: string;
    industry: string;
    description: string;
    targetAudience: string;
    tone: string;
    wordsToUse: string;
    wordsToAvoid: string;
    ctaStyle: string;
    summary: string;
    saveProfile: string;
    noProfiles: string;
  };
  chat: {
    title: string;
    subtitle: string;
    newSession: string;
    selectPersona: string;
    selectModel: string;
    placeholder: string;
    send: string;
    clear: string;
    exportMarkdown: string;
    exportJson: string;
  };
  projects: {
    title: string;
    subtitle: string;
    createNew: string;
    projectName: string;
    projectDesc: string;
    brandAssociation: string;
    createBtn: string;
    noProjects: string;
    postsCount: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allPlatforms: string;
    favoritesOnly: string;
    noHistory: string;
    copy: string;
    delete: string;
  };
  settings: {
    title: string;
    subtitle: string;
    profile: string;
    preferences: string;
    displayLanguage: string;
    appearance: string;
    lightMode: string;
    darkMode: string;
    subscription: string;
    currentPlan: string;
    upgradeBtn: string;
    referralTitle: string;
    referralDesc: string;
    copyLink: string;
    copiedLink: string;
    dataExport: string;
    exportJson: string;
    deleteAccount: string;
    deleteWarning: string;
  };
  pricing: {
    title: string;
    subtitle: string;
    freeTitle: string;
    proMonthly: string;
    proYearly: string;
    monthly: string;
    yearly: string;
    billedYearly: string;
    startFree: string;
    upgradeNow: string;
    currentPlan: string;
    restorePurchases: string;
    features: {
      generationsFree: string;
      generationsProMonthly: string;
      generationsProYearly: string;
      brandVoicesFree: string;
      brandVoicesPro: string;
      plannerFree: string;
      plannerPro: string;
      modelsFree: string;
      modelsPro: string;
      export: string;
    };
  };
  search: {
    placeholder: string;
    templates: string;
    generations: string;
    projects: string;
    brands: string;
    noResults: string;
    items: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    close: string;
    copy: string;
    copied: string;
    loading: string;
    error: string;
    success: string;
    search: string;
    filter: string;
    back: string;
    next: string;
    viewAll: string;
    status: string;
  };
}

export const translations: Record<Language, TranslationSchema> = {
  en: {
    appName: 'AI Content Studio',
    tagline: 'Create high-converting content in seconds with Gemini AI.',
    nav: {
      home: 'Dashboard',
      create: 'Universal Generator',
      graphics: 'AI Graphics Studio',
      rewrite: 'AI Rewrite & Polish',
      planner: '30-Day Planner',
      brandVoice: 'Brand Voice Studio',
      chat: 'AI Marketing Chat',
      projects: 'Projects',
      history: 'History & Favorites',
      admin: 'Admin & Telemetry',
      settings: 'Settings',
      pricing: 'Pricing',
      landing: 'Public Website',
      upgrade: 'Upgrade to Pro',
      workspaceSection: '(01) WORKSPACE',
      systemSection: '(02) SYSTEM',
      searchPlaceholder: 'Search workspace (CMD+K)',
      defaultVoice: 'DEFAULT VOICE',
      standardVoice: 'Standard (No Brand)',
      notifications: 'Notifications',
      noNotifications: 'No notifications yet',
      updates: 'updates',
      logout: 'Log Out',
      selectLanguage: 'SELECT LANGUAGE',
      plan: 'Plan',
    },
    dashboard: {
      greeting: 'Welcome back',
      badge: 'AI Content Marketing Engine',
      subtitle: 'Ready to generate high-converting social posts, viral video hooks, or a complete 30-day editorial calendar?',
      whatToCreate: 'What do you want to create today?',
      quickCreate: 'Quick Create',
      recentGenerations: 'Recent Generations',
      popularTools: 'Popular AI Tools',
      popularToolsSub: 'Pick a platform-optimized template or craft custom copy with your Brand Voice.',
      viewAllTools: 'View all 16+ tools',
      myProjects: 'Active Projects',
      myProjectsSub: 'Organize multi-channel launches, clients, and campaign drafts neatly.',
      noGenerationsYet: 'No content created yet.',
      noGenerationsSub: 'Select an AI template above or enter a topic to create your first high-converting copy in seconds.',
      createFirstPost: 'Generate Your First Post',
      ideaOfTheDay: '💡 Daily Content Angle',
      ideaOfTheDayQuote: '"3 mistakes people make when trying to solve [problem] — and the 1 counter-intuitive fix that actually works."',
      useThisAngle: 'Use this angle',
      monthlyUsage: 'Monthly AI Capacity',
      generationsLeft: 'generations remaining this month',
      viewAll: 'View All',
      viewHistory: 'View History',
      startGenerating: 'Start Generating',
      activeBrands: 'Active Brands',
      brandVoiceSub: 'AI uses your saved brand voice guidelines to write authentic, on-tone copy every single time.',
      quickStats: 'Quick Statistics',
      copy: 'Copy',
      viewFullOutput: 'View Full Output',
      manage: 'Manage',
      view: 'View',
      items: 'items',
      starterPlan: 'STARTER',
      proPlan: 'PRO SUITE',
      removeFavorite: 'Remove Favorite',
      saveFavorite: 'Save Favorite',
      tools: {
        instagram: {
          name: 'Instagram Post & Carousel',
          desc: 'Viral hooks, carousel slides, and engaging caption copy',
        },
        tiktok: {
          name: 'TikTok / Reels Video Script',
          desc: '0-3s visual hook, scene breakdown, and voiceover audio script',
        },
        linkedin: {
          name: 'LinkedIn Thought Leadership',
          desc: 'Data-driven business insights, spacing, and personal branding',
        },
        facebook: {
          name: 'High-Converting Facebook Ad',
          desc: 'AIDA / PAS structured direct-response advertising copy',
        },
      },
    },
    generator: {
      title: 'AI Content Generator',
      subtitle: 'Generate omnichannel social posts, viral video hooks, and advertising copy.',
      topicLabel: 'Topic, Product, or Content Idea',
      topicPlaceholder: 'e.g. Announcing our new summer collection with 20% off for early birds...',
      platform: 'Platform',
      tone: 'Tone of Voice',
      length: 'Content Length',
      language: 'Output Language',
      targetAudience: 'Target Audience',
      goal: 'Primary Goal',
      emojis: 'Emoji Density',
      cta: 'Include Call to Action (CTA)',
      hashtags: 'Include Hashtags',
      brandVoice: 'Brand Voice Profile',
      noBrand: 'None (Standard Voice)',
      generateBtn: 'Generate Content with Gemini',
      generating: 'Crafting high-converting copy with AI...',
      resultsTitle: 'Generated Output',
      hook: 'Hook (0-3s attention grabber)',
      content: 'Core Content',
      ctaLabel: 'Call to Action',
      hashtagsLabel: 'Hashtags',
      imageIdea: 'Visual Concept & Art Direction',
      altText: 'Image Alt Text',
      copyAll: 'Copy Complete Post',
      copied: 'Copied to Clipboard!',
      saveToProject: 'Save to Project',
      addToFavorites: 'Favorite',
      versions: 'Variant',
      quickRefine: 'Quick AI Refinements',
      shorten: 'Shorten',
      expand: 'Expand',
      moreProfessional: 'More Professional',
      moreCasual: 'More Casual',
      translate: 'Translate',
      fixGrammar: 'Fix Grammar & Flow',
      viralityScore: 'Hook Virality Index',
      engagementScore: 'Engagement Probability',
      retentionScore: 'Attention Retention',
      categories: {
        all: 'All Templates',
        social: 'Social Media',
        video: 'Video & TikTok',
        marketing: 'Ads & Campaigns',
        ecommerce: 'E-Commerce',
        blog: 'Blog & SEO',
      },
    },
    rewrite: {
      title: 'AI Content Rewrite & Polish',
      subtitle: 'Refine existing copy, sharpen viral hooks, or adapt tone across channels.',
      inputLabel: 'Original Text to Rewrite',
      inputPlaceholder: 'Paste your draft, article paragraph, script, or bullet points here...',
      modeLabel: 'Optimization Mode',
      targetLangLabel: 'Target Language',
      brandVoiceLabel: 'Apply Brand Voice',
      rewriteBtn: 'Rewrite with Gemini AI',
      rewriting: 'Optimizing and restructuring text...',
      resultsTitle: 'Rewritten Content',
      copied: 'Rewritten text copied!',
      originalWordCount: 'Original length',
      newWordCount: 'New length',
      modes: {
        hook: { label: 'Viral Hook', desc: 'Transform into a 0-3s scroll-stopper' },
        shorten: { label: 'Short & Punchy', desc: 'Cut fluff, 50% shorter with punch' },
        expand: { label: 'Expand & Elaborate', desc: 'Add depth, nuance and concrete examples' },
        professional: { label: 'Professional B2B', desc: 'Authoritative, boardroom-ready tone' },
        casual: { label: 'Casual & Friendly', desc: 'Conversational peer-to-peer style' },
        sales: { label: 'Direct-Response Sales', desc: 'AIDA / PAS psychological conversion triggers' },
        story: { label: 'Storytelling Angle', desc: 'Narrative tension, lesson and resolution' },
        bullet_points: { label: 'Bullet Points', desc: 'Skimmable, organized formatting' },
        translate: { label: 'Translate Language', desc: 'Accurate localized translation' },
        fix_grammar: { label: 'Grammar & Fluency', desc: 'Fix typos, punctuation and cadence' },
      },
    },
    planner: {
      title: '30-Day Content Planner',
      subtitle: 'Auto-generate a full month of strategic, omnichannel marketing themes.',
      generateCalendar: 'Generate 30-Day Editorial Plan',
      generatingPlan: 'Developing your 30-day content calendar...',
      allStatus: 'All Statuses',
      idea: 'Idea',
      draft: 'Draft',
      ready: 'Ready',
      published: 'Published',
      createPostForDay: 'Generate Full Post for this Day',
      day: 'Day',
      platformFilter: 'Filter by Platform',
      brandFilter: 'Filter by Brand',
      totalDays: 'Planned Days',
    },
    brandVoice: {
      title: 'Brand Voice Studio',
      subtitle: 'Train Gemini AI on your brand’s tone, values, audience, and style guidelines.',
      createNew: 'Create Brand Profile',
      urlAnalyzer: 'Analyze Website URL',
      urlPlaceholder: 'https://yourbrand.com',
      analyzeBtn: 'Extract Brand Voice with AI',
      analyzing: 'Safely analyzing website copy & tone...',
      brandName: 'Brand Name',
      industry: 'Industry / Niche',
      description: 'Brand Description & Mission',
      targetAudience: 'Target Customer Persona',
      tone: 'Tone of Voice',
      wordsToUse: 'Key Words to Use',
      wordsToAvoid: 'Forbidden Words',
      ctaStyle: 'CTA Style',
      summary: 'AI Voice Synthesis',
      saveProfile: 'Save Brand Profile',
      noProfiles: 'No brand profiles created yet.',
    },
    chat: {
      title: 'AI Marketing & Strategy Chat',
      subtitle: 'Brainstorm multi-channel campaigns with specialized marketing AI agents.',
      newSession: 'New Chat Session',
      selectPersona: 'Marketing AI Persona',
      selectModel: 'Gemini Model Engine',
      placeholder: 'Ask strategic questions, request headline ideas, or plan funnels...',
      send: 'Send Message',
      clear: 'Clear Conversation',
      exportMarkdown: 'Export Markdown (.md)',
      exportJson: 'Export Session (.json)',
    },
    projects: {
      title: 'Marketing Projects & Campaigns',
      subtitle: 'Organize generated copy, graphics concepts, and drafts by campaign.',
      createNew: 'New Project',
      projectName: 'Project Name',
      projectDesc: 'Description / Goal',
      brandAssociation: 'Associated Brand',
      createBtn: 'Create Project',
      noProjects: 'No active projects yet. Group your content into campaigns.',
      postsCount: 'Saved Content Items',
    },
    history: {
      title: 'Generation History & Favorites',
      subtitle: 'Search, review, filter, and reuse all previously generated content.',
      searchPlaceholder: 'Search by topic, keyword, or platform...',
      allPlatforms: 'All Platforms',
      favoritesOnly: 'Starred Favorites Only',
      noHistory: 'No content found matching your search.',
      copy: 'Copy',
      delete: 'Delete',
    },
    settings: {
      title: 'Account Settings & Preferences',
      subtitle: 'Manage your profile, localization, theme preferences, and data privacy.',
      profile: 'Profile Information',
      preferences: 'Preferences & Localization',
      displayLanguage: 'Display Interface Language',
      appearance: 'Appearance Theme',
      lightMode: 'Switch to Light Mode',
      darkMode: 'Switch to Dark Mode',
      subscription: 'Plan & Billing',
      currentPlan: 'Current Subscription',
      upgradeBtn: 'Upgrade to Pro',
      referralTitle: 'Refer a Creator & Earn Bonus Quota',
      referralDesc: 'Share your link. For each friend who joins, both get +10 bonus AI generations every month!',
      copyLink: 'Copy Referral Link',
      copiedLink: 'Copied to Clipboard!',
      dataExport: 'Data Portability & GDPR Controls',
      exportJson: 'Export Complete Archive (.json)',
      deleteAccount: 'Delete Account & Data',
      deleteWarning: 'Permanently erase your account and all data under GDPR Article 17.',
    },
    pricing: {
      title: 'Simple, Transparent Pricing',
      subtitle: 'Start free and scale your content engine as your audience and business grow.',
      freeTitle: 'Free Starter',
      proMonthly: 'Pro Monthly',
      proYearly: 'Pro Yearly',
      monthly: '/month',
      yearly: '/year',
      billedYearly: 'Billed yearly (Save 2 months free)',
      startFree: 'Start Free',
      upgradeNow: 'Upgrade to Pro',
      currentPlan: 'Current Plan',
      restorePurchases: 'Restore Purchases',
      features: {
        generationsFree: '15 AI Generations / month',
        generationsProMonthly: '150 AI Generations / month',
        generationsProYearly: 'Unlimited AI Generations',
        brandVoicesFree: '1 Brand Voice Profile',
        brandVoicesPro: 'Unlimited Brand Voices & URL Extractor',
        plannerFree: 'Basic 7-day planner preview',
        plannerPro: 'Full 30-day omnichannel planner',
        modelsFree: 'Standard Gemini Flash',
        modelsPro: 'Full access to Gemini 3.1 Pro & Flash',
        export: 'Export to Markdown, JSON & CSV',
      },
    },
    search: {
      placeholder: 'Search AI templates, generations, projects, brands...',
      templates: 'Templates',
      generations: 'Generations',
      projects: 'Projects',
      brands: 'Brand Voices',
      noResults: 'No matching results found for',
      items: 'items',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      copy: 'Copy',
      copied: 'Copied!',
      loading: 'Loading...',
      error: 'An error occurred',
      success: 'Operation successful',
      search: 'Search...',
      filter: 'Filter',
      back: 'Back',
      next: 'Next',
      viewAll: 'View All',
      status: 'Status',
    },
  },

  pl: {
    appName: 'AI Content Studio',
    tagline: 'Twórz wysoce konwertujące treści w kilka sekund dzięki Gemini AI.',
    nav: {
      home: 'Pulpit Główny',
      create: 'Generator Treści',
      graphics: 'Generator Grafiki AI',
      rewrite: 'AI Przeredaguj & Popraw',
      planner: 'Planer 30 Dni',
      brandVoice: 'Studio Brand Voice',
      chat: 'Czat Marketingowy AI',
      projects: 'Projekty',
      history: 'Historia i Ulubione',
      admin: 'Panel Admina & Telemetria',
      settings: 'Ustawienia',
      pricing: 'Cennik',
      landing: 'Strona Publiczna',
      upgrade: 'Przejdź na Pro',
      workspaceSection: '(01) PRZESTRZEŃ ROBOCZA',
      systemSection: '(02) SYSTEM',
      searchPlaceholder: 'Szukaj w przestrzeni (CMD+K)',
      defaultVoice: 'DOMYŚLNY GŁOS',
      standardVoice: 'Standardowy (Bez Marki)',
      notifications: 'Powiadomienia',
      noNotifications: 'Brak nowych powiadomień',
      updates: 'aktualności',
      logout: 'Wyloguj się',
      selectLanguage: 'WYBIERZ JĘZYK',
      plan: 'Plan',
    },
    dashboard: {
      greeting: 'Witaj ponownie',
      badge: 'Silnik Marketingu Treści AI',
      subtitle: 'Gotowy do generowania wysoce konwertujących postów, wiralowych haczyków wideo lub pełnego 30-dniowego kalendarza redakcyjnego?',
      whatToCreate: 'Co chcesz dzisiaj stworzyć?',
      quickCreate: 'Szybkie Tworzenie',
      recentGenerations: 'Ostatnie Generacje',
      popularTools: 'Popularne Narzędzia AI',
      popularToolsSub: 'Wybierz zoptymalizowany szablon lub twórz spersonalizowane teksty z Twoim Brand Voice.',
      viewAllTools: 'Zobacz wszystkie 16+ narzędzi',
      myProjects: 'Aktywne Projekty',
      myProjectsSub: 'Organizuj wielokanałowe premiery, klientów i szkice kampanii w przejrzysty sposób.',
      noGenerationsYet: 'Brak utworzonych treści.',
      noGenerationsSub: 'Wybierz szablon AI powyżej lub wpisz temat, aby w kilka sekund stworzyć swój pierwszy konwertujący tekst.',
      createFirstPost: 'Wygeneruj Swój Pierwszy Post',
      ideaOfTheDay: '💡 Pomysł na Dziś',
      ideaOfTheDayQuote: '"3 błędy, które ludzie popełniają, próbując rozwiązać [problem] — i 1 nieoczywista metoda, która naprawdę działa."',
      useThisAngle: 'Użyj tego motywu',
      monthlyUsage: 'Miesięczny Limit AI',
      generationsLeft: 'pozostałych generacji w tym miesiącu',
      viewAll: 'Zobacz Wszystkie',
      viewHistory: 'Zobacz Historię',
      startGenerating: 'Rozpocznij Generowanie',
      activeBrands: 'Aktywne Marki',
      brandVoiceSub: 'AI wykorzystuje zapisane wytyczne Brand Voice, aby za każdym razem pisać autentycznym głosem Twojej marki.',
      quickStats: 'Szybkie Statystyki',
      copy: 'Kopiuj',
      viewFullOutput: 'Zobacz Pełną Treść',
      manage: 'Zarządzaj',
      view: 'Zobacz',
      items: 'elementów',
      starterPlan: 'PAKIET STARTOWY',
      proPlan: 'PAKIET PRO',
      removeFavorite: 'Usuń z ulubionych',
      saveFavorite: 'Zapisz do ulubionych',
      tools: {
        instagram: {
          name: 'Post & Karuzela Instagram',
          desc: 'Wiralowe haczyki, slajdy karuzeli i angażujące opisy',
        },
        tiktok: {
          name: 'Scenariusz TikTok / Reels',
          desc: 'Haczyk 0-3s, podział scen oraz gotowy tekst lektora',
        },
        linkedin: {
          name: 'LinkedIn Thought Leadership',
          desc: 'Eksperckie analizy biznesowe, przejrzyste formatowanie i budowanie marki',
        },
        facebook: {
          name: 'Skuteczna Reklama Facebook Ads',
          desc: 'Konwertujący tekst reklamowy w sprawdzonej strukturze AIDA / PAS',
        },
      },
    },
    generator: {
      title: 'Generator Treści AI',
      subtitle: 'Generuj wielokanałowe posty społecznościowe, wiralowe haczyki wideo oraz teksty reklamowe.',
      topicLabel: 'Temat, Produkt lub Idea Treści',
      topicPlaceholder: 'np. Ogłoszenie nowej letniej kolekcji z 20% rabatem dla pierwszych klientów...',
      platform: 'Platforma',
      tone: 'Ton Wypowiedzi',
      length: 'Długość Treści',
      language: 'Język Wyjściowy',
      targetAudience: 'Grupa Docelowa',
      goal: 'Główny Cel',
      emojis: 'Ilość Emotikonów',
      cta: 'Dołącz Wezwanie do Działania (CTA)',
      hashtags: 'Dołącz Hashtagi',
      brandVoice: 'Profil Brand Voice',
      noBrand: 'Brak (Styl Standardowy)',
      generateBtn: 'Generuj Treść z Gemini AI',
      generating: 'Tworzenie angażującej treści przez AI...',
      resultsTitle: 'Wygenerowane Wyniki',
      hook: 'Hook (Haczyk 0-3s przyciągający uwagę)',
      content: 'Główna Treść',
      ctaLabel: 'Wezwanie do Działania (CTA)',
      hashtagsLabel: 'Hashtagi',
      imageIdea: 'Koncepcja Wizualna & Kadr',
      altText: 'Tekst Alternatywny (Alt)',
      copyAll: 'Kopiuj Cały Post',
      copied: 'Skopiowano do Schowka!',
      saveToProject: 'Zapisz do Projektu',
      addToFavorites: 'Dodaj do Ulubionych',
      versions: 'Wariant',
      quickRefine: 'Szybkie Poprawki AI',
      shorten: 'Skróć',
      expand: 'Rozwiń',
      moreProfessional: 'Bardziej Profesjonalny',
      moreCasual: 'Bardziej Swobodny',
      translate: 'Przetłumacz',
      fixGrammar: 'Popraw Gramatykę i Płynność',
      viralityScore: 'Wskaźnik Wiralowości Haczyka',
      engagementScore: 'Prawdopodobieństwo Zaangażowania',
      retentionScore: 'Retencja Uwagi Odbiorcy',
      categories: {
        all: 'Wszystkie Szablony',
        social: 'Social Media',
        video: 'Wideo & TikTok',
        marketing: 'Reklamy i Kampanie',
        ecommerce: 'E-Commerce',
        blog: 'Blog & SEO',
      },
    },
    rewrite: {
      title: 'AI Przeredaguj & Popraw Treść',
      subtitle: 'Udoskonal istniejący tekst, wzmocnij haczyki lub dostosuj styl do różnych kanałów.',
      inputLabel: 'Oryginalny Tekst do Przeredagowania',
      inputPlaceholder: 'Wklej swój szkic, akapit artykułu, scenariusz lub wypunktowanie...',
      modeLabel: 'Tryb Optymalizacji',
      targetLangLabel: 'Język Docelowy',
      brandVoiceLabel: 'Zastosuj Brand Voice',
      rewriteBtn: 'Przeredaguj z Gemini AI',
      rewriting: 'Optymalizowanie i przebudowa tekstu...',
      resultsTitle: 'Przeredagowana Treść',
      copied: 'Przeredagowany tekst skopiowany!',
      originalWordCount: 'Oryginalna długość',
      newWordCount: 'Nowa długość',
      modes: {
        hook: { label: 'Wiralowy Hook', desc: 'Przekształć w haczyk zatrzymujący scrollowanie w 0-3s' },
        shorten: { label: 'Krótki i Mocny', desc: 'Wytnij zbędne słowa, 50% krócej z uderzeniem' },
        expand: { label: 'Rozwiń i Rozbuduj', desc: 'Dodaj głębię, niuanse i konkretne przykłady' },
        professional: { label: 'Profesjonalny B2B', desc: 'Autorytatywny, biznesowy i konkretny ton' },
        casual: { label: 'Swobodny i Przyjazny', desc: 'Naturalny styl bezpośredniej rozmowy' },
        sales: { label: 'Sprzedaż Bezpośrednia', desc: 'Struktura AIDA/PAS z psychologicznymi wyzwalaczami' },
        story: { label: 'Kąt Opowieści (Story)', desc: 'Napięcie narracyjne, puenta i rozwiązanie' },
        bullet_points: { label: 'Wypunktowanie', desc: 'Przejrzyste, łatwe do przeskanowania formatowanie' },
        translate: { label: 'Przetłumacz Język', desc: 'Precyzyjne, naturalne tłumaczenie lokalne' },
        fix_grammar: { label: 'Gramatyka i Płynność', desc: 'Poprawa literówek, interpunkcji i rytmu' },
      },
    },
    planner: {
      title: 'Planer Treści na 30 Dni',
      subtitle: 'Automatycznie wygeneruj kompletny, strategiczny kalendarz publikacji na cały miesiąc.',
      generateCalendar: 'Generuj 30-Dniowy Plan Publikacji',
      generatingPlan: 'Opracowywanie kalendarza marketingowego...',
      allStatus: 'Wszystkie Statusy',
      idea: 'Pomysł',
      draft: 'Szkic',
      ready: 'Gotowy',
      published: 'Opublikowany',
      createPostForDay: 'Wygeneruj Pełny Post na ten Dzień',
      day: 'Dzień',
      platformFilter: 'Filtruj według Platformy',
      brandFilter: 'Filtruj według Marki',
      totalDays: 'Zaplanowane Dni',
    },
    brandVoice: {
      title: 'Studio Brand Voice',
      subtitle: 'Wytrenuj Gemini AI na tonie, wartościach, grupie docelowej i wytycznych Twojej marki.',
      createNew: 'Utwórz Profil Marki',
      urlAnalyzer: 'Analizuj URL Strony WWW',
      urlPlaceholder: 'https://twojamarka.pl',
      analyzeBtn: 'Wyodrębnij Brand Voice z AI',
      analyzing: 'Bezpieczna analiza strony i tonu wypowiedzi...',
      brandName: 'Nazwa Marki',
      industry: 'Branża / Nisza',
      description: 'Opis i Misja Marki',
      targetAudience: 'Persona Klienta',
      tone: 'Ton Głosu',
      wordsToUse: 'Słowa Kluczowe do Użycia',
      wordsToAvoid: 'Słowa Zakazane',
      ctaStyle: 'Styl CTA',
      summary: 'Synteza Stylu AI',
      saveProfile: 'Zapisz Profil Marki',
      noProfiles: 'Brak utworzonych profili marek.',
    },
    chat: {
      title: 'Czat Strategiczny & Marketingowy AI',
      subtitle: 'Twórz kampanie i generuj strategie z dedykowanymi personami marketingowymi.',
      newSession: 'Nowa Sesja Czatu',
      selectPersona: 'Persona Marketingowa AI',
      selectModel: 'Silnik Modelu Gemini',
      placeholder: 'Zadaj pytanie strategiczne, poproś o nagłówki lub zaplanuj lejek...',
      send: 'Wyślij Wiadomość',
      clear: 'Wyczyść Rozmowę',
      exportMarkdown: 'Eksportuj Markdown (.md)',
      exportJson: 'Eksportuj Sesję (.json)',
    },
    projects: {
      title: 'Projekty Marketingowe & Kampanie',
      subtitle: 'Grupuj wygenerowane treści, grafiki i szkice w zorganizowane foldery kampanii.',
      createNew: 'Nowy Projekt',
      projectName: 'Nazwa Projektu',
      projectDesc: 'Opis / Cel Kampanii',
      brandAssociation: 'Powiązana Marka',
      createBtn: 'Utwórz Projekt',
      noProjects: 'Brak aktywnych projektów. Zorganizuj swoje treści w foldery.',
      postsCount: 'Zapisanych Treści',
    },
    history: {
      title: 'Historia Generowań & Ulubione',
      subtitle: 'Przeszukuj, filtruj, kopiuj i ponownie wykorzystuj wszystkie wygenerowane posty.',
      searchPlaceholder: 'Szukaj po temacie, słowie kluczowym lub platformie...',
      allPlatforms: 'Wszystkie Platformy',
      favoritesOnly: 'Tylko Oznaczone Gwiazdką',
      noHistory: 'Nie znaleziono treści spełniających kryteria.',
      copy: 'Kopiuj',
      delete: 'Usuń',
    },
    settings: {
      title: 'Ustawienia Konta i Preferencje',
      subtitle: 'Zarządzaj profilem, językiem interfejsu, motywem wizualnym i danymi RODO.',
      profile: 'Informacje o Profilu',
      preferences: 'Preferencje & Lokalizacja',
      displayLanguage: 'Język Wyświetlania Interfejsu',
      appearance: 'Motyw Wizualny',
      lightMode: 'Przełącz na Tryb Jasny',
      darkMode: 'Przełącz na Tryb Ciemny',
      subscription: 'Plan i Rozliczenia',
      currentPlan: 'Aktualna Subskrypcja',
      upgradeBtn: 'Przejdź na Pakiet Pro',
      referralTitle: 'Poleć Twórcę & Zdobądź Dodatkowy Limit',
      referralDesc: 'Udostępnij link. Za każdego znajomego oboje otrzymujecie +10 darmowych generacji AI co miesiąc!',
      copyLink: 'Kopiuj Link Polecający',
      copiedLink: 'Skopiowano do Schowka!',
      dataExport: 'Eksport Danych i Prawa RODO',
      exportJson: 'Eksportuj Pełne Archiwum (.json)',
      deleteAccount: 'Usuń Konto i Dane',
      deleteWarning: 'Trwale usuń konto i wszystkie zapisane treści zgodnie z art. 17 RODO.',
    },
    pricing: {
      title: 'Prosty, Przejrzysty Cennik',
      subtitle: 'Zacznij za darmo i rozwijaj swój marketing w miarę wzrostu biznesu.',
      freeTitle: 'Pakiet Darmowy Starter',
      proMonthly: 'Pro Miesięczny',
      proYearly: 'Pro Roczny',
      monthly: '/miesiąc',
      yearly: '/rok',
      billedYearly: 'Rozliczane rocznie (2 miesiące gratis)',
      startFree: 'Rozpocznij Za Darmo',
      upgradeNow: 'Przejdź na Pro',
      currentPlan: 'Aktualny Plan',
      restorePurchases: 'Przywróć Zakupy',
      features: {
        generationsFree: '15 generacji AI / miesiąc',
        generationsProMonthly: '150 generacji AI / miesiąc',
        generationsProYearly: 'Nielimitowane generacje AI',
        brandVoicesFree: '1 profil Brand Voice',
        brandVoicesPro: 'Nielimitowane Brand Voice & Ekstraktor URL',
        plannerFree: 'Podgląd podstawowego planera 7 dni',
        plannerPro: 'Pełny 30-dniowy planer wielokanałowy',
        modelsFree: 'Standardowy model Gemini Flash',
        modelsPro: 'Pełny dostęp do Gemini 3.1 Pro & Flash',
        export: 'Eksport do Markdown, JSON i CSV',
      },
    },
    search: {
      placeholder: 'Szukaj szablonów AI, generacji, projektów, marek...',
      templates: 'Szablony',
      generations: 'Generacje',
      projects: 'Projekty',
      brands: 'Głosy Marki',
      noResults: 'Brak wyników dla zapytania',
      items: 'elementów',
    },
    common: {
      save: 'Zapisz',
      cancel: 'Anuluj',
      delete: 'Usuń',
      edit: 'Edytuj',
      close: 'Zamknij',
      copy: 'Kopiuj',
      copied: 'Skopiowano!',
      loading: 'Ładowanie...',
      error: 'Wystąpił błąd',
      success: 'Operacja powiodła się',
      search: 'Szukaj...',
      filter: 'Filtruj',
      back: 'Wstecz',
      next: 'Dalej',
      viewAll: 'Zobacz Wszystkie',
      status: 'Status',
    },
  },

  de: {
    appName: 'AI Content Studio',
    tagline: 'Erstellen Sie hochkonvertierende Inhalte in Sekunden mit Gemini AI.',
    nav: {
      home: 'Dashboard',
      create: 'Universal-Generator',
      graphics: 'AI-Grafik-Studio',
      rewrite: 'AI Umschreiben & Optimieren',
      planner: '30-Tage-Planer',
      brandVoice: 'Brand Voice Studio',
      chat: 'AI-Marketing-Chat',
      projects: 'Projekte',
      history: 'Verlauf & Favoriten',
      admin: 'Admin & Telemetrie',
      settings: 'Einstellungen',
      pricing: 'Preise',
      landing: 'Öffentliche Website',
      upgrade: 'Auf Pro upgraden',
      workspaceSection: '(01) ARBEITSBEREICH',
      systemSection: '(02) SYSTEM',
      searchPlaceholder: 'Arbeitsbereich durchsuchen (CMD+K)',
      defaultVoice: 'STANDARD-STIMME',
      standardVoice: 'Standard (Keine Marke)',
      notifications: 'Benachrichtigungen',
      noNotifications: 'Keine neuen Benachrichtigungen',
      updates: 'Updates',
      logout: 'Abmelden',
      selectLanguage: 'SPRACHE WÄHLEN',
      plan: 'Plan',
    },
    dashboard: {
      greeting: 'Willkommen zurück',
      badge: 'KI-Content-Marketing-Engine',
      subtitle: 'Bereit für hochkonvertierende Social-Posts, virale Video-Hooks oder einen vollständigen 30-Tage-Redaktionskalender?',
      whatToCreate: 'Was möchten Sie heute erstellen?',
      quickCreate: 'Schnellerstellung',
      recentGenerations: 'Kürzliche Generationen',
      popularTools: 'Beliebte AI-Tools',
      popularToolsSub: 'Wählen Sie eine plattformoptimierte Vorlage oder verfassen Sie Texte mit Ihrer Brand Voice.',
      viewAllTools: 'Alle 16+ Tools anzeigen',
      myProjects: 'Aktive Projekte',
      myProjectsSub: 'Multi-Channel-Launches, Kunden und Kampagnenentwürfe übersichtlich organisieren.',
      noGenerationsYet: 'Noch keine Inhalte erstellt.',
      noGenerationsSub: 'Wählen Sie oben eine Vorlage oder geben Sie ein Thema ein, um in Sekunden verkaufsstarke Texte zu erstellen.',
      createFirstPost: 'Ersten Beitrag generieren',
      ideaOfTheDay: '💡 Heutiger Content-Impuls',
      ideaOfTheDayQuote: '"3 Fehler, die Menschen bei [Problem] machen — und die 1 kontraintuitive Lösung, die wirklich funktioniert."',
      useThisAngle: 'Diesen Impuls nutzen',
      monthlyUsage: 'Monatliche AI-Kapazität',
      generationsLeft: 'verbleibende Generationen diesen Monat',
      viewAll: 'Alle anzeigen',
      viewHistory: 'Verlauf ansehen',
      startGenerating: 'Generierung starten',
      activeBrands: 'Aktive Marken',
      brandVoiceSub: 'Die KI nutzt Ihre hinterlegten Markenrichtlinien für konsistente, authentische Texte bei jeder Generierung.',
      quickStats: 'Schnellstatistiken',
      copy: 'Kopieren',
      viewFullOutput: 'Vollständige Ausgabe anzeigen',
      manage: 'Verwalten',
      view: 'Ansehen',
      items: 'Elemente',
      starterPlan: 'STARTER-PAKET',
      proPlan: 'PRO-SUITE',
      removeFavorite: 'Aus Favoriten entfernen',
      saveFavorite: 'Zu Favoriten hinzufügen',
      tools: {
        instagram: {
          name: 'Instagram-Beitrag & Karussell',
          desc: 'Virale Hooks, Karussell-Folien und fesselnde Captions',
        },
        tiktok: {
          name: 'TikTok / Reels Videoskript',
          desc: '0-3s visueller Hook, Szenenaufbau und Voiceover-Skript',
        },
        linkedin: {
          name: 'LinkedIn Thought Leadership',
          desc: 'Datenbasierte Branchen-Insights, klares Spacing und Personal Branding',
        },
        facebook: {
          name: 'Konvertierende Facebook-Anzeige',
          desc: 'Direktwerbetexte nach erprobter AIDA- und PAS-Struktur',
        },
      },
    },
    generator: {
      title: 'AI Content Generator',
      subtitle: 'Erstellen Sie plattformübergreifende Social-Posts, virale Video-Hooks und Werbetexte.',
      topicLabel: 'Thema, Produkt oder Inhaltsidee',
      topicPlaceholder: 'z. B. Ankündigung unserer neuen Sommerkollektion mit 20% Frühbucherrabatt...',
      platform: 'Plattform',
      tone: 'Tonalität & Stil',
      length: 'Inhaltliche Länge',
      language: 'Ausgabesprache',
      targetAudience: 'Zielgruppe',
      goal: 'Hauptziel',
      emojis: 'Emoji-Dichte',
      cta: 'Handlungsaufforderung (CTA) einfügen',
      hashtags: 'Hashtags einbinden',
      brandVoice: 'Brand-Voice-Profil',
      noBrand: 'Keine (Standardstimme)',
      generateBtn: 'Inhalte mit Gemini AI generieren',
      generating: 'KI erstellt hochkonvertierende Texte...',
      resultsTitle: 'Generierte Ergebnisse',
      hook: 'Hook (0-3s Aufmerksamkeitsfänger)',
      content: 'Hauptinhalt',
      ctaLabel: 'Handlungsaufforderung (CTA)',
      hashtagsLabel: 'Hashtags',
      imageIdea: 'Visuelles Konzept & Regieanweisung',
      altText: 'Bild-Alt-Text',
      copyAll: 'Gesamten Beitrag kopieren',
      copied: 'In die Zwischenablage kopiert!',
      saveToProject: 'In Projekt speichern',
      addToFavorites: 'Zu Favoriten hinzufügen',
      versions: 'Variante',
      quickRefine: 'Schnelle KI-Optimierungen',
      shorten: 'Kürzen',
      expand: 'Erweitern',
      moreProfessional: 'Professioneller',
      moreCasual: 'Lockerer',
      translate: 'Übersetzen',
      fixGrammar: 'Grammatik & Fluss korrigieren',
      viralityScore: 'Hook-Viralitätsindex',
      engagementScore: 'Interaktionswahrscheinlichkeit',
      retentionScore: 'Aufmerksamkeitsbindung',
      categories: {
        all: 'Alle Vorlagen',
        social: 'Social Media',
        video: 'Video & TikTok',
        marketing: 'Anzeigen & Kampagnen',
        ecommerce: 'E-Commerce',
        blog: 'Blog & SEO',
      },
    },
    rewrite: {
      title: 'KI-Textoptimierung & Umschreiben',
      subtitle: 'Verfeinern Sie bestehende Texte, schärfen Sie virale Hooks oder passen Sie den Tonfall an.',
      inputLabel: 'Ursprünglicher Text zum Umschreiben',
      inputPlaceholder: 'Fügen Sie Ihren Entwurf, Artikelabsatz, Skript oder Stichpunkte hier ein...',
      modeLabel: 'Optimierungsmodus',
      targetLangLabel: 'Zielsprache',
      brandVoiceLabel: 'Brand Voice anwenden',
      rewriteBtn: 'Mit Gemini AI umschreiben',
      rewriting: 'Text wird optimiert und umstrukturiert...',
      resultsTitle: 'Optimierter Text',
      copied: 'Umgewandelter Text kopiert!',
      originalWordCount: 'Ursprüngliche Länge',
      newWordCount: 'Neue Länge',
      modes: {
        hook: { label: 'Viraler Hook', desc: 'In einen 0-3s Scroll-Stopper verwandeln' },
        shorten: { label: 'Kurz & Prägnant', desc: 'Füllwörter streichen, 50% kürzer mit Wumms' },
        expand: { label: 'Ausführlich & Tiefgründig', desc: 'Tiefe, Nuancen und konkrete Beispiele ergänzen' },
        professional: { label: 'Professionell B2B', desc: 'Autoritärer, geschäftsmäßiger Tonfall' },
        casual: { label: 'Locker & Freundlich', desc: 'Gesprächiger, persönlicher Stil' },
        sales: { label: 'Direktwerbung & Sales', desc: 'AIDA/PAS-Verkaufspsychologie mit Dringlichkeit' },
        story: { label: 'Storytelling-Perspektive', desc: 'Narrative Spannung, Lehre und Auflösung' },
        bullet_points: { label: 'Aufzählungspunkte', desc: 'Übersichtliche, scannbare Formatierung' },
        translate: { label: 'Sprache übersetzen', desc: 'Präzise, natürlich lokalisierte Übersetzung' },
        fix_grammar: { label: 'Grammatik & Sprachfluss', desc: 'Tippfehler, Zeichensetzung und Fluss optimieren' },
      },
    },
    planner: {
      title: '30-Tage-Content-Planer',
      subtitle: 'Erstellen Sie automatisch einen vollständigen, strategischen Monatsplan für alle Kanäle.',
      generateCalendar: '30-Tage-Redaktionsplan generieren',
      generatingPlan: 'Redaktionskalender wird ausgearbeitet...',
      allStatus: 'Alle Status',
      idea: 'Idee',
      draft: 'Entwurf',
      ready: 'Bereit',
      published: 'Veröffentlicht',
      createPostForDay: 'Vollständigen Beitrag für diesen Tag generieren',
      day: 'Tag',
      platformFilter: 'Nach Plattform filtern',
      brandFilter: 'Nach Marke filtern',
      totalDays: 'Geplante Tage',
    },
    brandVoice: {
      title: 'Brand Voice Studio',
      subtitle: 'Trainieren Sie Gemini AI auf den Tonfall, die Werte, die Zielgruppe und Richtlinien Ihrer Marke.',
      createNew: 'Markenprofil erstellen',
      urlAnalyzer: 'Website-URL analysieren',
      urlPlaceholder: 'https://ihremarke.de',
      analyzeBtn: 'Brand Voice mit KI extrahieren',
      analyzing: 'Website-Texte und Tonalität werden sicher analysiert...',
      brandName: 'Markenname',
      industry: 'Branche / Nische',
      description: 'Markenbeschreibung & Mission',
      targetAudience: 'Kunden-Persona / Zielgruppe',
      tone: 'Tonfall & Tonalität',
      wordsToUse: 'Wichtige Schlüsselbegriffe',
      wordsToAvoid: 'Verbotene Wörter',
      ctaStyle: 'CTA-Stil',
      summary: 'KI-Stilsynthese',
      saveProfile: 'Markenprofil speichern',
      noProfiles: 'Noch keine Markenprofile vorhanden.',
    },
    chat: {
      title: 'AI Marketing- & Strategie-Chat',
      subtitle: 'Entwickeln Sie plattformübergreifende Kampagnen mit spezialisierten KI-Marketing-Experten.',
      newSession: 'Neue Chat-Sitzung',
      selectPersona: 'KI-Marketing-Persona',
      selectModel: 'Gemini-Modell-Engine',
      placeholder: 'Strategische Fragen stellen, Überschriften anfordern oder Funnel planen...',
      send: 'Nachricht senden',
      clear: 'Unterhaltung leeren',
      exportMarkdown: 'Als Markdown exportieren (.md)',
      exportJson: 'Sitzung exportieren (.json)',
    },
    projects: {
      title: 'Marketingprojekte & Kampagnen',
      subtitle: 'Organisieren Sie generierte Texte, Bildkonzepte und Entwürfe nach Kampagnen.',
      createNew: 'Neues Projekt',
      projectName: 'Projektname',
      projectDesc: 'Beschreibung / Kampagnenziel',
      brandAssociation: 'Verknüpfte Marke',
      createBtn: 'Projekt anlegen',
      noProjects: 'Noch keine aktiven Projekte. Organisieren Sie Ihre Inhalte in Ordnern.',
      postsCount: 'Gespeicherte Inhalte',
    },
    history: {
      title: 'Verlauf & Favoriten',
      subtitle: 'Durchsuchen, filtern, kopieren und verwenden Sie alle zuvor erstellten Beiträge wieder.',
      searchPlaceholder: 'Nach Thema, Stichwort oder Plattform suchen...',
      allPlatforms: 'Alle Plattformen',
      favoritesOnly: 'Nur Favoriten mit Stern',
      noHistory: 'Keine passenden Inhalte gefunden.',
      copy: 'Kopieren',
      delete: 'Löschen',
    },
    settings: {
      title: 'Kontoeinstellungen & Präferenzen',
      subtitle: 'Verwalten Sie Ihr Profil, Spracheinstellungen, Farbmodus und DSGVO-Datenschutz.',
      profile: 'Profilinformationen',
      preferences: 'Einstellungen & Lokalisierung',
      displayLanguage: 'Benutzeroberflächensprache',
      appearance: 'Design-Farbschema',
      lightMode: 'Zu hellem Modus wechseln',
      darkMode: 'Zu dunklem Modus wechseln',
      subscription: 'Tarif & Abrechnung',
      currentPlan: 'Aktuelles Abonnement',
      upgradeBtn: 'Auf Pro upgraden',
      referralTitle: 'Creator empfehlen & Bonusguthaben sichern',
      referralDesc: 'Teilen Sie Ihren Link. Für jeden eingeladenen Freund erhalten beide jeden Monat +10 zusätzliche KI-Generierungen!',
      copyLink: 'Empfehlungslink kopieren',
      copiedLink: 'In die Zwischenablage kopiert!',
      dataExport: 'Datenportabilität & DSGVO-Kontrollen',
      exportJson: 'Vollständiges Archiv exportieren (.json)',
      deleteAccount: 'Konto & Daten löschen',
      deleteWarning: 'Konto und alle verknüpften Inhalte gemäß DSGVO Art. 17 dauerhaft löschen.',
    },
    pricing: {
      title: 'Einfache, transparente Preisgestaltung',
      subtitle: 'Starten Sie kostenlos und skalieren Sie Ihre Inhalte mit dem Wachstum Ihres Unternehmens.',
      freeTitle: 'Kostenloses Starter-Paket',
      proMonthly: 'Pro Monatlich',
      proYearly: 'Pro Jährlich',
      monthly: '/Monat',
      yearly: '/Jahr',
      billedYearly: 'Jährlich abgerechnet (2 Monate geschenkt)',
      startFree: 'Kostenlos starten',
      upgradeNow: 'Auf Pro upgraden',
      currentPlan: 'Aktueller Tarif',
      restorePurchases: 'Käufe wiederherstellen',
      features: {
        generationsFree: '15 KI-Generierungen / Monat',
        generationsProMonthly: '150 KI-Generierungen / Monat',
        generationsProYearly: 'Unbegrenzte KI-Generierungen',
        brandVoicesFree: '1 Brand-Voice-Profil',
        brandVoicesPro: 'Unbegrenzte Brand Voices & URL-Extraktor',
        plannerFree: 'Basis-Vorschau des 7-Tage-Planers',
        plannerPro: 'Vollständiger 30-Tage-Omnichannel-Planer',
        modelsFree: 'Standard Gemini Flash Modell',
        modelsPro: 'Voller Zugriff auf Gemini 3.1 Pro & Flash',
        export: 'Export nach Markdown, JSON & CSV',
      },
    },
    search: {
      placeholder: 'KI-Vorlagen, Generierungen, Projekte, Marken durchsuchen...',
      templates: 'Vorlagen',
      generations: 'Generierungen',
      projects: 'Projekte',
      brands: 'Brand Voices',
      noResults: 'Keine Ergebnisse gefunden für',
      items: 'Elemente',
    },
    common: {
      save: 'Speichern',
      cancel: 'Abbrechen',
      delete: 'Löschen',
      edit: 'Bearbeiten',
      close: 'Schließen',
      copy: 'Kopieren',
      copied: 'Kopiert!',
      loading: 'Wird geladen...',
      error: 'Ein Fehler ist aufgetreten',
      success: 'Erfolgreich ausgeführt',
      search: 'Suchen...',
      filter: 'Filtern',
      back: 'Zurück',
      next: 'Weiter',
      viewAll: 'Alle anzeigen',
      status: 'Status',
    },
  },
};

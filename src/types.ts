export type UserRole = 'user' | 'admin';

export type PlanType = 'free' | 'pro_monthly' | 'pro_yearly';

export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'expired';

export interface PlanEntitlements {
  maxGenerationsPerMonth: number;
  maxBrandVoices: number;
  hasContentPlanner: boolean;
  hasAiChat: boolean;
  hasSeoEcommerceSuites: boolean;
  hasBatchVariants: boolean;
  maxPromptLength: number;
  priorityModel: boolean;
  exportFormats: ('json' | 'markdown' | 'zip')[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  plan: PlanType;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt?: string;
  subscriptionProvider?: 'stripe' | 'apple_iap' | 'google_play' | 'sandbox';
  subscriptionWillRenew: boolean;
  referralCode: string;
  referredBy?: string;
  onboardingCompleted: boolean;
  preferences: UserPreferences;
}

export interface UserPreferences {
  language: 'en' | 'pl';
  theme: 'light' | 'dark' | 'system';
  defaultTone: string;
  defaultPlatform: string;
  defaultBrandId?: string;
  emailNotifications: boolean;
  inAppNotifications: boolean;
}

export interface BrandVoiceProfile {
  id: string;
  userId: string;
  name: string;
  websiteUrl?: string;
  industry: string;
  description: string;
  targetAudience: string;
  tone: string;
  language: string;
  productsServices: string;
  wordsToUse: string[];
  wordsToAvoid: string[];
  ctaStyle: string;
  customInstructions?: string;
  analyzedSummary?: string;
  createdAt: string;
  updatedAt: string;
}

export type PlatformType =
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'linkedin'
  | 'twitter'
  | 'youtube'
  | 'blog'
  | 'ecommerce'
  | 'email';

export type ContentTone =
  | 'Professional'
  | 'Casual'
  | 'Friendly'
  | 'Funny'
  | 'Luxury'
  | 'Bold'
  | 'Educational'
  | 'Inspirational'
  | 'Sales'
  | 'Custom';

export type ContentGoal =
  | 'Engagement'
  | 'Sales'
  | 'Awareness'
  | 'Education'
  | 'Traffic'
  | 'Followers';

export interface GenerationStructuredOutput {
  hook: string;
  content: string;
  cta: string;
  callToAction?: string;
  hashtags: string[];
  imageIdea: string;
  altText: string;
  scenes?: { time: string; action: string; narration: string; broll?: string; textOverlay?: string }[];
  outline?: { section: string; points: string[] }[];
  bulletPoints?: string[];
  metaTitle?: string;
  metaDescription?: string;
  faq?: { question: string; answer: string }[];
  variants?: { title: string; hook: string; content: string; cta: string }[];
}

export type GenerationOutput = GenerationStructuredOutput;

export interface GenerationRecord {
  id: string;
  userId: string;
  projectId?: string;
  brandId?: string;
  templateId?: string;
  templateSlug: string;
  title: string;
  topic: string;
  platform: PlatformType;
  tone: string;
  length: 'short' | 'medium' | 'long';
  language: string;
  targetAudience: string;
  goal: string;
  emojiLevel: 'none' | 'low' | 'medium' | 'high';
  hasCta: boolean;
  hasHashtags: boolean;
  inputPrompt: string;
  output: GenerationStructuredOutput;
  variants?: { title: string; hook: string; content: string; cta: string }[];
  rawText?: string;
  versions: { versionNumber: number; output: GenerationStructuredOutput; createdAt: string; notes?: string }[];
  activeVersion: number;
  isFavorite: boolean;
  modelUsed: string;
  tokensUsed: { input: number; output: number; total: number };
  estimatedCost: number;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  brandId?: string;
  colorTag?: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  generationCount?: number;
}

export interface ContentPlanItem {
  id: string;
  dayNumber: number;
  date: string;
  platform: PlatformType;
  topic: string;
  theme?: string;
  hook: string;
  hookIdea?: string;
  contentType: string;
  contentFormat?: string;
  goal: string;
  status: 'idea' | 'draft' | 'ready' | 'published';
  generationId?: string;
  notes?: string;
}

export interface ContentPlan {
  id: string;
  userId: string;
  brandId?: string;
  name: string;
  goal: string;
  frequency: 'daily' | 'weekdays' | '3_per_week';
  platforms: PlatformType[];
  startDate: string;
  endDate: string;
  items: ContentPlanItem[];
  createdAt: string;
  updatedAt: string;
}

export type ChatRoleKey =
  | 'marketing_director'
  | 'seo_architect'
  | 'social_master'
  | 'direct_copywriter'
  | 'brand_auditor';

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  brandId?: string;
  role: ChatRoleKey;
  model: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
  modelUsed?: string;
  tokensUsed?: { input: number; output: number; total: number };
  structuredSuggestions?: string[];
}

export interface TemplateField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'chips' | 'switch';
  placeholder?: string;
  options?: { label: string; value: string }[];
  defaultValue?: any;
  required: boolean;
  helpText?: string;
}

export interface ContentTemplate {
  id: string;
  name: string;
  slug: string;
  category: 'social' | 'video' | 'marketing' | 'ecommerce' | 'blog' | 'general';
  description: string;
  iconName: string;
  platform: PlatformType;
  requiredFields: string[];
  customFields?: TemplateField[];
  systemPrompt: string;
  promptTemplate: string;
  isPro: boolean;
  active: boolean;
  sortOrder: number;
  tags: string[];
}

export interface UsageRecord {
  id: string;
  userId: string;
  feature: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCost: number;
  status: 'success' | 'failed' | 'rate_limited';
  requestId: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'promo';
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface FeatureFlag {
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  allowedPlans: PlanType[];
}

export interface AdminAuditLog {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  targetId?: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

export interface LiveSystemMetrics {
  uptimeSeconds: number;
  uptimeFormatted: string;
  memoryUsage: {
    heapUsedMb: number;
    heapTotalMb: number;
    rssMb: number;
    heapUsedPercent: number;
  };
  nodeVersion: string;
  activeRequestsCount: number;
  totalRequestsServed: number;
  requestsPerMinute: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  errorRatePercent: number;
  geminiServiceStatus: 'operational' | 'degraded' | 'rate_limited';
  timestamp: string;
}

export interface LiveActivityEvent {
  id: string;
  type: 'generation' | 'chat' | 'signup' | 'plan_upgrade' | 'brand_created' | 'planner' | 'system';
  title: string;
  userEmail: string;
  details: string;
  model?: string;
  tokens?: number;
  platform?: string;
  durationMs?: number;
  timestamp: string;
}

export interface AdminStats {
  totalUsers: number;
  newUsersThisMonth: number;
  activeUsersToday: number;
  paidUsers: number;
  freeUsers: number;
  mrr: number;
  arr: number;
  totalGenerations: number;
  totalGenerationsToday: number;
  totalTokensUsed: number;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  aiSpendToday: number;
  aiSpendMonth: number;
  totalAiSpendUsd: number;
  avgCostPerUser: number;
  conversionRate: number;
  totalBrands: number;
  totalProjects: number;
  totalContentPlans: number;
  totalChatMessages: number;
  topTools: { slug: string; name: string; count: number }[];
  platformBreakdown: { platform: string; count: number; percentage: number }[];
  modelBreakdown: { model: string; count: number; totalTokens: number; cost: number; percentage: number }[];
  languageBreakdown: { language: string; count: number; percentage: number }[];
  recentErrors: { message: string; timestamp: string; count: number }[];
  liveSystem: LiveSystemMetrics;
  liveActivityFeed: LiveActivityEvent[];
  hourlyActivity: { hour: string; generations: number; tokens: number }[];
  funnel: {
    visitors: number;
    signups: number;
    onboarded: number;
    firstGeneration: number;
    paywallViews: number;
    checkoutStarted: number;
    paidSubscribers: number;
  };
}

// ----------------------------------------------------
// PROMO CAMPAIGNS, LOTTERIES & DROPS
// ----------------------------------------------------
export interface FreeProCampaignConfig {
  enabled: boolean;
  limit: number; // e.g. 50 accounts
  claimedCount: number;
  claimedUserIds: string[];
  planDurationDays: number;
  title: string;
  description: string;
  activatedAt?: string;
}

export interface LotteryEntry {
  userId: string;
  userEmail: string;
  userName: string;
  enteredAt: string;
}

export interface Lottery {
  id: string;
  title: string;
  description: string;
  prizeTitle: string;
  prizeType: 'pro_monthly_1y' | 'pro_monthly_3m' | 'pro_monthly_1m' | 'bonus_generations_500' | 'bonus_generations_100' | 'custom';
  bonusGenerationsAmount?: number;
  winnerCount: number;
  entries: LotteryEntry[];
  winners: {
    userId: string;
    userEmail: string;
    userName: string;
    wonAt: string;
    prizeClaimed: boolean;
  }[];
  status: 'active' | 'drawn' | 'cancelled';
  endsAt: string;
  createdAt: string;
}

export interface AirdropDrop {
  id: string;
  code: string; // e.g. "PROMO50", "AIRDROP-X9"
  title: string;
  description: string;
  type: 'bonus_generations' | 'free_pro_days' | 'discount_percent';
  value: number; // e.g. 50 generations, or 14 days
  maxRedemptions: number;
  redemptionsCount: number;
  redeemedUserIds: string[];
  expiresAt: string;
  active: boolean;
  createdAt: string;
}

// ----------------------------------------------------
// ADS & ADSENSE MANAGEMENT
// ----------------------------------------------------
export interface AdBannerPlacement {
  enabled: boolean;
  type: 'image' | 'adsense' | 'custom_html';
  imageUrl?: string;
  targetUrl?: string;
  altText?: string;
  headline?: string;
  tagline?: string;
  badgeText?: string; // e.g. "Sponsorowane" / "Ad"
  adSenseSlot?: string;
  customHtml?: string;
  impressions: number;
  clicks: number;
}

export interface AdsSettings {
  enabled: boolean;
  showToFreeOnly: boolean; // Pro users don't see ads
  adSenseClientId?: string; // e.g. "ca-pub-XXXXXXXXXXXXXXXX"
  placements: {
    headerBanner: AdBannerPlacement;
    sidebarBanner: AdBannerPlacement;
    feedBanner: AdBannerPlacement;
    bottomFloating: AdBannerPlacement;
  };
  totalImpressions: number;
  totalClicks: number;
}

// ----------------------------------------------------
// ADMIN BROADCASTS & NOTIFICATIONS TO ALL
// ----------------------------------------------------
export type BroadcastSeverity = 'info' | 'success' | 'warning' | 'promo' | 'urgent';

export interface AdminBroadcast {
  id: string;
  title: string;
  message: string;
  severity: BroadcastSeverity;
  active: boolean;
  targetPlan: 'all' | 'free' | 'pro';
  actionText?: string;
  actionUrl?: string; // e.g. "/planner" or "https://..."
  showAsBanner: boolean;
  showAsModal: boolean;
  createdAt: string;
  expiresAt?: string;
  dismissedByUsers?: string[];
}

// ----------------------------------------------------
// SUPPORT CHAT & TICKETING SYSTEM
// ----------------------------------------------------
export type SupportCategory =
  | 'billing'
  | 'technical'
  | 'generation_quality'
  | 'feature_request'
  | 'account'
  | 'other';

export type SupportPriority = 'low' | 'normal' | 'high' | 'urgent';

export type SupportStatus = 'open' | 'in_progress' | 'waiting_user' | 'resolved' | 'closed';

export interface SupportAttachment {
  name: string;
  url: string;
  type: string;
}

export interface SupportMessage {
  id: string;
  senderId: string;
  senderRole: 'user' | 'agent' | 'system' | 'ai_assistant';
  senderName: string;
  senderAvatar?: string;
  content: string;
  attachments?: SupportAttachment[];
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userAvatar?: string;
  userPlan: PlanType;
  subject: string;
  category: SupportCategory;
  priority: SupportPriority;
  status: SupportStatus;
  messages: SupportMessage[];
  assignedAdminEmail?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
}

export type GraphicAspectRatio = '1:1' | '9:16' | '16:9' | '4:5' | '3:4';

export type GraphicStyle =
  | 'photorealistic'
  | 'minimalist_graphic'
  | '3d_render'
  | 'cyberpunk_neon'
  | 'flat_illustration'
  | 'luxury_editorial'
  | 'vibrant_gradient'
  | 'dark_brutalist';

export interface GraphicGenerationRecord {
  id: string;
  userId: string;
  title: string;
  prompt: string;
  enhancedPrompt?: string;
  style: GraphicStyle;
  aspectRatio: GraphicAspectRatio;
  platform: string;
  imageUrl: string;
  overlayText?: string;
  subheadText?: string;
  brandName?: string;
  createdAt: string;
}



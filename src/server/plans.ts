import { PlanEntitlements, PlanType } from '../types';

export interface PlanConfig {
  id: PlanType;
  name: string;
  priceMonthly: number; // in USD
  priceYearly: number; // in USD
  yearlySavingsPercent: number;
  entitlements: PlanEntitlements;
  features: string[];
}

export const PLAN_CONFIGS: Record<PlanType, PlanConfig> = {
  free: {
    id: 'free',
    name: 'Free Starter',
    priceMonthly: 0,
    priceYearly: 0,
    yearlySavingsPercent: 0,
    entitlements: {
      maxGenerationsPerMonth: 15,
      maxBrandVoices: 1,
      hasContentPlanner: false,
      hasAiChat: false,
      hasSeoEcommerceSuites: false,
      hasBatchVariants: false,
      maxPromptLength: 600,
      priorityModel: false,
      exportFormats: ['json'],
    },
    features: [
      '15 AI Generations / month',
      '1 Brand Voice profile',
      'Social Media Generators',
      'Standard Quality AI Model',
      'Recent Generation History',
      'JSON Data Export',
    ],
  },
  pro_monthly: {
    id: 'pro_monthly',
    name: 'Pro Monthly',
    priceMonthly: 19,
    priceYearly: 228,
    yearlySavingsPercent: 0,
    entitlements: {
      maxGenerationsPerMonth: 500,
      maxBrandVoices: 10,
      hasContentPlanner: true,
      hasAiChat: true,
      hasSeoEcommerceSuites: true,
      hasBatchVariants: true,
      maxPromptLength: 4000,
      priorityModel: true,
      exportFormats: ['json', 'markdown', 'zip'],
    },
    features: [
      '500 AI Generations / month',
      '10 Brand Voice profiles',
      'Interactive 30-Day Content Planner',
      'Specialized AI Marketing Chatbot',
      'Full E-Commerce & YouTube/SEO Suites',
      '3x Multi-Variant Generations',
      'High-Speed Gemini 3.7 Flash Engine',
      'Full Export (JSON, Markdown, ZIP)',
    ],
  },
  pro_yearly: {
    id: 'pro_yearly',
    name: 'Pro Yearly',
    priceMonthly: 15.83, // $190/12
    priceYearly: 190,
    yearlySavingsPercent: 17, // Save $38/year (2 months free)
    entitlements: {
      maxGenerationsPerMonth: 1000,
      maxBrandVoices: 25,
      hasContentPlanner: true,
      hasAiChat: true,
      hasSeoEcommerceSuites: true,
      hasBatchVariants: true,
      maxPromptLength: 6000,
      priorityModel: true,
      exportFormats: ['json', 'markdown', 'zip'],
    },
    features: [
      '1,000 AI Generations / month',
      '25 Brand Voice profiles',
      'Interactive 30-Day Content Planner',
      'Specialized AI Marketing Chatbot',
      'Full E-Commerce, YouTube & Blog Suites',
      'Priority AI Queue & Long Outputs',
      'Dedicated Priority Support',
      'All Future Pro Features Included',
    ],
  },
};

export function getPlanEntitlements(plan: PlanType): PlanEntitlements {
  return PLAN_CONFIGS[plan]?.entitlements || PLAN_CONFIGS.free.entitlements;
}

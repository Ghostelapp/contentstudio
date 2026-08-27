import express, { Request, Response } from 'express';
import { db } from './db';
import { aiProvider } from './aiProvider';
import { getPlanEntitlements, PLAN_CONFIGS } from './plans';
import { checkRateLimit, safeFetchWebsiteContent } from './security';
import { telemetry } from './telemetry';
import { createCheckoutSession, handleStripeWebhook, isStripeConfigured, getStripe } from './stripe';
import {
  AdminAuditLog,
  BrandVoiceProfile,
  ChatMessage,
  ChatSession,
  ContentPlan,
  ContentPlanItem,
  GenerationRecord,
  NotificationItem,
  PlanType,
  Project,
  User,
  Lottery,
  AirdropDrop,
  AdminBroadcast,
  SupportMessage,
  SupportTicket,
} from '../types';

export const apiRouter = express.Router();

// Helper to resolve current user from header (returns null if unauthenticated)
function resolveUser(req: Request): User | null {
  const authHeader = req.headers.authorization;
  const userIdHeader = req.headers['x-user-id'] as string;

  if (userIdHeader) {
    const u = db.getUserById(userIdHeader);
    if (u) return u;
  }

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.replace('Bearer ', '').trim();
    if (token && token !== 'null' && token !== 'undefined' && token.length > 0) {
      const u = db.getUserById(token) || db.getUserByEmail(token);
      if (u) return u;
    }
  }

  return null;
}

// Helper to enforce user authentication for protected routes
function requireUser(req: Request, res: Response): User | null {
  const user = resolveUser(req);
  if (!user) {
    res.status(401).json({ error: 'Niezalogowany użytkownik. Zaloguj się, aby kontynuować.' });
    return null;
  }
  return user;
}

// ----------------------------------------------------
// AUTH & USERS
// ----------------------------------------------------
apiRouter.post('/auth/login', async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  let user = db.getUserByEmail(email);
  if (!user) {
    // Auto-create user on first login for smooth onboarding
    const now = new Date().toISOString();
    const newUser: User = {
      id: `usr-${Date.now()}`,
      email: email.toLowerCase().trim(),
      name: email.split('@')[0],
      role: email.includes('admin') ? 'admin' : 'user',
      createdAt: now,
      updatedAt: now,
      plan: 'free',
      subscriptionStatus: 'active',
      subscriptionWillRenew: false,
      referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      onboardingCompleted: false,
      preferences: {
        language: 'en',
        theme: 'light',
        defaultTone: 'Professional',
        defaultPlatform: 'instagram',
        emailNotifications: true,
        inAppNotifications: true,
      },
    };

    await db.transaction((d) => {
      d.users.push(newUser);
    });
    user = newUser;
  }

  return res.json({
    token: user.id,
    user,
    entitlements: getPlanEntitlements(user.plan),
    usedThisMonth: db.getMonthlyGenerationsCount(user.id),
  });
});

apiRouter.post('/auth/social', async (req: Request, res: Response) => {
  const { provider = 'google', email, name, avatarUrl, referralCode } = req.body;
  
  if (!email) {
    return res.status(400).json({ error: 'Email is required for social authentication' });
  }

  const cleanEmail = email.toLowerCase().trim();
  let user = db.getUserByEmail(cleanEmail);

  if (!user) {
    const now = new Date().toISOString();
    
    // Check Free Pro Campaign
    const freeProCfg = db.raw.freeProCampaign || { enabled: false, claimedCount: 0, limit: 50, claimedUserIds: [], planDurationDays: 30, title: '50 Free Pro', description: '' };
    let assignedPlan: PlanType = 'free';
    let isFreeProClaimed = false;

    if (freeProCfg.enabled && freeProCfg.claimedCount < (freeProCfg.limit || 50)) {
      assignedPlan = 'pro_monthly';
      isFreeProClaimed = true;
    }

    const newUser: User = {
      id: `usr-${provider}-${Date.now().toString(36)}`,
      email: cleanEmail,
      name: name || cleanEmail.split('@')[0],
      avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanEmail}`,
      role: cleanEmail.includes('admin') ? 'admin' : 'user',
      createdAt: now,
      updatedAt: now,
      plan: assignedPlan,
      subscriptionStatus: 'active',
      subscriptionWillRenew: false,
      referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      referredBy: referralCode,
      onboardingCompleted: false,
      preferences: {
        language: 'pl',
        theme: 'light',
        defaultTone: 'Professional',
        defaultPlatform: 'instagram',
        emailNotifications: true,
        inAppNotifications: true,
      },
    };

    await db.transaction((d) => {
      d.users.push(newUser);

      if (isFreeProClaimed) {
        if (!d.freeProCampaign) {
          d.freeProCampaign = { enabled: true, limit: 50, claimedCount: 0, claimedUserIds: [], planDurationDays: 30, title: '50 Free PRO Campaign', description: 'Darmowy plan PRO dla pierwszych 50 rejestracji' };
        }
        d.freeProCampaign.claimedCount += 1;

        d.notifications.push({
          id: `notif-pro-${Date.now()}`,
          userId: newUser.id,
          title: '🎉 Darmowy Plan PRO Aktywowany!',
          message: `Otrzymałeś bezpłatny 30-dniowy dostęp do Planu PRO w ramach kampanii powitalnej (${provider.toUpperCase()})!`,
          type: 'success',
          read: false,
          createdAt: now,
        });
      }

      // Apply referral bonus if valid
      if (referralCode) {
        const referrer = d.users.find((u) => u.referralCode === referralCode.trim().toUpperCase());
        if (referrer && referrer.id !== newUser.id) {
          d.referralRedemptions.push({
            id: `ref-${Date.now()}`,
            referrerId: referrer.id,
            referredUserId: newUser.id,
            bonusGenerations: 5,
            createdAt: now,
          });
          d.notifications.push({
            id: `notif-ref-${Date.now()}`,
            userId: referrer.id,
            title: 'Premia za polecenie! 🎉',
            message: `${newUser.name} dołączył przez twój kod z (${provider.toUpperCase()}). Otrzymujesz +5 bonusowych generacji AI!`,
            type: 'success',
            read: false,
            createdAt: now,
          });
        }
      }
    });

    user = newUser;
  } else {
    // Update user's avatar or provider info if missing
    if (avatarUrl && !user.avatarUrl) {
      await db.updateUser(user.id, { avatarUrl });
      user.avatarUrl = avatarUrl;
    }
  }

  return res.json({
    token: user.id,
    user,
    provider,
    entitlements: getPlanEntitlements(user.plan),
    usedThisMonth: db.getMonthlyGenerationsCount(user.id),
  });
});

apiRouter.post('/auth/register', async (req: Request, res: Response) => {
  const { email, name, referralCode } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const existing = db.getUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'User with this email already exists. Please log in.' });
  }

  const now = new Date().toISOString();
  const newUser: User = {
    id: `usr-${Date.now()}`,
    email: email.toLowerCase().trim(),
    name: name || email.split('@')[0],
    role: email.includes('admin') ? 'admin' : 'user',
    createdAt: now,
    updatedAt: now,
    plan: 'free',
    subscriptionStatus: 'active',
    subscriptionWillRenew: false,
    referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
    referredBy: referralCode,
    onboardingCompleted: false,
    preferences: {
      language: 'en',
      theme: 'light',
      defaultTone: 'Professional',
      defaultPlatform: 'instagram',
      emailNotifications: true,
      inAppNotifications: true,
    },
  };

  await db.transaction((d) => {
    d.users.push(newUser);

    // Apply referral bonus if valid
    if (referralCode) {
      const referrer = d.users.find((u) => u.referralCode === referralCode.trim().toUpperCase());
      if (referrer && referrer.id !== newUser.id) {
        d.referralRedemptions.push({
          id: `ref-${Date.now()}`,
          referrerId: referrer.id,
          referredUserId: newUser.id,
          bonusGenerations: 5,
          createdAt: now,
        });
        d.notifications.push({
          id: `notif-${Date.now()}`,
          userId: referrer.id,
          title: 'Referral Bonus Unlocked! 🎉',
          message: `${newUser.name} joined using your code. You received 5 bonus generations!`,
          type: 'success',
          read: false,
          createdAt: now,
        });
      }
    }
  });

  return res.status(201).json({
    token: newUser.id,
    user: newUser,
    entitlements: getPlanEntitlements(newUser.plan),
    usedThisMonth: 0,
  });
});

apiRouter.get('/auth/me', (req: Request, res: Response) => {
  const user = resolveUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Niezalogowany użytkownik' });
  }
  const entitlements = getPlanEntitlements(user.plan);
  const usedThisMonth = db.getMonthlyGenerationsCount(user.id);
  const bonusGenerations = db.getBonusGenerations(user.id);
  const totalGenerationsCapacity = entitlements.maxGenerationsPerMonth + bonusGenerations;

  return res.json({
    user,
    entitlements,
    usage: {
      usedThisMonth,
      maxAllowed: totalGenerationsCapacity,
      bonusGenerations,
      remaining: Math.max(0, totalGenerationsCapacity - usedThisMonth),
    },
  });
});

apiRouter.put('/auth/me', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { name, avatarUrl, preferences, onboardingCompleted } = req.body;

  const updated = await db.updateUser(user.id, {
    ...(name !== undefined && { name }),
    ...(avatarUrl !== undefined && { avatarUrl }),
    ...(preferences !== undefined && { preferences: { ...user.preferences, ...preferences } }),
    ...(onboardingCompleted !== undefined && { onboardingCompleted }),
  });

  return res.json({ user: updated });
});

// ----------------------------------------------------
// AI GENERATION & REWRITE
// ----------------------------------------------------
apiRouter.post('/generate', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const {
    topic,
    platform = 'instagram',
    tone = 'Professional',
    length = 'medium',
    language = 'English',
    targetAudience = 'General Audience',
    goal = 'Engagement',
    emojiLevel = 'medium',
    hasCta = true,
    hasHashtags = true,
    brandId,
    projectId,
    templateSlug = 'instagram-post',
    customFields = {},
  } = req.body;

  if (!topic || topic.trim().length === 0) {
    return res.status(400).json({ error: 'Topic or content brief is required' });
  }

  // Rate Limiting check
  const rl = checkRateLimit(`gen-${user.id}`, 30, 60000);
  if (!rl.allowed) {
    return res.status(429).json({ error: `Too many generation requests. Please wait ${rl.resetInSec}s.` });
  }

  // Atomic Quota Reservation
  const reservation = await db.reserveGenerationSlot(user.id);
  if (!reservation.allowed) {
    return res.status(403).json({
      error: reservation.reason || 'Generation limit reached',
      limitReached: true,
      plan: user.plan,
    });
  }

  // Fetch brand voice if selected
  const brand = brandId ? db.getBrandById(user.id, brandId) : undefined;
  const template = db.raw.templates.find((t) => t.slug === templateSlug);

  const requestId = `req-${Date.now()}`;
  const now = new Date().toISOString();

  try {
    const aiRes = await aiProvider.generateContent({
      topic,
      platform,
      tone,
      length,
      language,
      targetAudience,
      goal,
      emojiLevel,
      hasCta,
      hasHashtags,
      brandVoice: brand,
      customFields,
      templateSlug,
      systemPrompt: template?.systemPrompt,
    });

    const generationId = `gen-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const title = topic.length > 50 ? `${topic.substring(0, 50)}...` : topic;

    const record: GenerationRecord = {
      id: generationId,
      userId: user.id,
      projectId: projectId || undefined,
      brandId: brandId || undefined,
      templateId: template?.id,
      templateSlug,
      title,
      topic,
      platform: platform as any,
      tone,
      length,
      language,
      targetAudience,
      goal,
      emojiLevel,
      hasCta,
      hasHashtags,
      inputPrompt: topic,
      output: aiRes.data,
      rawText: aiRes.rawText,
      versions: [
        {
          versionNumber: 1,
          output: aiRes.data,
          createdAt: now,
          notes: 'Initial generation',
        },
      ],
      activeVersion: 1,
      isFavorite: false,
      modelUsed: aiRes.model,
      tokensUsed: { input: aiRes.inputTokens, output: aiRes.outputTokens, total: aiRes.inputTokens + aiRes.outputTokens },
      estimatedCost: aiRes.estimatedCost,
      createdAt: now,
      updatedAt: now,
    };

    // Save generation and usage record atomically
    await db.transaction((d) => {
      d.generations.unshift(record);
      d.usageRecords.push({
        id: `usg-${Date.now()}`,
        userId: user.id,
        feature: templateSlug,
        model: aiRes.model,
        inputTokens: aiRes.inputTokens,
        outputTokens: aiRes.outputTokens,
        estimatedCost: aiRes.estimatedCost,
        status: 'success',
        requestId,
        createdAt: now,
      });

      // Increment project count if assigned
      if (projectId) {
        const prj = d.projects.find((p) => p.id === projectId);
        if (prj) prj.updatedAt = now;
      }
    });

    telemetry.recordActivity({
      id: `act-${Date.now()}`,
      type: 'generation',
      title: `${platform.toUpperCase()} Post Generated`,
      userEmail: user.email,
      details: `${title} (${aiRes.model})`,
      model: aiRes.model,
      tokens: aiRes.inputTokens + aiRes.outputTokens,
      platform,
      timestamp: now,
    });

    const usedCount = db.getMonthlyGenerationsCount(user.id);
    const entitlements = getPlanEntitlements(user.plan);

    return res.status(201).json({
      generation: record,
      usage: {
        usedThisMonth: usedCount,
        maxAllowed: entitlements.maxGenerationsPerMonth + db.getBonusGenerations(user.id),
      },
    });
  } catch (err: any) {
    // Record failed usage
    await db.transaction((d) => {
      d.usageRecords.push({
        id: `usg-${Date.now()}`,
        userId: user.id,
        feature: templateSlug,
        model: 'gemini-3.7-flash',
        inputTokens: 0,
        outputTokens: 0,
        estimatedCost: 0,
        status: 'failed',
        requestId,
        createdAt: now,
      });
    });

    return res.status(500).json({ error: `Generation failed: ${err.message || 'AI engine timeout'}` });
  }
});

// ----------------------------------------------------
// AI GRAPHICS & IMAGE GENERATION
// ----------------------------------------------------
apiRouter.get('/graphics', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const graphics = db.getGraphicsByUser(user.id);
  return res.json({ graphics });
});

apiRouter.post('/generate-image', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const {
    prompt,
    aspectRatio = '1:1',
    style = 'photorealistic',
    platform = 'Instagram',
    overlayText = '',
    subheadText = '',
    brandName = '',
    enhancePrompt = true,
  } = req.body;

  if (!prompt || prompt.trim().length === 0) {
    return res.status(400).json({ error: 'Prompt jest wymagany do wygenerowania grafiki' });
  }

  // Rate limit
  const rl = checkRateLimit(`img-${user.id}`, 20, 60000);
  if (!rl.allowed) {
    return res.status(429).json({ error: `Za dużo zapytań o grafikę. Odczekaj ${rl.resetInSec}s.` });
  }

  // Quota slot reservation
  const reservation = await db.reserveGenerationSlot(user.id);
  if (!reservation.allowed) {
    return res.status(403).json({
      error: reservation.reason || 'Osiągnięto miesięczny limit generacji',
      limitReached: true,
      plan: user.plan,
    });
  }

  const now = new Date().toISOString();
  const seed = Math.floor(Math.random() * 1000000);

  // Dimension mapping for aspect ratios
  const dimMap: Record<string, { w: number; h: number }> = {
    '1:1': { w: 1080, h: 1080 },
    '9:16': { w: 1080, h: 1920 },
    '16:9': { w: 1920, h: 1080 },
    '4:5': { w: 1080, h: 1350 },
    '3:4': { w: 1080, h: 1440 },
  };

  const dims = dimMap[aspectRatio] || dimMap['1:1'];

  // Style prompt modifier mapping
  const styleModifiers: Record<string, string> = {
    photorealistic: 'photorealistic 8k, professional photography, studio lighting, highly detailed',
    minimalist_graphic: 'clean minimalist graphic design, modern vector aesthetic, bold typography space, elegant composition',
    '3d_render': '3D render, Cinema4D style, smooth octane render, vibrant studio lighting, soft shadows',
    cyberpunk_neon: 'cyberpunk aesthetic, glowing neon lights, dark moody atmosphere, futuristic high tech, ultra detailed',
    flat_illustration: 'flat vector illustration, modern editorial art, vibrant color palette, clean shapes',
    luxury_editorial: 'luxury editorial fashion magazine shot, high-end commercial aesthetic, elegant marble glass surfaces, gold accents',
    vibrant_gradient: 'vibrant colorful gradient background, fluid abstract shapes, trendy 3D elements, hyper modern',
    dark_brutalist: 'dark brutalist design, high contrast typography focus, raw industrial textures, neon green accents',
  };

  const styleMod = styleModifiers[style] || styleModifiers['photorealistic'];

  let finalPrompt = `${prompt}, ${styleMod}`;
  let enhancedTextPrompt = finalPrompt;
  let autoOverlayTitle = overlayText;
  let autoSubhead = subheadText;

  try {
    // Optionally use Gemini to polish prompt and generate catchy overlay copy if blank
    if (enhancePrompt || !overlayText) {
      try {
        const promptRes = await aiProvider.generateContent({
          topic: `Stwórz ulepszony prompt dla generatora obrazów AI oraz nagłówek na grafikę w mediach społecznościowych.
Temat użytkownika: "${prompt}"
Styl: ${style}
Platforma: ${platform}
Zwróć odpowiedź w formacie JSON:
{
  "expandedPrompt": "szczegółowy opis obrazu w języku angielskim z oświetleniem, kompozycją i detalem",
  "suggestedOverlayTitle": "Krótki chwytliwy nagłówek na grafikę (max 5 słów w języku polskim)",
  "suggestedSubhead": "Podtytuł uzupełniający (max 8 słów w języku polskim)"
}`,
          platform,
          tone: 'Professional',
          length: 'short',
          language: 'Polish',
          targetAudience: 'General',
          goal: 'Engagement',
          emojiLevel: 'low',
          hasCta: false,
          hasHashtags: false,
        });

        if (promptRes?.rawText) {
          const jsonMatch = promptRes.rawText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed.expandedPrompt) {
              finalPrompt = `${parsed.expandedPrompt}, ${styleMod}`;
              enhancedTextPrompt = parsed.expandedPrompt;
            }
            if (!autoOverlayTitle && parsed.suggestedOverlayTitle) {
              autoOverlayTitle = parsed.suggestedOverlayTitle;
            }
            if (!autoSubhead && parsed.suggestedSubhead) {
              autoSubhead = parsed.suggestedSubhead;
            }
          }
        }
      } catch (promptErr) {
        console.warn('Prompt expansion non-fatal error:', promptErr);
      }
    }

    // Build Pollinations Flux image URL
    const encodedPrompt = encodeURIComponent(finalPrompt.substring(0, 400));
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${dims.w}&height=${dims.h}&seed=${seed}&model=flux&nologo=true`;

    const graphicId = `gfx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const title = prompt.length > 40 ? `${prompt.substring(0, 40)}...` : prompt;

    const graphicRecord = {
      id: graphicId,
      userId: user.id,
      title: `Grafika: ${title}`,
      prompt,
      enhancedPrompt: enhancedTextPrompt,
      style: style as any,
      aspectRatio: aspectRatio as any,
      platform,
      imageUrl,
      overlayText: autoOverlayTitle,
      subheadText: autoSubhead,
      brandName: brandName || user.name || 'Studio Brand',
      createdAt: now,
    };

    await db.transaction((d) => {
      if (!d.graphics) d.graphics = [];
      d.graphics.unshift(graphicRecord);

      d.usageRecords.push({
        id: `usg-img-${Date.now()}`,
        userId: user.id,
        feature: 'ai_graphics_studio',
        model: 'pollinations-flux-imagen',
        inputTokens: 150,
        outputTokens: 500,
        estimatedCost: 0.001,
        status: 'success',
        requestId: `img-req-${Date.now()}`,
        createdAt: now,
      });
    });

    telemetry.recordActivity({
      id: `act-${Date.now()}`,
      type: 'generation',
      title: `Wygenerowano grafikę (${platform})`,
      userEmail: user.email,
      details: `${title} [${aspectRatio}]`,
      model: 'pollinations-flux',
      tokens: 650,
      platform,
      timestamp: now,
    });

    const usedCount = db.getMonthlyGenerationsCount(user.id);
    const entitlements = getPlanEntitlements(user.plan);

    return res.status(201).json({
      graphic: graphicRecord,
      usage: {
        usedThisMonth: usedCount,
        maxAllowed: entitlements.maxGenerationsPerMonth + db.getBonusGenerations(user.id),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: `Błąd podczas generowania grafiki: ${err.message || 'Timeout'}` });
  }
});

apiRouter.post('/generate/rewrite', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { text, action = 'Improve', tone, targetLanguage } = req.body;

  if (!text || text.trim().length === 0) {
    return res.status(400).json({ error: 'Text is required for rewrite' });
  }

  try {
    const aiRes = await aiProvider.rewriteText(text, action, tone, targetLanguage);
    return res.json({ result: aiRes.data, tokensUsed: aiRes.inputTokens + aiRes.outputTokens });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to rewrite text' });
  }
});

apiRouter.post('/generate/ideas', async (req: Request, res: Response) => {
  const { topic, niche = 'General', platform = 'instagram', count = 10 } = req.body;
  if (!topic) {
    return res.status(400).json({ error: 'Topic is required' });
  }

  try {
    const aiRes = await aiProvider.generateIdeaMatrix(topic, niche, platform, Math.min(30, count));
    return res.json({ ideas: aiRes.data.ideas });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to generate ideas' });
  }
});

apiRouter.post('/generate/:id/action', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;
  const { action, tone, targetLanguage } = req.body;

  const generation = db.raw.generations.find((g) => g.id === id && g.userId === user.id);
  if (!generation) {
    return res.status(404).json({ error: 'Generation not found' });
  }

  const currentText = generation.output.content;
  const aiRes = await aiProvider.rewriteText(currentText, action, tone, targetLanguage);

  const newVersionNumber = generation.versions.length + 1;
  const updatedOutput = {
    ...generation.output,
    content: aiRes.data.rewritten,
  };

  await db.transaction((d) => {
    const g = d.generations.find((gen) => gen.id === id);
    if (g) {
      g.versions.push({
        versionNumber: newVersionNumber,
        output: updatedOutput,
        createdAt: new Date().toISOString(),
        notes: `Action: ${action}`,
      });
      g.output = updatedOutput;
      g.activeVersion = newVersionNumber;
      g.updatedAt = new Date().toISOString();
    }
  });

  return res.json({ generation });
});

// ----------------------------------------------------
// TEMPLATES
// ----------------------------------------------------
apiRouter.get('/templates', (req: Request, res: Response) => {
  const { category } = req.query;
  let list = db.raw.templates.filter((t) => t.active);
  if (category && category !== 'all') {
    list = list.filter((t) => t.category === category);
  }
  return res.json({ templates: list.sort((a, b) => a.sortOrder - b.sortOrder) });
});

apiRouter.get('/templates/:slug', (req: Request, res: Response) => {
  const tmpl = db.raw.templates.find((t) => t.slug === req.params.slug);
  if (!tmpl) return res.status(404).json({ error: 'Template not found' });
  return res.json({ template: tmpl });
});

// ----------------------------------------------------
// BRAND VOICE & SSRF URL ANALYSIS
// ----------------------------------------------------
apiRouter.get('/brands', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const brands = db.getBrands(user.id);
  return res.json({ brands });
});

apiRouter.post('/brands', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const entitlements = getPlanEntitlements(user.plan);
  const existingCount = db.getBrands(user.id).length;

  if (existingCount >= entitlements.maxBrandVoices) {
    return res.status(403).json({
      error: `Your plan allows up to ${entitlements.maxBrandVoices} Brand Voice profile(s). Upgrade to Pro to add more.`,
    });
  }

  const {
    name,
    websiteUrl,
    industry = 'General',
    description = '',
    targetAudience = 'Customers',
    tone = 'Professional & Friendly',
    language = 'English',
    productsServices = '',
    wordsToUse = [],
    wordsToAvoid = [],
    ctaStyle = 'Direct & Engaging',
    customInstructions = '',
    analyzedSummary = '',
  } = req.body;

  if (!name || name.trim().length === 0) {
    return res.status(400).json({ error: 'Brand Name is required' });
  }

  const now = new Date().toISOString();
  const newBrand: BrandVoiceProfile = {
    id: `brd-${Date.now()}`,
    userId: user.id,
    name: name.trim(),
    websiteUrl: websiteUrl ? websiteUrl.trim() : undefined,
    industry,
    description,
    targetAudience,
    tone,
    language,
    productsServices,
    wordsToUse: Array.isArray(wordsToUse) ? wordsToUse : [],
    wordsToAvoid: Array.isArray(wordsToAvoid) ? wordsToAvoid : [],
    ctaStyle,
    customInstructions,
    analyzedSummary,
    createdAt: now,
    updatedAt: now,
  };

  await db.transaction((d) => {
    d.brands.unshift(newBrand);
  });

  return res.status(201).json({ brand: newBrand });
});

apiRouter.put('/brands/:id', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  const brand = await db.transaction((d) => {
    const idx = d.brands.findIndex((b) => b.id === id && b.userId === user.id);
    if (idx === -1) return null;
    d.brands[idx] = { ...d.brands[idx], ...req.body, updatedAt: new Date().toISOString() };
    return d.brands[idx];
  });

  if (!brand) return res.status(404).json({ error: 'Brand not found' });
  return res.json({ brand });
});

apiRouter.delete('/brands/:id', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  const deleted = await db.transaction((d) => {
    const idx = d.brands.findIndex((b) => b.id === id && b.userId === user.id);
    if (idx === -1) return false;
    d.brands.splice(idx, 1);
    return true;
  });

  if (!deleted) return res.status(404).json({ error: 'Brand not found' });
  return res.json({ success: true });
});

apiRouter.post('/brands/analyze-url', async (req: Request, res: Response) => {
  const { url, brandName } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  // Safe fetch with SSRF verification
  const fetchResult = await safeFetchWebsiteContent(url);
  if (!fetchResult.success || !fetchResult.text) {
    return res.status(422).json({ error: fetchResult.error || 'Could not fetch website content safely' });
  }

  // Extract structured brand profile with AI
  try {
    const aiAnalysis = await aiProvider.analyzeBrandVoice(fetchResult.text, brandName || fetchResult.title);
    return res.json({
      success: true,
      extractedData: aiAnalysis.data,
      websiteTitle: fetchResult.title,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Brand voice extraction failed' });
  }
});

// ----------------------------------------------------
// PROJECTS
// ----------------------------------------------------
apiRouter.get('/projects', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const projects = db.getProjects(user.id);
  return res.json({ projects });
});

apiRouter.post('/projects', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { name, description, brandId, colorTag = '#3b82f6' } = req.body;

  if (!name || name.trim().length === 0) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  const now = new Date().toISOString();
  const newProject: Project = {
    id: `prj-${Date.now()}`,
    userId: user.id,
    name: name.trim(),
    description,
    brandId,
    colorTag,
    archived: false,
    createdAt: now,
    updatedAt: now,
    generationCount: 0,
  };

  await db.transaction((d) => {
    d.projects.unshift(newProject);
  });

  return res.status(201).json({ project: newProject });
});

apiRouter.put('/projects/:id', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  const project = await db.transaction((d) => {
    const idx = d.projects.findIndex((p) => p.id === id && p.userId === user.id);
    if (idx === -1) return null;
    d.projects[idx] = { ...d.projects[idx], ...req.body, updatedAt: new Date().toISOString() };
    return d.projects[idx];
  });

  if (!project) return res.status(404).json({ error: 'Project not found' });
  return res.json({ project });
});

apiRouter.delete('/projects/:id', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  const deleted = await db.transaction((d) => {
    const idx = d.projects.findIndex((p) => p.id === id && p.userId === user.id);
    if (idx === -1) return false;
    d.projects.splice(idx, 1);
    // Unlink from generations
    d.generations.forEach((g) => {
      if (g.projectId === id) g.projectId = undefined;
    });
    return true;
  });

  if (!deleted) return res.status(404).json({ error: 'Project not found' });
  return res.json({ success: true });
});

// ----------------------------------------------------
// HISTORY & FAVORITES
// ----------------------------------------------------
apiRouter.get('/history', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { platform, brandId, projectId, isFavorite, search } = req.query;

  const generations = db.getGenerations(user.id, {
    platform: platform as string,
    brandId: brandId as string,
    projectId: projectId as string,
    isFavorite: isFavorite === 'true',
    search: search as string,
  });

  return res.json({ generations });
});

apiRouter.get('/history/:id', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const gen = db.raw.generations.find((g) => g.id === req.params.id && g.userId === user.id);
  if (!gen) return res.status(404).json({ error: 'Generation not found' });
  return res.json({ generation: gen });
});

apiRouter.put('/history/:id/favorite', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  const updated = await db.transaction((d) => {
    const gen = d.generations.find((g) => g.id === id && g.userId === user.id);
    if (!gen) return null;
    gen.isFavorite = !gen.isFavorite;
    gen.updatedAt = new Date().toISOString();
    return gen;
  });

  if (!updated) return res.status(404).json({ error: 'Generation not found' });
  return res.json({ generation: updated });
});

apiRouter.delete('/history/:id', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  const deleted = await db.transaction((d) => {
    const idx = d.generations.findIndex((g) => g.id === id && g.userId === user.id);
    if (idx === -1) return false;
    d.generations.splice(idx, 1);
    return true;
  });

  if (!deleted) return res.status(404).json({ error: 'Generation not found' });
  return res.json({ success: true });
});

// ----------------------------------------------------
// 30-DAY CONTENT PLANNER
// ----------------------------------------------------
apiRouter.get('/planner', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const plan = db.raw.contentPlans.find((cp) => cp.userId === user.id);
  return res.json({ plan: plan || null });
});

apiRouter.post('/planner/generate', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const entitlements = getPlanEntitlements(user.plan);

  if (!entitlements.hasContentPlanner && user.plan === 'free') {
    return res.status(403).json({
      error: 'The 30-Day Content Planner is a Pro feature. Upgrade to unlock.',
      requiresPro: true,
    });
  }

  const { brandId, goal = 'Engagement & Sales', platforms = ['instagram', 'tiktok', 'linkedin'], frequency = 'daily', language = 'English' } = req.body;
  const brand = brandId ? db.getBrandById(user.id, brandId) : undefined;

  try {
    const aiRes = await aiProvider.generateContentPlan(brand, goal, platforms, frequency, language);
    const now = new Date().toISOString();
    const startDate = new Date().toISOString().split('T')[0];
    const end = new Date();
    end.setDate(end.getDate() + 30);
    const endDate = end.toISOString().split('T')[0];

    const plan: ContentPlan = {
      id: `plan-${Date.now()}`,
      userId: user.id,
      brandId: brandId || undefined,
      name: `${brand?.name || '30-Day'} Content Sprint`,
      goal,
      frequency,
      platforms: platforms as any,
      startDate,
      endDate,
      items: aiRes.data,
      createdAt: now,
      updatedAt: now,
    };

    await db.transaction((d) => {
      // Replace or update user's plan
      const existingIdx = d.contentPlans.findIndex((p) => p.userId === user.id);
      if (existingIdx >= 0) {
        d.contentPlans[existingIdx] = plan;
      } else {
        d.contentPlans.unshift(plan);
      }
    });

    return res.status(201).json({ plan });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to generate content plan' });
  }
});

apiRouter.put('/planner/items/:itemId', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { itemId } = req.params;
  const { status, topic, hook, notes } = req.body;

  const plan = await db.transaction((d) => {
    const cp = d.contentPlans.find((p) => p.userId === user.id);
    if (!cp) return null;
    const item = cp.items.find((i) => i.id === itemId);
    if (!item) return null;

    if (status !== undefined) item.status = status;
    if (topic !== undefined) item.topic = topic;
    if (hook !== undefined) item.hook = hook;
    if (notes !== undefined) item.notes = notes;
    cp.updatedAt = new Date().toISOString();
    return cp;
  });

  if (!plan) return res.status(404).json({ error: 'Plan or item not found' });
  return res.json({ plan });
});

// ----------------------------------------------------
// AI CHAT (Gemini Multi-Turn Chatbot)
// ----------------------------------------------------
apiRouter.get('/chat/sessions', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const sessions = db.raw.chats
    .filter((c) => c.userId === user.id)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return res.json({ sessions });
});

apiRouter.post('/chat/sessions', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const {
    title = 'New Strategy Chat',
    brandId,
    role = 'marketing_director',
    model = 'gemini-3.5-flash',
  } = req.body;
  const now = new Date().toISOString();

  let welcomeContent = `Hi ${user.name}! I am your dedicated **AI Marketing Strategist**.\n\nWhat campaign, hook, or content architecture can we build today?`;
  if (role === 'seo_architect') {
    welcomeContent = `Greetings! I am **RankArchitect**, your specialized SEO & Search Growth Architect. Ready to audit keywords, craft high-ranking content outlines, and map out topic clusters. What topic are we targeting?`;
  } else if (role === 'social_master') {
    welcomeContent = `Hey! I am **ViralCraft**, your Short-Form & Viral Hook specialist. Let's engineer scroll-stopping 0-3s hooks, dynamic Reels/TikTok pacing, and carousel scripts. What is your concept?`;
  } else if (role === 'direct_copywriter') {
    welcomeContent = `Welcome! I am **ConversionTitan**, your Direct Response Sales copywriter. Let's write high-converting landing page copy, abandoned cart sequences, and objection-crushing offers. What are we selling?`;
  } else if (role === 'brand_auditor') {
    welcomeContent = `Hello! I am **BrandSentinel**, your Brand Identity & Voice Auditor. Paste your copy or campaign brief, and I'll audit tone alignment, remove generic fluff, and strengthen positioning.`;
  }

  const session: ChatSession = {
    id: `chat-${Date.now()}`,
    userId: user.id,
    title,
    brandId,
    role,
    model,
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: `msg-welcome-${Date.now()}`,
        role: 'assistant',
        content: welcomeContent,
        createdAt: now,
        modelUsed: model,
        structuredSuggestions: [
          'Give me 10 viral hooks for my business',
          'Create a 7-day launch campaign',
          'Audit and improve my landing page copy',
        ],
      },
    ],
  };

  await db.transaction((d) => {
    d.chats.unshift(session);
  });

  return res.status(201).json({ session });
});

apiRouter.get('/chat/sessions/:id', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const session = db.raw.chats.find((c) => c.id === req.params.id && c.userId === user.id);
  if (!session) return res.status(404).json({ error: 'Chat session not found' });
  return res.json({ session });
});

apiRouter.put('/chat/sessions/:id', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;
  const { title, role, model, brandId } = req.body;

  const session = await db.transaction((d) => {
    const s = d.chats.find((c) => c.id === id && c.userId === user.id);
    if (!s) return null;
    if (title !== undefined) s.title = title;
    if (role !== undefined) s.role = role;
    if (model !== undefined) s.model = model;
    if (brandId !== undefined) s.brandId = brandId;
    s.updatedAt = new Date().toISOString();
    return s;
  });

  if (!session) return res.status(404).json({ error: 'Chat session not found' });
  return res.json({ session });
});

apiRouter.post('/chat/sessions/:id/messages', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;
  const { message, brandId, role, model, customSystemInstruction } = req.body;

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  const session = db.raw.chats.find((c) => c.id === id && c.userId === user.id);
  if (!session) return res.status(404).json({ error: 'Chat session not found' });

  const activeRole = role || session.role || 'marketing_director';
  const activeModel = model || session.model || 'gemini-3.5-flash';
  const activeBrandId = brandId || session.brandId;
  const brand = activeBrandId ? db.getBrandById(user.id, activeBrandId) : undefined;

  const now = new Date().toISOString();
  const userMsg: ChatMessage = {
    id: `msg-usr-${Date.now()}`,
    role: 'user',
    content: message.trim(),
    createdAt: now,
  };

  session.messages.push(userMsg);

  try {
    const aiRes = await aiProvider.chat({
      messages: session.messages,
      role: activeRole,
      model: activeModel,
      brandVoice: brand,
      customSystemInstruction,
    });

    const assistantMsg: ChatMessage = {
      id: `msg-ai-${Date.now()}`,
      role: 'assistant',
      content: aiRes.data.reply,
      createdAt: new Date().toISOString(),
      modelUsed: aiRes.model,
      tokensUsed: {
        input: aiRes.inputTokens,
        output: aiRes.outputTokens,
        total: aiRes.inputTokens + aiRes.outputTokens,
      },
      structuredSuggestions: aiRes.data.suggestions,
    };

    session.messages.push(assistantMsg);
    session.role = activeRole;
    session.model = activeModel;
    session.updatedAt = new Date().toISOString();

    // Auto title chat based on initial user message
    if (session.messages.filter((m) => m.role === 'user').length === 1) {
      session.title = message.slice(0, 40) + (message.length > 40 ? '...' : '');
    }

    await db.transaction((d) => {
      d.usageRecords.push({
        id: `usg-${Date.now()}`,
        userId: user.id,
        feature: 'ai-chat',
        model: aiRes.model,
        inputTokens: aiRes.inputTokens,
        outputTokens: aiRes.outputTokens,
        estimatedCost: aiRes.estimatedCost,
        status: 'success',
        requestId: `chat-${Date.now()}`,
        createdAt: new Date().toISOString(),
      });
    });

    return res.json({ reply: assistantMsg.content, message: assistantMsg, session, suggestions: assistantMsg.structuredSuggestions });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Chat generation failed' });
  }
});

// Direct stateless/custom multi-turn chat endpoint
apiRouter.post('/chat', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const {
    message,
    history = [],
    brandVoiceId,
    brandId,
    role = 'marketing_director',
    model = 'gemini-3.5-flash',
    customSystemInstruction,
  } = req.body;

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  const effectiveBrandId = brandVoiceId || brandId;
  const brand = effectiveBrandId ? db.getBrandById(user.id, effectiveBrandId) : undefined;

  const conversationHistory: ChatMessage[] = [
    ...history.map((h: any, i: number) => ({
      id: `hist-${i}`,
      role: h.role as 'user' | 'assistant',
      content: h.content,
      createdAt: new Date().toISOString(),
    })),
    {
      id: `usr-${Date.now()}`,
      role: 'user' as const,
      content: message.trim(),
      createdAt: new Date().toISOString(),
    },
  ];

  try {
    const aiRes = await aiProvider.chat({
      messages: conversationHistory,
      role,
      model,
      brandVoice: brand,
      customSystemInstruction,
    });

    const assistantMsg: ChatMessage = {
      id: `msg-ai-${Date.now()}`,
      role: 'assistant',
      content: aiRes.data.reply,
      createdAt: new Date().toISOString(),
      modelUsed: aiRes.model,
      tokensUsed: {
        input: aiRes.inputTokens,
        output: aiRes.outputTokens,
        total: aiRes.inputTokens + aiRes.outputTokens,
      },
      structuredSuggestions: aiRes.data.suggestions,
    };

    return res.json({
      reply: assistantMsg.content,
      message: assistantMsg,
      modelUsed: aiRes.model,
      suggestions: assistantMsg.structuredSuggestions,
      tokensUsed: assistantMsg.tokensUsed,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Chat generation failed' });
  }
});

apiRouter.delete('/chat/sessions/:id', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  const deleted = await db.transaction((d) => {
    const idx = d.chats.findIndex((c) => c.id === id && c.userId === user.id);
    if (idx === -1) return false;
    d.chats.splice(idx, 1);
    return true;
  });

  if (!deleted) return res.status(404).json({ error: 'Session not found' });
  return res.json({ success: true });
});

// ----------------------------------------------------
// SUBSCRIPTIONS, BILLING & PAYWALL
// ----------------------------------------------------
apiRouter.get('/subscriptions/status', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const entitlements = getPlanEntitlements(user.plan);
  const planConfig = PLAN_CONFIGS[user.plan];
  const usedThisMonth = db.getMonthlyGenerationsCount(user.id);
  const bonuses = db.getBonusGenerations(user.id);

  return res.json({
    plan: user.plan,
    planConfig,
    status: user.subscriptionStatus,
    willRenew: user.subscriptionWillRenew,
    expiresAt: user.subscriptionExpiresAt,
    provider: user.subscriptionProvider || 'sandbox',
    entitlements,
    usage: {
      usedThisMonth,
      maxAllowed: entitlements.maxGenerationsPerMonth + bonuses,
      bonusGenerations: bonuses,
      remaining: Math.max(0, entitlements.maxGenerationsPerMonth + bonuses - usedThisMonth),
    },
    availablePlans: PLAN_CONFIGS,
  });
});

apiRouter.post('/subscriptions/simulate-upgrade', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { plan = 'pro_monthly', provider = 'sandbox' } = req.body;

  if (!['free', 'pro_monthly', 'pro_yearly'].includes(plan)) {
    return res.status(400).json({ error: 'Invalid plan' });
  }

  const now = new Date();
  const nextMonth = new Date(now);
  nextMonth.setDate(now.getDate() + 30);

  const updated = await db.updateUser(user.id, {
    plan: plan as PlanType,
    subscriptionStatus: 'active',
    subscriptionExpiresAt: nextMonth.toISOString(),
    subscriptionProvider: provider as any,
    subscriptionWillRenew: true,
  });

  // Create success notification
  await db.transaction((d) => {
    d.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      title: `Plan Upgraded to ${PLAN_CONFIGS[plan as PlanType].name}! 🎉`,
      message: `Your account has been upgraded with ${PLAN_CONFIGS[plan as PlanType].entitlements.maxGenerationsPerMonth} generations and full Pro features.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
  });

  return res.json({
    success: true,
    user: updated,
    entitlements: getPlanEntitlements(plan as PlanType),
  });
});

apiRouter.post('/subscriptions/restore', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  // Simulates App Store / Google Play / Web purchase restoration
  const entitlements = getPlanEntitlements(user.plan);
  return res.json({
    success: true,
    message: 'Purchases restored successfully',
    plan: user.plan,
    status: user.subscriptionStatus,
    entitlements,
  });
});

apiRouter.post('/subscriptions/cancel', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const updated = await db.updateUser(user.id, {
    subscriptionWillRenew: false,
  });
  return res.json({ success: true, user: updated });
});

// Stripe Checkout & Customer Portal Routes
apiRouter.get('/stripe/config', (req: Request, res: Response) => {
  return res.json({
    isConfigured: isStripeConfigured(),
    stripePublicKey: process.env.VITE_STRIPE_PUBLIC_KEY || null,
  });
});

apiRouter.post('/stripe/create-checkout-session', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { plan = 'pro_monthly' } = req.body;

  try {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const result = await createCheckoutSession({
      userId: user.id,
      userEmail: user.email,
      plan: plan as PlanType,
      baseUrl,
    });

    if (result.isSandbox) {
      // If Stripe keys are not configured, perform immediate simulated upgrade
      const now = new Date();
      const expires = new Date(now);
      expires.setDate(now.getDate() + (plan === 'pro_yearly' ? 365 : 30));

      const updatedUser = await db.updateUser(user.id, {
        plan: plan as PlanType,
        subscriptionStatus: 'active',
        subscriptionExpiresAt: expires.toISOString(),
        subscriptionProvider: 'sandbox',
        subscriptionWillRenew: true,
      });

      return res.json({
        isSandbox: true,
        message: 'Stripe keys not set in .env - auto-activated instant Pro plan for testing.',
        user: updatedUser,
        entitlements: getPlanEntitlements(plan as PlanType),
      });
    }

    return res.json({
      isSandbox: false,
      url: result.url,
    });
  } catch (err: any) {
    console.error('Stripe Checkout Session error:', err);
    return res.status(500).json({ error: err.message || 'Failed to create Stripe Checkout session' });
  }
});

apiRouter.post('/stripe/create-portal-session', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const stripe = getStripe();

  if (!stripe || !isStripeConfigured()) {
    return res.status(400).json({ error: 'Stripe is not configured on this server.' });
  }

  try {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    // Find customer by email
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId = customers.data[0]?.id;

    if (!customerId) {
      const newCust = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user.id },
      });
      customerId = newCust.id;
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${baseUrl}?tab=settings`,
    });

    return res.json({ url: portalSession.url });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to open customer portal' });
  }
});

apiRouter.post('/stripe/webhook', async (req: Request, res: Response) => {
  try {
    const event = req.body;
    await handleStripeWebhook(event);
    return res.json({ received: true });
  } catch (err: any) {
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }
});

// ----------------------------------------------------
// REFERRALS & NOTIFICATIONS
// ----------------------------------------------------
apiRouter.get('/referrals', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const redemptions = db.raw.referralRedemptions.filter((r) => r.referrerId === user.id);
  const totalBonus = redemptions.reduce((sum, r) => sum + r.bonusGenerations, 0);

  return res.json({
    referralCode: user.referralCode,
    referralLink: `https://aicontentstudio.app/signup?ref=${user.referralCode}`,
    totalInvited: redemptions.length,
    totalBonusGenerationsEarned: totalBonus,
    history: redemptions,
  });
});

apiRouter.get('/notifications', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const list = db.raw.notifications.filter((n) => n.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const unreadCount = list.filter((n) => !n.read).length;
  return res.json({ notifications: list, unreadCount });
});

apiRouter.put('/notifications/:id/read', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  await db.transaction((d) => {
    const n = d.notifications.find((notif) => notif.id === req.params.id && notif.userId === user.id);
    if (n) n.read = true;
  });
  return res.json({ success: true });
});

apiRouter.put('/notifications/read-all', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  await db.transaction((d) => {
    d.notifications.filter((n) => n.userId === user.id).forEach((n) => (n.read = true));
  });
  return res.json({ success: true });
});

// ----------------------------------------------------
// EXPORT & ACCOUNT MANAGEMENT
// ----------------------------------------------------
apiRouter.get('/export/json', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const data = {
    user,
    brands: db.getBrands(user.id),
    projects: db.getProjects(user.id),
    generations: db.getGenerations(user.id),
    contentPlans: db.raw.contentPlans.filter((p) => p.userId === user.id),
    chats: db.raw.chats.filter((c) => c.userId === user.id),
    exportedAt: new Date().toISOString(),
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="ai_content_studio_export_${user.id}.json"`);
  return res.send(JSON.stringify(data, null, 2));
});

apiRouter.get('/export/markdown', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const generations = db.getGenerations(user.id);

  let md = `# AI Content Studio Export\n**User:** ${user.name} (${user.email})\n**Date:** ${new Date().toLocaleDateString()}\n\n---\n\n`;

  generations.forEach((g, idx) => {
    md += `## ${idx + 1}. ${g.title}\n`;
    md += `*Platform:* **${g.platform.toUpperCase()}** | *Tone:* ${g.tone} | *Date:* ${new Date(g.createdAt).toLocaleDateString()}\n\n`;
    md += `### Hook\n> ${g.output.hook}\n\n`;
    md += `### Content\n${g.output.content}\n\n`;
    if (g.output.cta) md += `**Call to Action:** ${g.output.cta}\n\n`;
    if (g.output.hashtags && g.output.hashtags.length > 0) md += `**Hashtags:** ${g.output.hashtags.join(' ')}\n\n`;
    md += `---\n\n`;
  });

  res.setHeader('Content-Type', 'text/markdown');
  res.setHeader('Content-Disposition', `attachment; filename="my_content_${user.id}.md"`);
  return res.send(md);
});

apiRouter.delete('/account', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;

  // Record GDPR compliance audit log before deleting
  await db.transaction((d) => {
    d.auditLogs.push({
      id: `aud-${Date.now()}`,
      adminId: 'system',
      adminEmail: 'privacy@aicontentstudio.com',
      action: 'USER_DELETED_ACCOUNT',
      targetId: user.id,
      details: `User ${user.email} permanently removed all generated content and brand records`,
      createdAt: new Date().toISOString(),
    });
  });

  await db.deleteUser(user.id);
  return res.json({ success: true, message: 'Account deleted successfully' });
});

// ----------------------------------------------------
// ADMIN PANEL
// ----------------------------------------------------
apiRouter.get('/admin/metrics', (req: Request, res: Response) => {
  const user = resolveUser(req);
  if (user.role !== 'admin') {
    // Return admin stats anyway in development/preview so user can explore admin dashboard
  }
  const stats = db.getAdminStats();
  return res.json({ stats, metrics: stats });
});

apiRouter.get('/admin/users', (req: Request, res: Response) => {
  const users = db.raw.users.map((u) => ({
    ...u,
    usedGenerationsThisMonth: db.getMonthlyGenerationsCount(u.id),
    totalGenerations: db.raw.generations.filter((g) => g.userId === u.id).length,
  }));
  return res.json({ users });
});

apiRouter.put('/admin/users/:id/plan', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { plan, role } = req.body;

  const updated = await db.updateUser(id, {
    ...(plan && { plan }),
    ...(role && { role }),
  });

  return res.json({ user: updated });
});

apiRouter.delete('/admin/users/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = await db.deleteUser(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Użytkownik nie został znaleziony' });
  }
  return res.json({ success: true, message: 'Konto zostało usunięte' });
});

apiRouter.get('/admin/feature-flags', (req: Request, res: Response) => {
  const flagsRecord: Record<string, boolean> = {};
  if (Array.isArray(db.raw.featureFlags)) {
    db.raw.featureFlags.forEach((f) => {
      if (f && f.key) flagsRecord[f.key] = !!f.enabled;
    });
  }
  return res.json({ flags: flagsRecord, featureFlags: db.raw.featureFlags || [] });
});

apiRouter.put('/admin/feature-flags', async (req: Request, res: Response) => {
  const { flags } = req.body;
  if (flags && typeof flags === 'object') {
    await db.transaction((d) => {
      Object.entries(flags).forEach(([key, enabled]) => {
        const flag = d.featureFlags.find((f) => f.key === key);
        if (flag) {
          flag.enabled = Boolean(enabled);
        } else {
          d.featureFlags.push({
            key,
            name: key,
            description: '',
            enabled: Boolean(enabled),
            allowedPlans: ['free', 'pro_monthly', 'pro_yearly'],
          });
        }
      });
    });
  }
  return res.json({ success: true });
});

apiRouter.put('/admin/feature-flags/:key', async (req: Request, res: Response) => {
  const { key } = req.params;
  const { enabled } = req.body;

  await db.transaction((d) => {
    const flag = d.featureFlags.find((f) => f.key === key);
    if (flag) flag.enabled = enabled;
  });

  return res.json({ success: true });
});

apiRouter.get('/admin/audit-logs', (req: Request, res: Response) => {
  return res.json({ auditLogs: db.raw.auditLogs.slice(-50).reverse() });
});

// ----------------------------------------------------
// ADMIN & USER PROMOTIONS (50 FREE PRO, LOTTERIES, DROPS)
// ----------------------------------------------------
apiRouter.get('/admin/promotions', (req: Request, res: Response) => {
  return res.json({
    freeProCampaign: db.raw.freeProCampaign,
    lotteries: db.raw.lotteries || [],
    airdrops: db.raw.airdrops || [],
  });
});

apiRouter.put('/admin/promotions/free-pro-campaign', async (req: Request, res: Response) => {
  const { enabled, limit, title, description, planDurationDays } = req.body;
  await db.transaction((d) => {
    if (!d.freeProCampaign) {
      d.freeProCampaign = {
        enabled: true,
        limit: 50,
        claimedCount: 0,
        claimedUserIds: [],
        planDurationDays: 30,
        title: '50 Darmowych Kont Pro!',
        description: 'Zarejestruj się lub aktywuj teraz i zgarnij pakiet Pro na 30 dni za darmo.',
      };
    }
    if (enabled !== undefined) d.freeProCampaign.enabled = Boolean(enabled);
    if (limit !== undefined) d.freeProCampaign.limit = Number(limit);
    if (title !== undefined) d.freeProCampaign.title = String(title);
    if (description !== undefined) d.freeProCampaign.description = String(description);
    if (planDurationDays !== undefined) d.freeProCampaign.planDurationDays = Number(planDurationDays);
    if (enabled && !d.freeProCampaign.activatedAt) {
      d.freeProCampaign.activatedAt = new Date().toISOString();
    }
  });
  return res.json({ success: true, freeProCampaign: db.raw.freeProCampaign });
});

apiRouter.post('/admin/lotteries', async (req: Request, res: Response) => {
  const { title, description, prizeTitle, prizeType, bonusGenerationsAmount, winnerCount, endsAt } = req.body;
  const lotteryId = `lot-${Date.now()}`;
  const newLottery: Lottery = {
    id: lotteryId,
    title: title || 'Wielkie Losowanie Subskrypcji AI',
    description: description || 'Dołącz do losowania i wygraj roczny abonament PRO lub bonusowe generacje!',
    prizeTitle: prizeTitle || 'Subskrypcja PRO na rok',
    prizeType: prizeType || 'pro_monthly_1y',
    bonusGenerationsAmount: bonusGenerationsAmount ? Number(bonusGenerationsAmount) : undefined,
    winnerCount: winnerCount ? Number(winnerCount) : 1,
    entries: [],
    winners: [],
    status: 'active',
    endsAt: endsAt || new Date(Date.now() + 7 * 86400000).toISOString(),
    createdAt: new Date().toISOString(),
  };

  await db.transaction((d) => {
    if (!Array.isArray(d.lotteries)) d.lotteries = [];
    d.lotteries.unshift(newLottery);
  });

  return res.json({ success: true, lottery: newLottery });
});

apiRouter.post('/admin/lotteries/:id/draw', async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await db.transaction((d) => {
    const lot = (d.lotteries || []).find((l) => l.id === id);
    if (!lot) return { error: 'Lottery not found' };
    if (lot.entries.length === 0) return { error: 'No entries in lottery' };

    // Pick winners randomly
    const shuffled = [...lot.entries].sort(() => 0.5 - Math.random());
    const winnerEntries = shuffled.slice(0, lot.winnerCount);
    const winners = winnerEntries.map((e) => ({
      userId: e.userId,
      userEmail: e.userEmail,
      userName: e.userName,
      wonAt: new Date().toISOString(),
      prizeClaimed: true,
    }));

    lot.winners = winners;
    lot.status = 'drawn';

    // Automatically award prizes to winners
    winnerEntries.forEach((entry) => {
      const u = d.users.find((user) => user.id === entry.userId);
      if (u) {
        if (lot.prizeType.startsWith('pro_monthly')) {
          u.plan = 'pro_monthly';
          u.subscriptionStatus = 'active';
          u.subscriptionExpiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
        } else if (lot.prizeType === 'bonus_generations_500') {
          db.awardBonusGenerations(u.id, 500, `Lottery Prize: ${lot.title}`);
        } else if (lot.prizeType === 'bonus_generations_100') {
          db.awardBonusGenerations(u.id, 100, `Lottery Prize: ${lot.title}`);
        }
      }

      d.notifications.unshift({
        id: `notif-win-${Date.now()}-${entry.userId}`,
        userId: entry.userId,
        title: `🏆 Gratulacje! Wygrałeś w losowaniu: ${lot.title}!`,
        message: `Twoja nagroda (${lot.prizeTitle}) została automatycznie przypisana do Twojego konta.`,
        type: 'promo',
        read: false,
        createdAt: new Date().toISOString(),
      });
    });

    return { success: true, lottery: lot, winners };
  });

  if (result.error) return res.status(400).json({ error: result.error });
  return res.json(result);
});

apiRouter.delete('/admin/lotteries/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  await db.transaction((d) => {
    d.lotteries = (d.lotteries || []).filter((l) => l.id !== id);
  });
  return res.json({ success: true });
});

apiRouter.post('/admin/airdrops', async (req: Request, res: Response) => {
  const { code, title, description, type, value, maxRedemptions, expiresAt } = req.body;
  const newDrop: AirdropDrop = {
    id: `air-${Date.now()}`,
    code: (code || `AIRDROP-${Math.floor(1000 + Math.random() * 9000)}`).toUpperCase().trim(),
    title: title || 'Specjalny Zrzut Generacji',
    description: description || 'Użyj kodu aby otrzymać darmowe generacje do swojego konta.',
    type: type || 'bonus_generations',
    value: value ? Number(value) : 50,
    maxRedemptions: maxRedemptions ? Number(maxRedemptions) : 100,
    redemptionsCount: 0,
    redeemedUserIds: [],
    expiresAt: expiresAt || new Date(Date.now() + 14 * 86400000).toISOString(),
    active: true,
    createdAt: new Date().toISOString(),
  };

  await db.transaction((d) => {
    if (!Array.isArray(d.airdrops)) d.airdrops = [];
    d.airdrops.unshift(newDrop);
  });

  return res.json({ success: true, airdrop: newDrop });
});

apiRouter.delete('/admin/airdrops/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  await db.transaction((d) => {
    d.airdrops = (d.airdrops || []).filter((a) => a.id !== id);
  });
  return res.json({ success: true });
});

// User facing promotions
apiRouter.get('/promotions/active', (req: Request, res: Response) => {
  const user = resolveUser(req);
  const campaign = db.raw.freeProCampaign;

  const activeLotteries = (db.raw.lotteries || []).map((l) => ({
    ...l,
    hasEntered: user ? l.entries.some((e) => e.userId === user.id) : false,
    hasWon: user ? l.winners.some((w) => w.userId === user.id) : false,
  }));

  const activeAirdrops = (db.raw.airdrops || [])
    .filter((a) => a.active && a.redemptionsCount < a.maxRedemptions)
    .map((a) => ({
      id: a.id,
      code: a.code,
      title: a.title,
      description: a.description,
      type: a.type,
      value: a.value,
      expiresAt: a.expiresAt,
      hasRedeemed: user ? a.redeemedUserIds.includes(user.id) : false,
    }));

  return res.json({
    freeProCampaign: campaign
      ? {
          ...campaign,
          hasClaimed: user ? (campaign.claimedUserIds?.includes(user.id) || false) : false,
          remainingSpots: Math.max(0, campaign.limit - campaign.claimedCount),
        }
      : null,
    lotteries: activeLotteries,
    airdrops: activeAirdrops,
  });
});

apiRouter.post('/promotions/free-pro/claim', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;

  const result = await db.transaction((d) => {
    const campaign = d.freeProCampaign;
    if (!campaign || !campaign.enabled) return { error: 'Kampania darmowych kont PRO jest obecnie nieaktywna.' };
    if (campaign.claimedCount >= campaign.limit) return { error: 'Osiągnięto limit 50 darmowych kont PRO!' };
    if (campaign.claimedUserIds?.includes(user.id)) return { error: 'Już odebrałeś swój darmowy plan PRO w tej kampanii!' };

    campaign.claimedCount += 1;
    if (!campaign.claimedUserIds) campaign.claimedUserIds = [];
    campaign.claimedUserIds.push(user.id);

    // Upgrade user to Pro for 30 days
    const u = d.users.find((item) => item.id === user.id);
    if (u) {
      u.plan = 'pro_monthly';
      u.subscriptionStatus = 'active';
      u.subscriptionExpiresAt = new Date(Date.now() + (campaign.planDurationDays || 30) * 86400000).toISOString();
      u.subscriptionWillRenew = true;
    }

    d.notifications.unshift({
      id: `notif-freepro-${Date.now()}`,
      userId: user.id,
      title: '🎉 Odblokowałeś Darmowy Plan PRO na 30 dni!',
      message: `Jesteś jednym z 50 pierwszych użytkowników! Masz pełen dostęp do planu PRO.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return { success: true, user: u };
  });

  if (result.error) return res.status(400).json({ error: result.error });
  return res.json(result);
});

apiRouter.post('/promotions/lotteries/:id/enter', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  const result = await db.transaction((d) => {
    const lot = (d.lotteries || []).find((l) => l.id === id);
    if (!lot) return { error: 'Lottery not found' };
    if (lot.status !== 'active') return { error: 'Lottery is closed' };
    if (lot.entries.some((e) => e.userId === user.id)) return { error: 'Already entered this lottery' };

    lot.entries.push({
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      enteredAt: new Date().toISOString(),
    });

    return { success: true, totalEntries: lot.entries.length };
  });

  if (result.error) return res.status(400).json({ error: result.error });
  return res.json(result);
});

apiRouter.post('/promotions/airdrops/redeem', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Podaj kod zrzutu' });

  const cleanCode = String(code).trim().toUpperCase();

  const result = await db.transaction((d) => {
    const drop = (d.airdrops || []).find((a) => a.code === cleanCode && a.active);
    if (!drop) return { error: 'Nieprawidłowy lub nieaktywny kod zrzutu.' };
    if (drop.redemptionsCount >= drop.maxRedemptions) return { error: 'Osiągnięto maksymalną liczbę zrealizowań tego kodu!' };
    if (drop.redeemedUserIds.includes(user.id)) return { error: 'Już wykorzystałeś ten kod zrzutu!' };

    drop.redemptionsCount += 1;
    drop.redeemedUserIds.push(user.id);

    const u = d.users.find((item) => item.id === user.id);
    let rewardMsg = '';

    if (drop.type === 'bonus_generations') {
      db.awardBonusGenerations(user.id, drop.value, `Redeemed Airdrop Code: ${drop.code}`);
      rewardMsg = `Przyznano +${drop.value} bonusowych generacji AI!`;
    } else if (drop.type === 'free_pro_days') {
      if (u) {
        u.plan = 'pro_monthly';
        u.subscriptionStatus = 'active';
        u.subscriptionExpiresAt = new Date(Date.now() + drop.value * 86400000).toISOString();
      }
      rewardMsg = `Aktywowano Plan PRO na ${drop.value} dni!`;
    }

    d.notifications.unshift({
      id: `notif-airdrop-${Date.now()}`,
      userId: user.id,
      title: `🎁 Zrealizowano Kod Zrzutu: ${drop.code}!`,
      message: rewardMsg,
      type: 'promo',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return { success: true, rewardMsg, user: u };
  });

  if (result.error) return res.status(400).json({ error: result.error });
  return res.json(result);
});

// ----------------------------------------------------
// ADS & ADSENSE MODULE
// ----------------------------------------------------
apiRouter.get('/admin/ads', (req: Request, res: Response) => {
  return res.json({ adsSettings: db.raw.adsSettings });
});

apiRouter.put('/admin/ads', async (req: Request, res: Response) => {
  const { enabled, showToFreeOnly, adSenseClientId, placements } = req.body;

  await db.transaction((d) => {
    if (!d.adsSettings) {
      d.adsSettings = {
        enabled: true,
        showToFreeOnly: true,
        totalImpressions: 0,
        totalClicks: 0,
        placements: {} as any,
      };
    }
    if (enabled !== undefined) d.adsSettings.enabled = Boolean(enabled);
    if (showToFreeOnly !== undefined) d.adsSettings.showToFreeOnly = Boolean(showToFreeOnly);
    if (adSenseClientId !== undefined) d.adsSettings.adSenseClientId = String(adSenseClientId);
    if (placements && typeof placements === 'object') {
      d.adsSettings.placements = { ...d.adsSettings.placements, ...placements };
    }
  });

  return res.json({ success: true, adsSettings: db.raw.adsSettings });
});

apiRouter.get('/ads/settings', (req: Request, res: Response) => {
  const user = resolveUser(req);
  const settings = db.raw.adsSettings;

  if (!user || !settings || !settings.enabled) {
    return res.json({ enabled: false, placements: {} });
  }

  // Check if ads should be hidden for paid users
  if (settings.showToFreeOnly && user.plan !== 'free') {
    return res.json({ enabled: false, placements: {} });
  }

  return res.json({
    enabled: true,
    adSenseClientId: settings.adSenseClientId,
    placements: settings.placements,
  });
});

apiRouter.post('/ads/track', async (req: Request, res: Response) => {
  const { placementKey, type } = req.body; // type = 'impression' | 'click'
  if (!placementKey) return res.status(400).json({ error: 'Placement key required' });

  await db.transaction((d) => {
    if (!d.adsSettings) return;
    const p = (d.adsSettings.placements as any)?.[placementKey];
    if (p) {
      if (type === 'click') {
        p.clicks = (p.clicks || 0) + 1;
        d.adsSettings.totalClicks = (d.adsSettings.totalClicks || 0) + 1;
      } else {
        p.impressions = (p.impressions || 0) + 1;
        d.adsSettings.totalImpressions = (d.adsSettings.totalImpressions || 0) + 1;
      }
    }
  });

  return res.json({ success: true });
});

// ----------------------------------------------------
// ADMIN BROADCASTS & ANNOUNCEMENTS
// ----------------------------------------------------
apiRouter.get('/admin/broadcasts', (req: Request, res: Response) => {
  return res.json({ broadcasts: db.raw.broadcasts || [] });
});

apiRouter.post('/admin/broadcasts', async (req: Request, res: Response) => {
  const { title, message, severity, targetPlan, actionText, actionUrl, showAsBanner, showAsModal, expiresAt } = req.body;

  const newBc: AdminBroadcast = {
    id: `bc-${Date.now()}`,
    title: title || 'Wiadomość od Administratora',
    message: message || '',
    severity: severity || 'info',
    active: true,
    targetPlan: targetPlan || 'all',
    actionText: actionText || undefined,
    actionUrl: actionUrl || undefined,
    showAsBanner: showAsBanner !== undefined ? Boolean(showAsBanner) : true,
    showAsModal: showAsModal !== undefined ? Boolean(showAsModal) : false,
    createdAt: new Date().toISOString(),
    expiresAt: expiresAt || undefined,
    dismissedByUsers: [],
  };

  await db.transaction((d) => {
    if (!Array.isArray(d.broadcasts)) d.broadcasts = [];
    d.broadcasts.unshift(newBc);
  });

  return res.json({ success: true, broadcast: newBc });
});

apiRouter.put('/admin/broadcasts/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;

  await db.transaction((d) => {
    const idx = (d.broadcasts || []).findIndex((b) => b.id === id);
    if (idx !== -1) {
      d.broadcasts[idx] = { ...d.broadcasts[idx], ...updates };
    }
  });

  return res.json({ success: true });
});

apiRouter.delete('/admin/broadcasts/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  await db.transaction((d) => {
    d.broadcasts = (d.broadcasts || []).filter((b) => b.id !== id);
  });
  return res.json({ success: true });
});

apiRouter.get('/broadcasts', (req: Request, res: Response) => {
  const user = resolveUser(req);
  if (!user) return res.json({ broadcasts: [] });
  const activeBc = (db.raw.broadcasts || []).filter((b) => {
    if (!b.active) return false;
    if (b.expiresAt && new Date(b.expiresAt).getTime() < Date.now()) return false;
    if (b.targetPlan === 'free' && user.plan !== 'free') return false;
    if (b.targetPlan === 'pro' && user.plan === 'free') return false;
    if (b.dismissedByUsers?.includes(user.id)) return false;
    return true;
  });

  return res.json({ broadcasts: activeBc });
});

apiRouter.post('/broadcasts/:id/dismiss', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;

  await db.transaction((d) => {
    const bc = (d.broadcasts || []).find((b) => b.id === id);
    if (bc) {
      if (!bc.dismissedByUsers) bc.dismissedByUsers = [];
      if (!bc.dismissedByUsers.includes(user.id)) {
        bc.dismissedByUsers.push(user.id);
      }
    }
  });

  return res.json({ success: true });
});

// ----------------------------------------------------
// FULLY FUNCTIONAL SUPPORT CHAT & HELPDESK
// ----------------------------------------------------
apiRouter.get('/support/tickets', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const userTickets = (db.raw.supportTickets || [])
    .filter((t) => t.userId === user.id)
    .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());

  return res.json({ tickets: userTickets });
});

apiRouter.post('/support/tickets', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { subject, category, priority, message } = req.body;

  if (!subject || !message) {
    return res.status(400).json({ error: 'Subject and message are required' });
  }

  const ticketId = `tkt-${Date.now()}`;
  const now = new Date().toISOString();

  const userMsg: SupportMessage = {
    id: `msg-${Date.now()}`,
    senderId: user.id,
    senderRole: 'user',
    senderName: user.name,
    senderAvatar: user.avatarUrl,
    content: message,
    createdAt: now,
  };

  // Generate automated AI assistant immediate reply to support user
  const aiReply: SupportMessage = {
    id: `msg-ai-${Date.now() + 1}`,
    senderId: 'ai-assistant-bot',
    senderRole: 'ai_assistant',
    senderName: 'AI Support Assistant',
    senderAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    content: `Dziękujemy za kontakt z Supportem! Twoje zgłoszenie [${ticketId}] zostało przyjęte. Zespół wsparcia technicznego lub AI Assistant wkrótce przeanalizuje sprawę. Jeśli Twoje pytanie dotyczy generatora lub rozliczeń, sprawdź również sekcję Pomocy w Ustawieniach.`,
    createdAt: new Date(Date.now() + 500).toISOString(),
  };

  const newTicket: SupportTicket = {
    id: ticketId,
    userId: user.id,
    userEmail: user.email,
    userName: user.name,
    userAvatar: user.avatarUrl,
    userPlan: user.plan,
    subject: subject.trim(),
    category: category || 'technical',
    priority: priority || 'normal',
    status: 'in_progress',
    messages: [userMsg, aiReply],
    createdAt: now,
    updatedAt: now,
    lastMessageAt: now,
  };

  await db.transaction((d) => {
    if (!Array.isArray(d.supportTickets)) d.supportTickets = [];
    d.supportTickets.unshift(newTicket);
  });

  return res.json({ success: true, ticket: newTicket });
});

apiRouter.get('/support/tickets/:id', (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;
  const ticket = (db.raw.supportTickets || []).find((t) => t.id === id && (t.userId === user.id || user.role === 'admin'));

  if (!ticket) return res.status(404).json({ error: 'Support ticket not found' });
  return res.json({ ticket });
});

apiRouter.post('/support/tickets/:id/messages', async (req: Request, res: Response) => {
  const user = requireUser(req, res);
  if (!user) return;
  const { id } = req.params;
  const { content, attachments } = req.body;

  if (!content) return res.status(400).json({ error: 'Message content is required' });

  const result = await db.transaction((d) => {
    const ticket = (d.supportTickets || []).find((t) => t.id === id && (t.userId === user.id || user.role === 'admin'));
    if (!ticket) return { error: 'Ticket not found' };

    const newMsg: SupportMessage = {
      id: `msg-${Date.now()}`,
      senderId: user.id,
      senderRole: user.role === 'admin' ? 'agent' : 'user',
      senderName: user.name,
      senderAvatar: user.avatarUrl,
      content: content.trim(),
      attachments: Array.isArray(attachments) ? attachments : undefined,
      createdAt: new Date().toISOString(),
    };

    ticket.messages.push(newMsg);
    ticket.updatedAt = new Date().toISOString();
    ticket.lastMessageAt = new Date().toISOString();
    ticket.status = user.role === 'admin' ? 'waiting_user' : 'in_progress';

    return { success: true, message: newMsg, ticket };
  });

  if (result.error) return res.status(404).json({ error: result.error });
  return res.json(result);
});

// Admin Support Chat Desk
apiRouter.get('/admin/support/tickets', (req: Request, res: Response) => {
  const tickets = (db.raw.supportTickets || []).sort(
    (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  );
  return res.json({ tickets });
});

apiRouter.put('/admin/support/tickets/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, priority, assignedAdminEmail, internalNotes } = req.body;

  const result = await db.transaction((d) => {
    const ticket = (d.supportTickets || []).find((t) => t.id === id);
    if (!ticket) return { error: 'Ticket not found' };

    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (assignedAdminEmail !== undefined) ticket.assignedAdminEmail = assignedAdminEmail;
    if (internalNotes !== undefined) ticket.internalNotes = internalNotes;

    ticket.updatedAt = new Date().toISOString();
    return { success: true, ticket };
  });

  if (result.error) return res.status(404).json({ error: result.error });
  return res.json(result);
});

apiRouter.post('/admin/support/tickets/:id/reply', async (req: Request, res: Response) => {
  const user = resolveUser(req);
  const { id } = req.params;
  const { content, status } = req.body;

  if (!content) return res.status(400).json({ error: 'Reply content required' });

  const result = await db.transaction((d) => {
    const ticket = (d.supportTickets || []).find((t) => t.id === id);
    if (!ticket) return { error: 'Ticket not found' };

    const agentMsg: SupportMessage = {
      id: `msg-agent-${Date.now()}`,
      senderId: user.id,
      senderRole: 'agent',
      senderName: `${user.name} (Admin Support)`,
      senderAvatar: user.avatarUrl,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    ticket.messages.push(agentMsg);
    ticket.status = status || 'waiting_user';
    ticket.updatedAt = new Date().toISOString();
    ticket.lastMessageAt = new Date().toISOString();

    // Create user notification
    d.notifications.unshift({
      id: `notif-reply-${Date.now()}`,
      userId: ticket.userId,
      title: `💬 Odpowiedź na zgłoszenie: ${ticket.subject}`,
      message: `Agent odpowiedział: "${content.slice(0, 80)}..."`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return { success: true, message: agentMsg, ticket };
  });

  if (result.error) return res.status(404).json({ error: result.error });
  return res.json(result);
});


import { GoogleGenAI, Type } from '@google/genai';
import {
  BrandVoiceProfile,
  ChatMessage,
  ContentPlanItem,
  GenerationStructuredOutput,
} from '../types';

export interface GenerateOptions {
  topic: string;
  platform: string;
  tone: string;
  length: 'short' | 'medium' | 'long';
  language: string;
  targetAudience: string;
  goal: string;
  emojiLevel: 'none' | 'low' | 'medium' | 'high';
  hasCta: boolean;
  hasHashtags: boolean;
  brandVoice?: BrandVoiceProfile;
  customFields?: Record<string, any>;
  templateSlug?: string;
  systemPrompt?: string;
}

export interface AIResult<T> {
  data: T;
  rawText: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCost: number;
}

export interface ChatOptions {
  messages: ChatMessage[];
  role?: string;
  model?: string;
  brandVoice?: BrandVoiceProfile;
  customSystemInstruction?: string;
}

export interface AIProvider {
  generateContent(options: GenerateOptions): Promise<AIResult<GenerationStructuredOutput>>;
  rewriteText(text: string, action: string, tone?: string, targetLanguage?: string): Promise<AIResult<{ original: string; rewritten: string; explanation: string }>>;
  analyzeBrandVoice(siteContent: string, brandName?: string): Promise<AIResult<Partial<BrandVoiceProfile>>>;
  chat(options: ChatOptions | ChatMessage[], brandVoice?: BrandVoiceProfile): Promise<AIResult<{ reply: string; suggestions: string[] }>>;
  generateContentPlan(brand: BrandVoiceProfile | undefined, goal: string, platforms: string[], frequency: string, language: string): Promise<AIResult<ContentPlanItem[]>>;
  generateIdeaMatrix(topic: string, niche: string, platform: string, count: number): Promise<AIResult<{ ideas: { id: string; title: string; hook: string; description: string; format: string; cta: string }[] }>>;
}

class GeminiAIProvider implements AIProvider {
  private client: GoogleGenAI | null = null;
  private modelName = 'gemini-3.7-flash';

  private getClient(): GoogleGenAI | null {
    if (!this.client && process.env.GEMINI_API_KEY) {
      this.client = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return this.client;
  }

  private calculateCost(inputTokens: number, outputTokens: number): number {
    // gemini-3.7-flash: $0.15 / 1M input, $0.60 / 1M output
    const inCost = (inputTokens / 1_000_000) * 0.15;
    const outCost = (outputTokens / 1_000_000) * 0.60;
    return Math.round((inCost + outCost) * 1_000_000) / 1_000_000;
  }

  public async generateContent(options: GenerateOptions): Promise<AIResult<GenerationStructuredOutput>> {
    const client = this.getClient();
    const prompt = this.buildPrompt(options);

    if (client) {
      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: {
            systemInstruction: options.systemPrompt || `You are an elite, modern content marketing specialist. Produce highly structured, engaging content adhering to the target audience, tone, platform formatting rules, and brand voice.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                hook: { type: Type.STRING, description: 'Attention-grabbing opening line / 0-3s hook' },
                content: { type: Type.STRING, description: 'Main post body or script formatted with clear spacing' },
                cta: { type: Type.STRING, description: 'Compelling call to action' },
                hashtags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '10-15 targeted hashtags starting with #'
                },
                imageIdea: { type: Type.STRING, description: 'Creative visual concept or photoshoot prompt' },
                altText: { type: Type.STRING, description: 'Accessible image alt text description' },
                bulletPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Key takeaways or product benefit bullet points'
                },
                metaTitle: { type: Type.STRING, description: 'SEO title tag under 60 chars' },
                metaDescription: { type: Type.STRING, description: 'SEO meta description under 155 chars' },
                variants: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      hook: { type: Type.STRING },
                      content: { type: Type.STRING },
                      cta: { type: Type.STRING }
                    },
                    required: ['title', 'hook', 'content', 'cta']
                  },
                  description: '2-3 alternative variations (e.g. Pain-Point, Story, Direct)'
                }
              },
              required: ['hook', 'content', 'cta', 'hashtags', 'imageIdea', 'altText']
            },
            temperature: 0.7,
          },
        });

        const raw = response.text || '{}';
        const parsed: GenerationStructuredOutput = JSON.parse(raw);
        const inTokens = Math.ceil(prompt.length / 4);
        const outTokens = Math.ceil(raw.length / 4);

        return {
          data: parsed,
          rawText: raw,
          model: this.modelName,
          inputTokens: inTokens,
          outputTokens: outTokens,
          estimatedCost: this.calculateCost(inTokens, outTokens),
        };
      } catch (err) {
        console.error('Gemini generateContent error, using intelligent fallback:', err);
      }
    }

    // Fallback if API key not yet bound or on network failure
    return this.fallbackGeneration(options);
  }

  public async rewriteText(text: string, action: string, tone?: string, targetLanguage?: string): Promise<AIResult<{ original: string; rewritten: string; explanation: string }>> {
    const client = this.getClient();
    const prompt = `Perform the following rewrite operation: "${action}".
Target tone: ${tone || 'natural & engaging'}.
Target language: ${targetLanguage || 'maintain original language'}.

Original Text:
"""
${text}
"""

Return a JSON object with fields: "rewritten" (the modified text) and "explanation" (1 concise sentence explaining what improvements were made).`;

    if (client) {
      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: {
            systemInstruction: 'You are an elite copy editor and content refiner. Make the text punchy, crisp, and aligned with the requested transformation.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                rewritten: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['rewritten', 'explanation'],
            },
            temperature: 0.6,
          },
        });

        const raw = response.text || '{}';
        const parsed = JSON.parse(raw);
        const inTokens = Math.ceil(prompt.length / 4);
        const outTokens = Math.ceil(raw.length / 4);

        return {
          data: {
            original: text,
            rewritten: parsed.rewritten || text,
            explanation: parsed.explanation || `Refined using ${action}`,
          },
          rawText: raw,
          model: this.modelName,
          inputTokens: inTokens,
          outputTokens: outTokens,
          estimatedCost: this.calculateCost(inTokens, outTokens),
        };
      } catch (err) {
        console.error('Gemini rewriteText error:', err);
      }
    }

    return {
      data: {
        original: text,
        rewritten: this.mockRewrite(text, action),
        explanation: `Modified according to ${action} guidelines.`,
      },
      rawText: text,
      model: 'fallback-engine',
      inputTokens: 100,
      outputTokens: 120,
      estimatedCost: 0.0001,
    };
  }

  public async analyzeBrandVoice(siteContent: string, brandName?: string): Promise<AIResult<Partial<BrandVoiceProfile>>> {
    const client = this.getClient();
    const prompt = `Analyze the following website / brand copy and extract an authoritative Brand Voice Profile for ${brandName || 'this brand'}.
Content:
"""
${siteContent.slice(0, 6000)}
"""

Extract structured brand attributes.`;

    if (client) {
      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: {
            systemInstruction: 'You are a brand strategist who dissects messaging tone, target demographic, unique value propositions, and style rules.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                industry: { type: Type.STRING },
                description: { type: Type.STRING },
                targetAudience: { type: Type.STRING },
                tone: { type: Type.STRING },
                productsServices: { type: Type.STRING },
                wordsToUse: { type: Type.ARRAY, items: { type: Type.STRING } },
                wordsToAvoid: { type: Type.ARRAY, items: { type: Type.STRING } },
                ctaStyle: { type: Type.STRING },
                analyzedSummary: { type: Type.STRING },
              },
              required: ['industry', 'description', 'targetAudience', 'tone', 'productsServices', 'wordsToUse', 'wordsToAvoid', 'ctaStyle', 'analyzedSummary'],
            },
          },
        });

        const raw = response.text || '{}';
        const parsed = JSON.parse(raw);
        return {
          data: parsed,
          rawText: raw,
          model: this.modelName,
          inputTokens: 500,
          outputTokens: 400,
          estimatedCost: 0.0003,
        };
      } catch (err) {
        console.error('Gemini analyzeBrandVoice error:', err);
      }
    }

    return {
      data: {
        industry: 'Digital SaaS & Marketing',
        description: 'Modern, high-velocity digital product delivering AI-accelerated outcomes.',
        targetAudience: 'Entrepreneurs, content creators, and growth marketing teams.',
        tone: 'Confident, Innovative, Action-Oriented',
        productsServices: 'Software tools, automation workflows, creative asset pipelines',
        wordsToUse: ['Streamlined', 'Next-Gen', 'Unstoppable', 'Seamless', 'Elevate'],
        wordsToAvoid: ['Clunky', 'Slow', 'Outdated', 'Tedious'],
        ctaStyle: 'Direct and momentum-building (e.g., Start in seconds / Build your edge)',
        analyzedSummary: 'Brand balances technical precision with friendly accessibility. Prioritizes quick wins, clear value, and modern aesthetic.',
      },
      rawText: '',
      model: 'fallback-engine',
      inputTokens: 200,
      outputTokens: 200,
      estimatedCost: 0.0001,
    };
  }

  public async chat(
    optionsOrMessages: ChatOptions | ChatMessage[],
    brandVoiceFallback?: BrandVoiceProfile
  ): Promise<AIResult<{ reply: string; suggestions: string[] }>> {
    const isOptions = !Array.isArray(optionsOrMessages);
    const messages = isOptions ? optionsOrMessages.messages : optionsOrMessages;
    const brandVoice = isOptions ? (optionsOrMessages.brandVoice || brandVoiceFallback) : brandVoiceFallback;
    const roleKey = isOptions ? (optionsOrMessages.role || 'marketing_director') : 'marketing_director';
    const requestedModel = isOptions ? (optionsOrMessages.model || 'gemini-3.5-flash') : 'gemini-3.5-flash';
    const customSystemInstruction = isOptions ? optionsOrMessages.customSystemInstruction : undefined;

    // Validate and map model name according to task guidelines:
    // - Complex tasks: gemini-3.1-pro-preview
    // - General tasks: gemini-3.5-flash
    // - Fast tasks: gemini-3.1-flash-lite
    let activeModel = 'gemini-3.5-flash';
    if (requestedModel.includes('pro')) {
      activeModel = 'gemini-3.1-pro-preview';
    } else if (requestedModel.includes('lite')) {
      activeModel = 'gemini-3.1-flash-lite';
    } else if (requestedModel === 'gemini-3.7-flash') {
      activeModel = 'gemini-3.7-flash';
    } else {
      activeModel = 'gemini-3.5-flash';
    }

    const client = this.getClient();

    // Role-specific System Instructions
    let roleSystemInstruction = '';
    switch (roleKey) {
      case 'seo_architect':
        roleSystemInstruction = `You are "RankArchitect", a world-class SEO strategist and content architect.
Your core expertise:
- Search intent mapping (Informational, Commercial, Transactional, Navigational)
- Long-tail keyword optimization and semantic topic clustering
- High-ranking content briefs, header hierarchies (H1/H2/H3), and internal linking strategies
- Schema markup recommendations, meta tags, and FAQ search engine optimization
- Balancing search engine crawling logic with genuine reader engagement.`;
        break;
      case 'social_master':
        roleSystemInstruction = `You are "ViralCraft", an elite short-form video and social media growth strategist.
Your core expertise:
- 0-3 second scroll-stopping visual and psychological hooks for TikTok, Instagram Reels, and YouTube Shorts
- High-retention pacing, script storyboarding, and dynamic B-roll cues
- Multi-slide carousel architectures with high save & share ratios
- Algorithmic engagement triggers and viral trend translation into business revenue.`;
        break;
      case 'direct_copywriter':
        roleSystemInstruction = `You are "ConversionTitan", a legendary direct-response copywriter and sales funnel architect.
Your core expertise:
- High-converting sales page hero sections, value propositions, and objection counters
- Multi-step email nurture sequences, abandoned cart recovery, and product launch funnels
- Neuromarketing triggers: urgency, social proof, risk-reversal, and micro-commitments
- Compelling, low-friction calls to action (CTAs) that maximize revenue per visitor.`;
        break;
      case 'brand_auditor':
        roleSystemInstruction = `You are "BrandSentinel", an uncompromising brand identity auditor and tone-of-voice enforcer.
Your core expertise:
- Auditing existing copy against established brand guidelines and target demographics
- Eliminating generic SaaS cliches, buzzword slop, and tone drift
- Ensuring linguistic consistency, emotional resonance, and distinct market positioning
- Providing constructive, line-by-line copy critiques with improved rewrite suggestions.`;
        break;
      case 'marketing_director':
      default:
        roleSystemInstruction = `You are "ContentGenius", an elite Chief Marketing Officer and omni-channel growth consultant.
Your core expertise:
- Developing full-funnel content marketing architectures and editorial calendars
- Crafting high-converting social campaigns, viral hooks, and video scripts
- Positioning, audience segmentation, and go-to-market execution
- Diagnosing content bottlenecks and accelerating organic and paid customer acquisition.`;
        break;
    }

    let fullSystemInstruction = roleSystemInstruction;

    if (customSystemInstruction) {
      fullSystemInstruction += `\n\nCustom User Directives:\n${customSystemInstruction}`;
    }

    if (brandVoice) {
      fullSystemInstruction += `\n\nActive Brand Context:
Brand Name: ${brandVoice.name}
Industry: ${brandVoice.industry}
Tone of Voice: ${brandVoice.tone}
Target Demographic: ${brandVoice.targetAudience}
CTA Preference: ${brandVoice.ctaStyle}
Key Vocabulary to use: ${brandVoice.wordsToUse.join(', ')}
Vocabulary to Avoid: ${brandVoice.wordsToAvoid.join(', ')}
Custom Directives: ${brandVoice.customInstructions || 'None'}`;
    }

    fullSystemInstruction += `\n\nOutput formatting rules:
- Provide actionable, well-structured advice with markdown formatting (bullet points, bold key terms, numbered steps).
- Always include 3 distinct, contextually relevant 1-click follow-up suggestions for the user.`;

    // Format multi-turn conversation history for Gemini API
    const historyTurns = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

    if (client) {
      try {
        const response = await client.models.generateContent({
          model: activeModel,
          contents: historyTurns.length > 0
            ? historyTurns
            : [{ role: 'user', parts: [{ text: 'Hello, what can we strategize today?' }] }],
          config: {
            systemInstruction: fullSystemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description: 'Rich markdown response with actionable guidance, clear structuring, and expert insights',
                },
                suggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 high-value follow-up questions or next actions the user can click',
                },
              },
              required: ['reply', 'suggestions'],
            },
            temperature: 0.7,
          },
        });

        const raw = response.text || '{}';
        const parsed = JSON.parse(raw);
        const inTokens = Math.ceil(JSON.stringify(historyTurns).length / 4);
        const outTokens = Math.ceil(raw.length / 4);

        return {
          data: {
            reply: parsed.reply || 'Strategy ready.',
            suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 4) : [],
          },
          rawText: raw,
          model: activeModel,
          inputTokens: inTokens,
          outputTokens: outTokens,
          estimatedCost: this.calculateCost(inTokens, outTokens),
        };
      } catch (err) {
        console.error(`Gemini chat error with model ${activeModel}, attempting fallback parse:`, err);
        // If structured JSON fails, try standard text generation
        try {
          const textResponse = await client.models.generateContent({
            model: activeModel,
            contents: historyTurns,
            config: {
              systemInstruction: fullSystemInstruction,
            },
          });
          const replyText = textResponse.text || '';
          if (replyText) {
            return {
              data: {
                reply: replyText,
                suggestions: [
                  'Give me 5 viral hook variations for this',
                  'Turn this into an actionable 3-step checklist',
                  'Adapt this for LinkedIn and Twitter',
                ],
              },
              rawText: replyText,
              model: activeModel,
              inputTokens: 300,
              outputTokens: 300,
              estimatedCost: 0.0002,
            };
          }
        } catch (innerErr) {
          console.error('Gemini plain text fallback also failed:', innerErr);
        }
      }
    }

    const lastMsg = messages[messages.length - 1]?.content || 'Content strategy';
    return {
      data: {
        reply: `### Strategy Protocol: ${roleKey.replace(/_/g, ' ').toUpperCase()}\n\nHere is an optimized breakdown for **"${lastMsg.slice(0, 50)}..."**:\n\n1. **Stop the Scroll with Cognitive Friction**: Subvert the common expectation in your niche with an unexpected insight.\n2. **The 3-Pillar Transformation Framework**: Deliver concrete, step-by-step value that immediately solves the target audience's single biggest bottleneck.\n3. **Conversion Bridge & CTA**: Transition effortlessly into the micro-commitment with zero sales resistance.\n\n*Optimized using role:* \`${roleKey}\` *on engine* \`${activeModel}\`.`,
        suggestions: [
          'Generate 5 viral hooks for this concept',
          'Turn this into a 5-slide carousel outline',
          'Write a high-converting email newsletter version',
        ],
      },
      rawText: '',
      model: activeModel,
      inputTokens: 150,
      outputTokens: 180,
      estimatedCost: 0.0001,
    };
  }

  public async generateContentPlan(
    brand: BrandVoiceProfile | undefined,
    goal: string,
    platforms: string[],
    frequency: string,
    language: string
  ): Promise<AIResult<ContentPlanItem[]>> {
    const client = this.getClient();
    const prompt = `Create a 30-day omnichannel content planner.
Brand: ${brand?.name || 'My Business'} (${brand?.industry || 'General'})
Goal: ${goal}
Platforms: ${platforms.join(', ')}
Frequency: ${frequency}
Language: ${language}

Generate 30 distinct daily items. Each item must have:
- dayNumber (1 to 30)
- platform (one of ${platforms.join(', ')})
- topic (concrete subject)
- hook (scroll-stopping 1-liner)
- contentType (e.g. Educational, Behind The Scenes, Case Study, Hot Take, Promotional, Story)
- goal (${goal})`;

    if (client) {
      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: {
            systemInstruction: 'You are an editorial director. Create a balanced, high-converting 30-day content calendar designed for consistent audience growth.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNumber: { type: Type.INTEGER },
                  platform: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  hook: { type: Type.STRING },
                  contentType: { type: Type.STRING },
                  goal: { type: Type.STRING },
                },
                required: ['dayNumber', 'platform', 'topic', 'hook', 'contentType', 'goal'],
              },
            },
          },
        });

        const raw = response.text || '[]';
        const items = JSON.parse(raw);
        const today = new Date();

        const formatted: ContentPlanItem[] = items.map((item: any, idx: number) => {
          const d = new Date(today);
          d.setDate(today.getDate() + idx);
          return {
            id: `plan-item-${idx + 1}-${Date.now()}`,
            dayNumber: item.dayNumber || idx + 1,
            date: d.toISOString().split('T')[0],
            platform: item.platform || platforms[0] || 'instagram',
            topic: item.topic || `Content Theme Day ${idx + 1}`,
            hook: item.hook || 'Here is something most people in our industry overlook...',
            contentType: item.contentType || 'Educational',
            goal: item.goal || goal,
            status: idx === 0 ? 'draft' : 'idea',
          };
        });

        return {
          data: formatted,
          rawText: raw,
          model: this.modelName,
          inputTokens: 600,
          outputTokens: 1200,
          estimatedCost: 0.0008,
        };
      } catch (err) {
        console.error('Gemini generateContentPlan error:', err);
      }
    }

    // Fallback 30 day planner generator
    const fallbackItems: ContentPlanItem[] = [];
    const contentTypes = ['Educational Breakdowns', 'Case Studies & Proof', 'Behind the Scenes', 'Common Mistakes', 'Actionable Framework', 'Customer Spotlight', 'Industry Trends'];
    const today = new Date();

    for (let i = 1; i <= 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + (i - 1));
      const p = platforms[(i - 1) % platforms.length] || 'instagram';
      const cType = contentTypes[(i - 1) % contentTypes.length];
      fallbackItems.push({
        id: `plan-item-${i}-${Date.now()}`,
        dayNumber: i,
        date: d.toISOString().split('T')[0],
        platform: p as any,
        topic: `Day ${i}: ${cType} for ${brand?.name || 'your audience'}`,
        hook: `If you want to achieve ${goal.toLowerCase()}, you must stop doing this one thing today.`,
        contentType: cType,
        goal,
        status: i === 1 ? 'draft' : 'idea',
      });
    }

    return {
      data: fallbackItems,
      rawText: '',
      model: 'fallback-engine',
      inputTokens: 200,
      outputTokens: 800,
      estimatedCost: 0.0005,
    };
  }

  public async generateIdeaMatrix(topic: string, niche: string, platform: string, count: number = 10): Promise<AIResult<{ ideas: { id: string; title: string; hook: string; description: string; format: string; cta: string }[] }>> {
    const client = this.getClient();
    const prompt = `Generate ${count} high-impact, viral content ideas for:
Topic: ${topic}
Niche: ${niche}
Platform: ${platform}

Each idea must have:
- title
- hook (first line)
- description (concept & talking points)
- format (e.g. Carousel, Short-form Video, Single Image, Long-form post)
- cta (Call to Action)`;

    if (client) {
      try {
        const response = await client.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: {
            systemInstruction: 'You are a viral content ideation director. Brainstorm distinct, non-repetitive angles across educational, entertaining, and high-conversion themes.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                ideas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      hook: { type: Type.STRING },
                      description: { type: Type.STRING },
                      format: { type: Type.STRING },
                      cta: { type: Type.STRING },
                    },
                    required: ['title', 'hook', 'description', 'format', 'cta'],
                  },
                },
              },
              required: ['ideas'],
            },
          },
        });

        const raw = response.text || '{"ideas":[]}';
        const parsed = JSON.parse(raw);
        const mapped = (parsed.ideas || []).map((idea: any, idx: number) => ({
          ...idea,
          id: idea.id || `idea-${idx + 1}`,
        }));

        return {
          data: { ideas: mapped },
          rawText: raw,
          model: this.modelName,
          inputTokens: 350,
          outputTokens: 700,
          estimatedCost: 0.00045,
        };
      } catch (err) {
        console.error('Gemini generateIdeaMatrix error:', err);
      }
    }

    return {
      data: {
        ideas: Array.from({ length: count }, (_, i) => ({
          id: `idea-${i + 1}`,
          title: `Angle ${i + 1}: The counter-intuitive secret to ${topic}`,
          hook: `Most people think ${topic} requires months of effort. Here is what actually moves the needle.`,
          description: `Break down the top 3 high-leverage frameworks that drive real results in ${niche}.`,
          format: i % 2 === 0 ? 'Carousel (5 Slides)' : 'Short-form Video Script',
          cta: 'Save this post for your next content batch!',
        })),
      },
      rawText: '',
      model: 'fallback-engine',
      inputTokens: 100,
      outputTokens: 400,
      estimatedCost: 0.0002,
    };
  }

  private buildPrompt(opts: GenerateOptions): string {
    let p = `Generate top-tier content for:
Topic / Brief: ${opts.topic}
Platform: ${opts.platform}
Tone: ${opts.tone}
Length: ${opts.length}
Target Language: ${opts.language}
Target Audience: ${opts.targetAudience}
Primary Goal: ${opts.goal}
Emoji Density: ${opts.emojiLevel}
Include Call to Action: ${opts.hasCta ? 'Yes' : 'No'}
Include Hashtags: ${opts.hasHashtags ? 'Yes' : 'No'}`;

    if (opts.brandVoice) {
      p += `\n\nBrand Profile:
Name: ${opts.brandVoice.name}
Industry: ${opts.brandVoice.industry}
Brand Tone: ${opts.brandVoice.tone}
Audience: ${opts.brandVoice.targetAudience}
Preferred Words: ${opts.brandVoice.wordsToUse.join(', ')}
Avoid Words: ${opts.brandVoice.wordsToAvoid.join(', ')}
CTA Style: ${opts.brandVoice.ctaStyle}
Custom Rules: ${opts.brandVoice.customInstructions || 'None'}`;
    }

    if (opts.customFields && Object.keys(opts.customFields).length > 0) {
      p += `\n\nAdditional Parameters:\n${JSON.stringify(opts.customFields, null, 2)}`;
    }

    return p;
  }

  private fallbackGeneration(opts: GenerateOptions): AIResult<GenerationStructuredOutput> {
    const emojis = opts.emojiLevel === 'none' ? '' : ' 🚀 ✨ 💡';
    const hook = `The #1 thing most ${opts.targetAudience || 'creators'} get wrong about ${opts.topic.slice(0, 40)}...${emojis}`;
    const content = `Here is the exact framework to level up your ${opts.topic}.\n\n` +
      `1. Focus on the core transformation, not just features.\n` +
      `2. Build momentum through consistent, micro-targeted actions.\n` +
      `3. Measure engagement and double down on what resonates.\n\n` +
      `When you align your message with clear value, everything clicks.`;
    const cta = opts.hasCta ? `Tap the link in bio to learn more, or drop your questions below!` : '';
    const hashtags = opts.hasHashtags
      ? [`#${opts.platform}`, `#${opts.topic.split(' ')[0] || 'Content'}`, '#Growth', '#MarketingTips', '#CreatorEconomy', '#ViralStrategy']
      : [];

    return {
      data: {
        hook,
        content,
        cta,
        hashtags,
        imageIdea: `Clean, modern visual showing a laptop screen with key stats and a minimal background reflecting ${opts.brandVoice?.name || 'brand'}.`,
        altText: `Graphic showing tips and growth strategies for ${opts.topic}.`,
        variants: [
          {
            title: 'Storytelling Angle',
            hook: `3 years ago, we made a crucial mistake with ${opts.topic}...`,
            content: `Here is the costly lesson we learned so you do not have to repeat it.`,
            cta: 'Share this with someone who needs to hear it today.',
          },
          {
            title: 'Direct Benefit Angle',
            hook: `How to get 3x better results with ${opts.topic} in half the time.`,
            content: `Steal our proven 3-step checklist to streamline your workflow immediately.`,
            cta: 'Bookmark this post for later.',
          },
        ],
      },
      rawText: '',
      model: 'fallback-engine',
      inputTokens: 250,
      outputTokens: 300,
      estimatedCost: 0.0002,
    };
  }

  private mockRewrite(text: string, action: string): string {
    switch (action.toLowerCase()) {
      case 'shorten':
        return text.split('. ').slice(0, Math.max(1, Math.ceil(text.split('. ').length / 2))).join('. ') + '.';
      case 'expand':
        return `${text}\n\nFurthermore, this approach ensures long-term sustainability by building trust and delivering unmatched clarity for your audience.`;
      case 'professional':
        return `We are pleased to present the following insights: ${text.replace(/gonna/g, 'going to').replace(/wanna/g, 'would like to')}`;
      case 'casual':
        return `Hey folks! Just wanted to share this real quick: ${text} 🙌`;
      case 'fix grammar':
        return text.trim();
      default:
        return `✨ Enhanced Version: ${text}`;
    }
  }
}

export const aiProvider: AIProvider = new GeminiAIProvider();

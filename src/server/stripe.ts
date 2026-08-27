import Stripe from 'stripe';
import { db } from './db';
import { getPlanEntitlements, PLAN_CONFIGS } from './plans';
import { PlanType } from '../types';

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (!stripeClient && process.env.STRIPE_SECRET_KEY) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith('sk_'));
}

export async function createCheckoutSession(params: {
  userId: string;
  userEmail: string;
  plan: PlanType;
  baseUrl: string;
}): Promise<{ url: string | null; isSandbox: boolean }> {
  const stripe = getStripe();

  if (!stripe || !isStripeConfigured()) {
    return { url: null, isSandbox: true };
  }

  // Determine price ID from env or fallback
  let priceId = '';
  if (params.plan === 'pro_yearly') {
    priceId = process.env.STRIPE_PRICE_ID_YEARLY || process.env.STRIPE_PRICE_ID_PRO || '';
  } else if (params.plan === 'pro_monthly') {
    priceId = process.env.STRIPE_PRICE_ID_MONTHLY || process.env.STRIPE_PRICE_ID_PRO || '';
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = priceId
    ? [{ price: priceId, quantity: 1 }]
    : [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `AI Content Studio - ${PLAN_CONFIGS[params.plan]?.name || 'PRO Plan'}`,
              description: 'Nielimitowane generacje treści, grafiki AI, Brand Voice i planer kampanii.',
            },
            unit_amount: params.plan === 'pro_yearly' ? 19000 : 1900, // $190 / year or $19 / month
            recurring: {
              interval: params.plan === 'pro_yearly' ? 'year' : 'month',
            },
          },
          quantity: 1,
        },
      ];

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'subscription',
    customer_email: params.userEmail,
    client_reference_id: params.userId,
    metadata: {
      userId: params.userId,
      plan: params.plan,
    },
    line_items: lineItems,
    success_url: `${params.baseUrl}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${params.baseUrl}?payment=cancelled`,
  });

  return { url: session.url, isSandbox: false };
}

export async function handleStripeWebhook(event: Stripe.Event): Promise<boolean> {
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.client_reference_id || session.metadata?.userId;
    const plan = (session.metadata?.plan as PlanType) || 'pro_monthly';

    if (userId) {
      const now = new Date();
      const expires = new Date(now);
      expires.setDate(now.getDate() + (plan === 'pro_yearly' ? 365 : 30));

      await db.updateUser(userId, {
        plan,
        subscriptionStatus: 'active',
        subscriptionExpiresAt: expires.toISOString(),
        subscriptionProvider: 'stripe',
        subscriptionWillRenew: true,
      });

      await db.transaction((d) => {
        if (!Array.isArray(d.notifications)) d.notifications = [];
        d.notifications.unshift({
          id: `notif-stripe-${Date.now()}`,
          userId,
          title: `💳 Płatność Stripe powiodła się! Plan ${PLAN_CONFIGS[plan].name} aktywowany.`,
          message: `Dziękujemy za zakup subskrypcji. Wszystkie funkcje PRO zostały odblokowane!`,
          type: 'success',
          read: false,
          createdAt: new Date().toISOString(),
        });
      });
      return true;
    }
  }
  return false;
}

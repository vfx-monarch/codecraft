# 10 — Payments (Stripe)

## Plans

| Plan | Type | Price | Access |
|------|------|-------|--------|
| Free | No Stripe needed | $0 | Limited courses, basic labs |
| Pro | Recurring subscription | Set in Stripe dashboard | Full access all courses + labs |
| Lifetime | One-time payment | Set in Stripe dashboard | Permanent full access |

---

## Stripe Products to Create
1. Product: "CyberVault Pro" — recurring, monthly
   - Save price ID to env: STRIPE_PRO_PRICE_ID
2. Product: "CyberVault Lifetime" — one-time
   - Save price ID to env: STRIPE_LIFETIME_PRICE_ID

---

## Webhook Endpoint
File: /app/api/webhooks/stripe/route.ts

### Events to Handle
```typescript
switch (event.type) {
  case "checkout.session.completed":
    // New subscription or lifetime purchase
    // Update users.subscription_status = "pro" or "lifetime"
    // Update users.stripe_customer_id
    break;

  case "customer.subscription.deleted":
    // Subscription cancelled
    // Update users.subscription_status = "free"
    break;

  case "customer.subscription.updated":
    // Plan changed
    // Re-check subscription status
    break;

  case "invoice.payment_failed":
    // Payment failed
    // Send email via Resend: payment_failed template
    // Do NOT immediately downgrade — give 3-day grace period
    break;
}
```

### Webhook Verification
```typescript
import Stripe from "stripe";
import { headers } from "next/headers";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }
  // handle event...
}
```

---

## Checkout Flow
1. User clicks upgrade on /pricing page
2. POST to /api/create-checkout-session
3. Create Stripe Checkout Session with:
   - price: STRIPE_PRO_PRICE_ID or STRIPE_LIFETIME_PRICE_ID
   - success_url: /dashboard?upgraded=true
   - cancel_url: /pricing
   - metadata: { userId: clerkUserId }
4. Redirect to Stripe-hosted checkout page
5. On success: Stripe fires webhook, updates Supabase

---

## Access Control
In any protected route or component:
```typescript
const { data: user } = await supabase
  .from("users")
  .select("subscription_status")
  .eq("id", clerkUserId)
  .single();

const hasAccess = ["pro", "lifetime"].includes(user.subscription_status);
```

Never trust client-side subscription status. Always check Supabase server-side.

---

## Customer Portal
Let users manage their subscription (cancel, update payment method):
```typescript
// /api/create-portal-session/route.ts
const session = await stripe.billingPortal.sessions.create({
  customer: user.stripe_customer_id,
  return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings`,
});
return NextResponse.redirect(session.url);
```

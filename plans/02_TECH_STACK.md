# 02 — Tech Stack

## Overview Table

| Layer | Service | Purpose |
|-------|---------|---------|
| Frontend | Next.js 14 (App Router) | All UI, SSR, API routes |
| Backend | Supabase | Database, storage, realtime, edge functions |
| Auth | Clerk | Authentication, roles, user management |
| Payments | Stripe | Subscriptions, one-time purchases, webhooks |
| AI (coded agents) | Anthropic API | Platform Automation + Career Advisor agents |
| AI (chat UI) | Syntheric (syntheric.ai) | Lab Assistant + Path Advisor chat bubble |
| Automation | n8n | All workflow-based agents (see file 08) |
| Vector DB | Pinecone | Semantic search, course recommendations |
| Email | Resend | All transactional and marketing emails |
| Analytics | PostHog | User behavior, funnels, feature flags |
| Error Tracking | Sentry | Frontend + API route error monitoring |
| Deployment | Vercel | Hosting, preview deployments, edge functions |
| Version Control | GitHub | Source control, PR reviews, CI/CD trigger |
| DNS + CDN | Cloudflare | Domain management, DDoS protection, CDN |
| Monitoring | Uptime Robot | Uptime alerts for production URLs |

---

## Environment Variables

All variables must be set in Vercel environment settings AND in local .env.local.
Never commit .env files to GitHub.

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRO_PRICE_ID=
STRIPE_LIFETIME_PRICE_ID=

# Anthropic
ANTHROPIC_API_KEY=

# Syntheric
NEXT_PUBLIC_SYNTHERIC_AGENT_ID_LAB=
NEXT_PUBLIC_SYNTHERIC_AGENT_ID_ADVISOR=

# Pinecone
PINECONE_API_KEY=
PINECONE_INDEX_NAME=cybervault-courses
PINECONE_ENVIRONMENT=

# Resend
RESEND_API_KEY=
RESEND_FROM_EMAIL=hello@cybervault.io

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# Sentry
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_AUTH_TOKEN=
SENTRY_ORG=
SENTRY_PROJECT=

# n8n
N8N_WEBHOOK_SECRET=
N8N_BASE_URL=

# App
NEXT_PUBLIC_APP_URL=https://cybervault.io
```

---

## Service Notes

### Supabase
- Use Row Level Security (RLS) on ALL tables.
- Enable Supabase Realtime only on tables that need live updates
  (lab_sessions, forum_posts).
- Use Supabase Storage for course video thumbnails and certificate PDFs.
- Edge Functions for heavy server-side logic that cannot live in Next.js
  API routes (e.g. lab environment provisioning).

### Clerk
- Three roles: learner (default), instructor, admin.
- Store role in Clerk publicMetadata: { role: "learner" | "instructor" | "admin" }
- Sync Clerk userId to Supabase users table on first sign-in via webhook.

### Stripe
- Three products: Free (no Stripe), Pro (monthly subscription), Lifetime (one-time).
- Webhook endpoint: /api/webhooks/stripe
- On successful payment: update users.subscription_status in Supabase.

### Vercel
- Production branch: main
- Preview branch: develop
- Enable Vercel Analytics (lightweight, pairs with PostHog).
- Set all environment variables per environment (preview vs production).

### Cloudflare
- Point nameservers to Cloudflare after domain purchase.
- Enable proxying (orange cloud) for all A/CNAME records.
- SSL/TLS mode: Full (strict).
- Enable "Always Use HTTPS".

### GitHub
- Branch strategy: main (production), develop (staging), feature/* (features)
- Require PR reviews before merging to main.
- GitHub Actions: run lint + type check on every PR.

### Uptime Robot
- Monitor: https://cybervault.io (homepage)
- Monitor: https://cybervault.io/api/health (create this health check endpoint)
- Alert via email on downtime > 2 minutes.

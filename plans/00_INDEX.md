# CyberVault — Master Build Reference
> This document set is written for AI-assisted development using Kilo Code.
> Read every file before generating any code. Each file is a self-contained
> section but they are interdependent. Always respect the tech stack, naming
> conventions, and agent boundaries defined here.

---

## File Index

| File | Contents |
|------|----------|
| `01_PROJECT_OVERVIEW.md` | Platform purpose, users, mission |
| `02_TECH_STACK.md` | All services, roles, env vars |
| `03_DATABASE_SCHEMA.md` | Supabase tables and relationships |
| `04_FRONTEND_STRUCTURE.md` | Next.js pages, components, routing |
| `05_AI_AGENTS_OVERVIEW.md` | All agents, ownership, build phases |
| `06_AGENT_CODED_PLATFORM_AUTOMATION.md` | Platform Automation Agent — full spec |
| `07_AGENT_CODED_CAREER_ADVISOR.md` | Career Advisor Agent — full spec |
| `08_AGENT_N8N_WORKFLOWS.md` | All n8n agent workflows and triggers |
| `09_AGENT_SYNTHERIC.md` | Syntheric chat agents — embed config |
| `10_PAYMENTS_STRIPE.md` | Stripe plans, webhooks, entitlements |
| `11_AUTH_CLERK.md` | Clerk setup, roles, metadata |
| `12_EMAIL_RESEND.md` | Resend templates and triggers |
| `13_ANALYTICS_POSTHOG.md` | PostHog events and funnels |
| `14_VECTOR_PINECONE.md` | Pinecone setup and usage |
| `15_DEVOPS.md` | Vercel, GitHub, Sentry, Uptime Robot, Cloudflare |

---

## Golden Rules for Kilo Code

1. Backend = Supabase only. No custom Express/Node server unless explicitly stated.
2. Frontend = Next.js 14 App Router. Use server components by default, client components only when interactivity requires it.
3. Auth = Clerk. Never build custom auth. All user identity flows through Clerk.
4. Payments = Stripe. All subscription logic lives in Stripe. Supabase only stores subscription status synced via webhook.
5. AI calls = Anthropic API (claude-sonnet-4-20250514) for all coded agents.
6. Automation = n8n for all workflow agents not coded directly.
7. Chat UI = Syntheric for Lab Assistant and Learning Path Advisor UI layer.
8. Emails = Resend only. No other email service.
9. Analytics = PostHog only. No Google Analytics.
10. Error tracking = Sentry. Wrap all API routes and agent calls.

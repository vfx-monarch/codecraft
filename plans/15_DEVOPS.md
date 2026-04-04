# 15 — DevOps

## GitHub

### Repo Structure
Single monorepo: github.com/yourusername/cybervault

### Branch Strategy
- main — production, auto-deploys to Vercel production
- develop — staging, auto-deploys to Vercel preview
- feature/[name] — feature branches, PR into develop
- hotfix/[name] — emergency fixes, PR directly into main

### Branch Protection Rules (set in GitHub repo settings)
- Require PR review before merging to main
- Require status checks to pass (lint, type check)
- No direct pushes to main

### GitHub Actions
File: /.github/workflows/ci.yml
```yaml
name: CI
on: [pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
```

Add to package.json:
```json
"scripts": {
  "lint": "eslint . --ext .ts,.tsx",
  "type-check": "tsc --noEmit"
}
```

---

## Vercel

### Project Setup
1. Connect GitHub repo to Vercel
2. Framework preset: Next.js
3. Root directory: / (monorepo root)
4. Build command: npm run build
5. Output directory: .next (auto-detected)

### Environment Variables
Set all variables from 02_TECH_STACK.md in Vercel dashboard:
- Production: all live keys
- Preview: all test/staging keys (Stripe test mode, etc.)

### Domains
Primary domain: cybervault.io
Add in Vercel → Project → Domains
Vercel gives you DNS records → add to Cloudflare

### Deployment Notifications
Enable Vercel → Project → Notifications → Deploy failed → email

---

## Cloudflare

### Setup
1. Add site to Cloudflare
2. Update nameservers at your domain registrar to Cloudflare nameservers
3. Add DNS records from Vercel:
   - A record or CNAME pointing to Vercel
   - Set to proxied (orange cloud)
4. SSL/TLS → Full (strict)
5. Enable "Always Use HTTPS"
6. Enable "Auto Minify" for HTML, CSS, JS

### Page Rules
- cybervault.io/* → Cache Level: Standard
- cybervault.io/api/* → Cache Level: Bypass (never cache API routes)

---

## Sentry

### Setup
Install: @sentry/nextjs
Run: npx @sentry/wizard@latest -i nextjs

### What to Capture
```typescript
// Wrap all API route handlers
try {
  // agent logic
} catch (error) {
  Sentry.captureException(error, {
    tags: { agent: "career_advisor", userId },
    extra: { payload }
  });
  return NextResponse.json({ error: "Internal error" }, { status: 500 });
}
```

### Alerts
Set up Sentry alerts for:
- Error rate > 5% on any API route → email immediately
- New error type first seen → email immediately
- Error spike (10x normal rate) → email immediately

---

## Uptime Robot

### Monitors to Create
1. URL: https://cybervault.io
   Type: HTTP(s), interval: 5 minutes
   Alert: email on downtime > 2 minutes

2. URL: https://cybervault.io/api/health
   Type: HTTP(s), interval: 5 minutes
   Alert: email on downtime > 2 minutes

### Health Check Endpoint
File: /app/api/health/route.ts
```typescript
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = createClient();
    // Simple DB ping
    await supabase.from("users").select("id").limit(1);
    return NextResponse.json({ 
      status: "ok", 
      timestamp: new Date().toISOString() 
    });
  } catch {
    return NextResponse.json(
      { status: "error" }, 
      { status: 500 }
    );
  }
}
```

---

## Deployment Checklist (before going live)

- [ ] All environment variables set in Vercel production
- [ ] Stripe webhook URL updated to production URL
- [ ] Clerk webhook URL updated to production URL
- [ ] Supabase RLS enabled on all tables
- [ ] Cloudflare nameservers active
- [ ] SSL certificate active (check in browser)
- [ ] Uptime Robot monitors created
- [ ] Sentry receiving events (test with intentional error)
- [ ] Health check endpoint returning 200
- [ ] PostHog receiving events (test signup flow)
- [ ] Resend domain verified and sending
- [ ] n8n webhooks updated to production URLs
- [ ] Pinecone index populated with initial courses
- [ ] Syntheric agents configured with production context

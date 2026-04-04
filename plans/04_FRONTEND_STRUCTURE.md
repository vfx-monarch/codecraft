# 04 — Frontend Structure (Next.js 14 App Router)

## Folder Structure
```
/app
  /                         → Homepage (public)
  /sign-in/[[...sign-in]]   → Clerk sign-in
  /sign-up/[[...sign-up]]   → Clerk sign-up
  /onboarding               → Learning Path Advisor intake (post sign-up)
  /dashboard                → Learner dashboard (protected)
  /courses                  → All courses listing (public)
  /courses/[slug]           → Individual course page (public)
  /paths                    → Learning paths listing (public)
  /paths/[slug]             → Individual path page (public)
  /labs                     → Labs listing (protected)
  /labs/[id]                → Lab environment page (protected)
  /community                → Forum listing (public)
  /community/[postId]       → Forum thread (public)
  /instructor               → Instructor info page (public)
  /instructor/dashboard     → Instructor dashboard (protected, instructor role)
  /instructor/courses/new   → Course creation (protected, instructor role)
  /pricing                  → Pricing page (public)
  /certificates/[token]     → Public certificate viewer
  /api
    /webhooks/stripe        → Stripe webhook handler
    /webhooks/clerk         → Clerk user sync webhook
    /agents/career-advisor  → Career Advisor agent endpoint
    /agents/platform-auto   → Platform Automation agent endpoint
    /health                 → Uptime Robot health check

/components
  /ui                       → Reusable UI primitives (buttons, cards, etc.)
  /layout                   → Header, Footer, Sidebar, DashboardLayout
  /auth                     → Clerk wrappers, role guards
  /courses                  → CourseCard, CourseGrid, LessonList
  /labs                     → LabViewer, LabProgress, SynthericBubble
  /dashboard                → ProgressRing, PathCard, StreakTracker
  /forum                    → PostCard, ThreadView, NewPostForm
  /pricing                  → PricingCard, PlanComparison
  /onboarding               → IntakeForm, PathRecommendation

/lib
  /supabase                 → Supabase client (browser + server)
  /stripe                   → Stripe client + helpers
  /anthropic                → Anthropic API wrapper
  /pinecone                 → Pinecone client + query helpers
  /resend                   → Email send helpers
  /posthog                  → PostHog client + event helpers
  /utils                    → General utilities

/types
  index.ts                  → All TypeScript types matching DB schema

/middleware.ts              → Clerk auth middleware — protects routes
```

---

## Route Protection Rules

In middleware.ts, protect these route patterns:
```typescript
// Public routes — no auth required
const publicRoutes = [
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/courses(.*)",
  "/paths(.*)",
  "/community(.*)",
  "/instructor",
  "/pricing",
  "/certificates(.*)",
  "/api/webhooks(.*)",
  "/api/health"
];

// Instructor-only routes — require role check
const instructorRoutes = [
  "/instructor/dashboard(.*)",
  "/instructor/courses/new(.*)"
];
```

---

## Key Component Behaviors

### SynthericBubble
- Render on /labs/[id] pages only
- Pass lab context as initial message to Syntheric agent
- Position: fixed bottom-right, z-index 9999
- Do NOT render inside the lab iframe — render in the page layout

### IntakeForm (/onboarding)
- 3-question form (background, goal, weekly hours)
- On submit: POST to /api/agents/career-advisor
- Show loading state while agent responds
- Display recommendation with "Confirm" and "Adjust" buttons
- On confirm: save to Supabase users table, redirect to /dashboard

### Dashboard
- Server component — fetch user data server-side
- Show: current path progress, next lesson CTA, streak, recent activity
- Pull progress from enrollments + lesson_completions tables

---

## Styling
- Tailwind CSS
- Dark mode as default (class="dark" on html element)
- Primary colour: teal/cyan family for CTAs
- Font: Inter or Geist
- No external UI library — build components from scratch using Tailwind

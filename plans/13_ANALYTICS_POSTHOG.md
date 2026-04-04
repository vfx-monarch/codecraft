# 13 — Analytics (PostHog)

## Setup
Install: posthog-js posthog-node
Initialize in /app/layout.tsx using PostHog provider wrapper.

## Key Events to Track

### Acquisition
```typescript
posthog.capture("page_viewed", { page: "/", source: referrer });
posthog.capture("signup_started");
posthog.capture("signup_completed", { userId });
```

### Onboarding
```typescript
posthog.capture("onboarding_started", { userId });
posthog.capture("intake_submitted", { background, goal, weekly_hours });
posthog.capture("path_assigned", { userId, path: assignedPath });
posthog.capture("onboarding_completed", { userId });
```

### Learning
```typescript
posthog.capture("course_enrolled", { userId, courseId, courseTitle });
posthog.capture("lesson_started", { userId, lessonId, lessonType });
posthog.capture("lesson_completed", { userId, lessonId, duration_mins });
posthog.capture("lab_started", { userId, labId });
posthog.capture("lab_completed", { userId, labId, attempts_count });
posthog.capture("quiz_submitted", { userId, lessonId, score });
posthog.capture("certificate_earned", { userId, courseId });
```

### Engagement
```typescript
posthog.capture("lab_assistant_opened", { userId, labId });
posthog.capture("career_advisor_opened", { userId });
posthog.capture("career_advisor_message_sent", { userId, intent });
posthog.capture("forum_post_created", { userId });
posthog.capture("forum_reply_created", { userId });
```

### Revenue
```typescript
posthog.capture("upgrade_clicked", { userId, plan: "pro" });
posthog.capture("checkout_completed", { userId, plan, revenue });
posthog.capture("subscription_cancelled", { userId, plan });
```

---

## Key Funnels to Monitor in PostHog

1. Acquisition funnel: visited → signed up → completed onboarding → enrolled
2. Activation funnel: enrolled → started first lab → completed first lab
3. Retention funnel: week 1 active → week 2 active → week 4 active
4. Revenue funnel: free → clicked upgrade → completed checkout

---

## Feature Flags
Use PostHog feature flags for gradual rollouts:
- new_dashboard_ui — test new dashboard design with 20% of users
- career_advisor_v2 — test updated career advisor prompt
- show_streak_feature — roll out streak tracking gradually

```typescript
const showNewDashboard = posthog.isFeatureEnabled("new_dashboard_ui");
```

---

## Session Recording
Enable PostHog session recording for:
- /onboarding (understand drop-offs)
- /labs/[id] (understand where learners get stuck)
- /pricing (understand upgrade hesitation)

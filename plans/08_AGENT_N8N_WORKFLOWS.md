# 08 — n8n Agent Workflows

## Setup
- Self-host n8n OR use n8n Cloud
- All workflows call Anthropic API using HTTP Request nodes
- All workflows read/write Supabase via Supabase node or HTTP Request
- All email workflows use Resend via HTTP Request node
- Secure all webhook triggers with header: x-webhook-secret = N8N_WEBHOOK_SECRET
- Use claude-haiku for classification steps, claude-sonnet for generation steps

---

## Workflow 1: Welcome Agent

### Trigger
Webhook — called by Supabase database webhook when users.onboarding_complete
is set to true.

### Steps
1. Receive webhook with userId
2. Fetch user from Supabase (name, assigned_path, goal)
3. Wait 0 minutes — send Day 1 email immediately via Resend
   Template: welcome_day1 — introduces the platform, links to first lesson
4. Wait 3 days
5. Send Day 3 email via Resend
   Template: welcome_day3 — checks in, links to lab
6. Wait 4 more days (Day 7 total)
7. Check if user has completed any lesson (query lesson_completions)
8. If no completions: send re-engagement email (template: welcome_day7_inactive)
9. If has completions: send encouragement email (template: welcome_day7_active)

---

## Workflow 2: Churn Detector

### Trigger
Schedule — runs every day at 08:00 UTC

### Steps
1. Query Supabase: find users where
   - onboarding_complete = true
   - last lab_session.last_active > 7 days ago OR no lab_sessions at all
   - subscription_status != 'free' (focus on paying users first)
2. For each at-risk user, call claude-haiku to classify churn risk:
   Input: days_inactive, progress_pct, path_assigned, total_attempts
   Output: { risk_level: "low|medium|high", suggested_message_tone: string }
3. Insert notification row in Supabase notifications table
4. If risk_level = "medium" or "high": send email via Resend
   Template: churn_nudge — personalised with their path and last lesson
5. Log action to agent_logs

---

## Workflow 3: Progress Coach

### Trigger
Schedule — runs every day at 09:00 UTC

### Steps
1. Query Supabase: find users where
   - Any enrollment has progress_pct between 70 and 95
   - No lesson_completion in past 48 hours for that course
2. For each user, call claude-sonnet to write personalised nudge message:
   Input: user name, course title, progress_pct, next lesson title
   Output: short motivational message (max 60 words)
3. Send push notification via Supabase Realtime to notifications table
4. Also send email if user hasn't opened app in 48 hours (check PostHog via API)

---

## Workflow 4: Win Celebrator

### Trigger
Webhook — called by Platform Automation Agent after certificate is generated

### Steps
1. Receive userId, courseId/pathId, certificateUrl
2. Fetch user name and course/path title from Supabase
3. Call claude-sonnet to write personalised celebration message:
   Input: name, achievement, goal, courses completed so far
   Prompt: "Write a 2-sentence genuine congratulations message. 
   Reference their specific goal. Not generic. Not corporate."
4. Send celebration email via Resend (template: win_celebration)
   Include certificate PDF link
5. Insert notification in Supabase
6. Trigger PostHog event via API: certificate_earned

---

## Workflow 5: Quiz Generator

### Trigger
Webhook — called when instructor publishes a lesson with type = "video"
and no quiz exists for it yet.

### Steps
1. Receive lessonId
2. Fetch lesson content_md from Supabase
3. Call claude-sonnet with prompt:
   "Generate 5 multiple choice questions from this lesson content.
   Each question: 4 options, 1 correct, brief explanation of correct answer.
   Return JSON array only:
   [{ question, options: [string], correct_index: number, explanation }]"
4. Parse JSON response
5. Insert questions as a new lesson row (type: "quiz") linked to same course
6. Notify instructor via email (Resend): "Quiz auto-generated for [lesson title]"

---

## Workflow 6: Concept Summariser

### Trigger
Webhook — called when a lesson is published (is_published set to true)

### Steps
1. Receive lessonId
2. Fetch lesson content_md
3. Call claude-sonnet:
   "Write a 3-bullet TL;DR summary of this cybersecurity lesson.
   Each bullet max 15 words. Plain language. No jargon without explanation.
   Return as JSON: { bullets: [string, string, string] }"
4. Update lessons.summary field in Supabase with bullet text
5. This summary is displayed at bottom of every lesson page

---

## Workflow 7: Content QA Agent

### Trigger
Webhook — called when instructor sets course review_requested = true

### Steps
1. Receive courseId
2. Fetch course + all lessons from Supabase
3. Call claude-sonnet (see system prompt in file 06 — same logic)
4. If approved: update courses.is_published = true, email instructor
5. If issues: email instructor with list of issues to fix
6. If safety_flag: email admin immediately, do NOT approve, flag course

---

## Workflow 8: SEO Writer

### Trigger
Webhook — called when new course is created (before publishing)

### Steps
1. Receive courseId
2. Fetch course title, description, difficulty, path name
3. Call claude-sonnet:
   "Write an SEO-optimized course description for a cybersecurity learning
   platform. Max 160 characters for meta description, 300 words for full
   description. Include relevant keywords naturally (ethical hacking, 
   penetration testing, cybersecurity certification, etc.). 
   Return JSON: { meta_description: string, full_description: string }"
4. Update courses.seo_description and courses.description in Supabase

---

## Workflow 9: Outdated Content Flag

### Trigger
Schedule — runs every Monday at 06:00 UTC

### Steps
1. Query all published lessons containing tool version mentions
   (search content_md for patterns like "version", "v2.", "v3.", tool names)
2. For each lesson, call claude-haiku:
   "Does this lesson mention specific software versions? 
   List any tool names and version numbers mentioned.
   Return JSON: { tools: [{name, version_mentioned}] }"
3. For each tool found, search web (HTTP node to search API) for current version
4. Compare: if mentioned version is 2+ major versions behind current, flag it
5. Create a Supabase row in a content_flags table
6. Send weekly digest email to admin listing all flagged lessons

---

## Workflow 10: Forum Moderator

### Trigger
Webhook — called on every new forum_posts insert via Supabase webhook

### Steps
1. Receive post body and userId
2. Call claude-haiku to classify:
   - Tag: lab-help | concept-question | tool-issue | career-advice | off-topic | bug-report
   - Spam check: is this spam or promotional content? (boolean)
   - Toxicity: is this abusive or inappropriate? (boolean)
3. Update forum_posts.tag in Supabase
4. If spam or toxic: set is_flagged = true, send alert to admin
5. If off-topic: auto-reply suggesting correct category

---

## Workflow 11: Unanswered Spotter

### Trigger
Schedule — runs every day at 10:00 UTC

### Steps
1. Query forum_posts where:
   - is_answered = false
   - parent_id is null (top-level questions only)
   - created_at > 48 hours ago
   - No child posts (no replies)
2. For each unanswered post, send notification to:
   - The course instructor (if post is linked to their course)
   - Admin if no instructor assigned
3. Email via Resend: "Unanswered question needs attention: [post title]"

---

## Workflow 12: Weekly Digest Agent

### Trigger
Schedule — runs every Sunday at 18:00 UTC

### Steps
1. Query Supabase for week's activity:
   - New forum posts count
   - Most active discussion threads
   - Top questions by reply count
2. Call claude-sonnet to write digest:
   "Write a friendly weekly community digest. 
   Highlight: most interesting discussion, top question of the week,
   any notable learner achievements. Max 200 words. Conversational tone."
3. Send to all users with subscription_status != 'free' via Resend
   Template: weekly_digest

---

## Workflow 13: Course Builder AI

### Trigger
Webhook — called when instructor clicks "Generate course outline" in dashboard

### Steps
1. Receive: course title, difficulty level, target audience, key tools
2. Call claude-sonnet:
   "Create a structured cybersecurity course outline for CyberVault.
   Include: 8-12 lesson titles, lesson types (video/lab/quiz/challenge),
   suggested tools for lab lessons, estimated duration per lesson.
   Return JSON: { lessons: [{title, type, tools, duration_mins}] }"
3. Return JSON to instructor dashboard for review
4. Instructor can edit then click "Create lessons" to bulk-insert into Supabase

---

## Workflow 14: Review Summariser

### Trigger
Schedule — runs every Monday at 07:00 UTC for each published course

### Steps
1. Query forum_posts linked to each course from past 7 days
2. Call claude-sonnet:
   "Summarise this week's student feedback for this course.
   Identify: top 3 things students found difficult, top 3 positive comments,
   any recurring bugs or broken labs mentioned.
   Return JSON: { difficult: string[], positive: string[], issues: string[] }"
3. Send summary email to course instructor via Resend

---

## Workflow 15: Earnings Explainer

### Trigger
Webhook — called when instructor views their revenue dashboard

### Steps
1. Receive instructorId
2. Fetch from Stripe API: payouts, course sales breakdown
3. Call claude-sonnet:
   "Explain this instructor's earnings data in plain language.
   Highlight: best performing course, revenue trend this month vs last,
   estimated next payout. Max 100 words. No jargon."
4. Return explanation text to dashboard UI

---

## Workflow 16: Support Triage

### Trigger
Webhook — called when user submits support ticket (via support form)

### Steps
1. Receive ticket body and userId
2. Call claude-haiku to classify:
   Category: login_issue | billing | lab_broken | certificate | course_question | other
   Urgency: low | medium | high
3. If category matches known auto-responses: send Resend email with answer
   Auto-responses for: login_issue, billing (basic), certificate
4. If urgency = high OR category = other: forward to admin inbox
5. Log to Supabase support_tickets table (create this table)
6. Send confirmation email to user: "We received your request..."

---

## Workflow 17: Weekly Report Agent

### Trigger
Schedule — runs every Monday at 07:00 UTC

### Steps
1. Query Supabase for past 7 days:
   - New signups count
   - Active learners (at least 1 lesson_completion)
   - New enrollments
   - Certificates issued
   - Churned users (inactive > 7 days, were active before)
2. Query Stripe API for:
   - New subscriptions
   - Churned subscriptions
   - Revenue (MRR)
3. Call claude-sonnet:
   "Write a founder's weekly report. Include all these metrics.
   Highlight: biggest win this week, biggest concern, one suggested action.
   Max 300 words. Direct, no fluff."
4. Send to admin email via Resend

---

## Workflow 18: Bug Report Classifier

### Trigger
Webhook — called when user submits bug report

### Steps
1. Receive bug description, page URL, userId
2. Call claude-haiku:
   "Classify this bug report:
   Severity: critical (platform down/broken payment) | high (lab broken) |
   medium (UI issue) | low (typo/cosmetic)
   Component: auth | payment | lab | video | forum | dashboard | other
   Return JSON: { severity, component, suggested_fix_hint }"
3. If critical: send immediate Sentry alert + email to admin
4. Log to Supabase bug_reports table
5. Auto-reply to user with estimated resolution time based on severity

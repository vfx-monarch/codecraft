# 06 — Platform Automation Agent (Coded)

## Purpose
The Platform Automation Agent handles internal platform operations that require
AI decision-making wired directly into the database. It runs as a set of
Next.js API route handlers that can be called by cron jobs, webhooks, or
manually by the admin.

## API Endpoint
POST /api/agents/platform-auto

## What It Does
1. Monitors lab_sessions for stuck learners and escalates hint_level
2. Auto-tags forum posts when Moderator n8n workflow needs a fallback
3. Reviews newly submitted courses for quality before publishing
4. Generates course completion certificates and stores PDF URL
5. Handles admin-triggered bulk operations (e.g. re-enroll users in updated path)

---

## File Location
/app/api/agents/platform-auto/route.ts

## Request Schema
```typescript
type PlatformAutoRequest = {
  action: 
    | "escalate_hint"
    | "tag_forum_post"
    | "review_course"
    | "generate_certificate"
    | "bulk_operation";
  payload: Record<string, unknown>;
};
```

---

## Action 1: escalate_hint

### Trigger
Called by n8n cron every 30 minutes.
Finds lab_sessions where:
- last_active > 20 minutes ago
- completed_at is null
- attempts array length >= 3

### Logic
```typescript
// System prompt for hint escalation decision
const systemPrompt = `
You are CyberVault's internal platform agent. 
Given a learner's lab session data, decide whether to escalate their hint level.

Hint levels:
- general: directional questions only
- specific: targeted commands suggested  
- near-answer: almost explicit guidance

Rules:
1. If attempts >= 3 and all recent attempts show the same wrong pattern, 
   escalate to "specific".
2. If attempts >= 6 or learner has been stuck > 45 minutes, 
   escalate to "near-answer".
3. If learner is making progress (different attempts each time), 
   do NOT escalate.
4. Return JSON only: { "escalate": boolean, "new_level": string, "reason": string }
`;
```

### Response handling
- Parse JSON from agent response
- If escalate: true, update lab_sessions.hint_level in Supabase
- Log to agent_logs table

---

## Action 2: tag_forum_post

### Trigger
Called when a new forum post is created and n8n tagging workflow fails or
times out (fallback handler).

### System prompt
```typescript
const systemPrompt = `
You are CyberVault's forum categorization agent.
Read the forum post and return a single tag from this list:
- lab-help
- concept-question  
- tool-issue
- career-advice
- course-feedback
- off-topic
- bug-report

Return JSON only: { "tag": string, "confidence": number }
`;
```

---

## Action 3: review_course

### Trigger
Called manually by admin OR automatically when instructor submits course
for review (is_published = false, review_requested = true).

### System prompt
```typescript
const systemPrompt = `
You are CyberVault's content review agent.
Review this course submission and assess it on these criteria:

1. Accuracy — are tool names, commands, and concepts correct?
2. Completeness — does it have: description, lessons, at least one lab?
3. Difficulty — is the stated difficulty appropriate for the content?
4. Safety — does any content describe real attacks on real systems 
   (not lab environments)? Flag immediately if yes.
5. Quality — is the writing clear and professional?

Return JSON only:
{
  "approved": boolean,
  "issues": string[],
  "safety_flag": boolean,
  "reviewer_notes": string
}
`;
```

### Response handling
- If approved: true, set courses.is_published = true
- If safety_flag: true, send alert email to admin via Resend immediately
- Log full review to agent_logs

---

## Action 4: generate_certificate

### Trigger
Called when lesson_completions for a user covers all lessons in a course/path.
Triggered by Supabase database webhook on lesson_completions insert.

### Logic
1. Verify completion: count lesson_completions for user+course vs total lessons
2. If 100% complete, call Supabase Edge Function to generate PDF certificate
3. Store PDF in Supabase Storage at /certificates/{userId}/{courseId}.pdf
4. Insert row into certificates table with pdf_url and unique share_token
5. Trigger Win Celebrator n8n workflow via webhook

---

## Action 5: bulk_operation

### Trigger
Admin dashboard button only. Requires admin role check before processing.

### Supported operations
- re_enroll_path: re-enroll all users on a path when content is updated
- reset_lab: reset lab_session for a specific user+lab
- republish_certificates: regenerate all certificates for a course

---

## Full Route Handler Pattern
```typescript
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import * as Sentry from "@sentry/nextjs";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { action, payload } = await req.json();
    const supabase = createClient();

    // Verify internal call — check N8N_WEBHOOK_SECRET header
    const secret = req.headers.get("x-webhook-secret");
    if (secret !== process.env.N8N_WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    switch (action) {
      case "escalate_hint":
        return await handleEscalateHint(payload, supabase, anthropic);
      case "tag_forum_post":
        return await handleTagForumPost(payload, supabase, anthropic);
      case "review_course":
        return await handleReviewCourse(payload, supabase, anthropic);
      case "generate_certificate":
        return await handleGenerateCertificate(payload, supabase);
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (error) {
    Sentry.captureException(error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
```

---

## Logging
Every agent call must insert a row into agent_logs:
```typescript
await supabase.from("agent_logs").insert({
  user_id: payload.userId ?? null,
  agent_name: "platform_automation",
  input: payload,
  output: agentResponse,
  intent: action,
  tokens_used: response.usage.input_tokens + response.usage.output_tokens
});
```

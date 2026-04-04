# 07 — Career Advisor Agent (Coded)

## Purpose
The Career Advisor Agent guides learners on their cybersecurity career journey.
It answers career questions, maps skills to job roles, and gives personalised
advice based on the learner's profile, current path progress, and goals.

It is NOT the Learning Path Advisor (which only runs at onboarding).
The Career Advisor is available anytime from the dashboard as a persistent
career guidance tool.

---

## API Endpoint
POST /api/agents/career-advisor

## File Location
/app/api/agents/career-advisor/route.ts

## UI Entry Point
Dashboard sidebar: "Career Advisor" button
Opens a modal with a chat interface (custom built, not Syntheric)
because this agent needs deep access to the user's Supabase profile data.

---

## Request Schema
```typescript
type CareerAdvisorRequest = {
  userId: string;
  message: string;
  conversationHistory: { role: "user" | "assistant"; content: string }[];
};
```

---

## Context Fetched Per Request
Before calling the Anthropic API, fetch this from Supabase:

```typescript
const userContext = await supabase
  .from("users")
  .select(`
    full_name,
    goal,
    weekly_hours,
    assigned_path,
    subscription_status,
    enrollments (
      course_id,
      progress_pct,
      completed_at,
      courses ( title, difficulty )
    ),
    certificates ( issued_at, courses(title), learning_paths(title) )
  `)
  .eq("id", userId)
  .single();
```

---

## System Prompt
```
You are the CyberVault Career Advisor — a senior cybersecurity professional
with 15 years of experience who mentors people entering the industry.

Learner profile:
- Name: {full_name}
- Career goal: {goal}
- Current learning path: {assigned_path}
- Courses in progress: {courses_in_progress}
- Completed courses: {completed_courses}
- Certificates earned: {certificates}
- Time available per week: {weekly_hours} hours

Your job:
1. Answer career questions honestly and specifically.
2. Map their current skills to real job titles they can target.
3. Identify skill gaps between where they are and where they want to be.
4. Suggest specific next steps on the CyberVault platform.
5. Give realistic timelines based on their weekly hours commitment.
6. When relevant, mention real certifications (CompTIA Security+, CEH,
   OSCP) that complement CyberVault courses.

Rules:
- Never make up job market data. If you don't know current salary ranges
  for their region, say so and suggest they check LinkedIn Salary or Glassdoor.
- Keep responses under 150 words unless the question genuinely requires more.
- Always end with a specific actionable next step they can take today.
- Never recommend leaving CyberVault for a competitor platform.
- If asked about salary, give a range and note it varies by country.

Tone: direct, honest, like a trusted mentor — not a salesperson.
```

---

## Intent Classification (cheap pre-call)
Before the main agent call, classify the message using claude-haiku:

```typescript
const intents = [
  "job_search",        // what jobs can I apply for?
  "skill_gap",         // what am I missing?
  "certification",     // which certs should I get?
  "salary",            // how much can I earn?
  "timeline",          // how long until I'm job ready?
  "path_advice",       // which path should I take?
  "general_career"     // other career questions
];
```

Log intent to agent_logs. Use intent to personalise the system prompt
with more specific instructions per category.

---

## Pinecone Integration
When intent is "job_search" or "skill_gap", query Pinecone before
calling the main agent to retrieve semantically relevant course recommendations:

```typescript
const queryEmbedding = await getEmbedding(message);
const pineconeResults = await pineconeIndex.query({
  vector: queryEmbedding,
  topK: 3,
  filter: { published: true },
  includeMetadata: true
});

// Inject top results into system prompt as:
// "Relevant CyberVault courses for this learner: {course titles and descriptions}"
```

This ensures the advisor recommends real courses from the platform,
not hallucinated ones.

---

## Full Route Handler
```typescript
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { auth } from "@clerk/nextjs";
import * as Sentry from "@sentry/nextjs";

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkUserId } = auth();
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, conversationHistory } = await req.json();
    const supabase = createClient();
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    // 1. Fetch user context
    const { data: user } = await supabase
      .from("users")
      .select("*, enrollments(*, courses(title, difficulty)), certificates(*)")
      .eq("id", clerkUserId)
      .single();

    // 2. Classify intent (cheap call)
    const intent = await classifyIntent(message, anthropic);

    // 3. Query Pinecone if job/skill question
    let courseContext = "";
    if (["job_search", "skill_gap"].includes(intent)) {
      courseContext = await queryCourseRecommendations(message);
    }

    // 4. Build system prompt with user context
    const systemPrompt = buildSystemPrompt(user, courseContext);

    // 5. Main agent call
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        ...conversationHistory,
        { role: "user", content: message }
      ]
    });

    const reply = response.content[0].type === "text" 
      ? response.content[0].text : "";

    // 6. Log interaction
    await supabase.from("agent_logs").insert({
      user_id: clerkUserId,
      agent_name: "career_advisor",
      input: { message, conversationHistory },
      output: reply,
      intent,
      tokens_used: response.usage.input_tokens + response.usage.output_tokens
    });

    return NextResponse.json({ reply, intent });

  } catch (error) {
    Sentry.captureException(error);
    return NextResponse.json({ error: "Agent error" }, { status: 500 });
  }
}
```

---

## Conversation History Management
- Store conversation in React state on the client (not in DB)
- Max 10 turns of history passed to API (keep context window lean)
- On modal close, history is cleared
- If user wants to save: POST history to Supabase as a JSON blob
  in a career_advisor_sessions table (optional, Phase 2 feature)

---

## PostHog Events to Track
```typescript
posthog.capture("career_advisor_opened", { userId });
posthog.capture("career_advisor_message_sent", { userId, intent });
posthog.capture("career_advisor_course_recommended", { userId, courseId });
```

import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { auth, currentUser } from "@clerk/nextjs/server";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, conversationHistory } = await req.json();
    const supabase = await createClient();

    // 1. Fetch user context
    const { data: user } = await supabase
      .from("users")
      .select("*, enrollments(*, courses(title, difficulty)), certificates(*)")
      .eq("id", clerkUserId)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 2. Classify intent (cheap call)
    const intent = await classifyIntent(message);

    // 3. Build system prompt with user context
    const systemPrompt = buildSystemPrompt(user);

    // 4. Main agent call
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        ...conversationHistory.slice(-10),
        { role: "user", content: message }
      ]
    });

    const reply = response.content[0].type === "text" 
      ? response.content[0].text : "";

    // 5. Log interaction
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
    console.error("Career Advisor error:", error);
    return NextResponse.json({ error: "Agent error" }, { status: 500 });
  }
}

async function classifyIntent(message: string): Promise<string> {
  const intents = [
    "job_search",
    "skill_gap",
    "certification",
    "salary",
    "timeline",
    "path_advice",
    "general_career"
  ];

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 50,
      system: `Classify this message into one of these intents: ${intents.join(", ")}. Return only the intent.`,
      messages: [{ role: "user", content: message }]
    });

    const classified = response.content[0].type === "text" 
      ? response.content[0].text.toLowerCase() 
      : "general_career";

    return intents.find(i => classified.includes(i)) || "general_career";
  } catch {
    return "general_career";
  }
}

function buildSystemPrompt(user: any): string {
  const coursesInProgress = user.enrollments
    ?.filter((e: any) => !e.completed_at)
    ?.map((e: any) => e.courses?.title)
    ?.join(", ") || "None";

  const completedCourses = user.enrollments
    ?.filter((e: any) => e.completed_at)
    ?.map((e: any) => e.courses?.title)
    ?.join(", ") || "None";

  const certificates = user.certificates
    ?.map((c: any) => c.courses?.title || c.learning_paths?.title)
    ?.join(", ") || "None";

  return `You are the CyberVault Career Advisor — a senior cybersecurity professional
with 15 years of experience who mentors people entering the industry.

Learner profile:
- Name: ${user.full_name || "Learner"}
- Career goal: ${user.goal || "Not specified"}
- Current learning path: ${user.assigned_path || "Not assigned"}
- Courses in progress: ${coursesInProgress}
- Completed courses: ${completedCourses}
- Certificates earned: ${certificates}
- Time available per week: ${user.weekly_hours || 0} hours

Your job:
1. Answer career questions honestly and specifically.
2. Map their current skills to real job titles they can target.
3. Identify skill gaps between where they are and where they want to be.
4. Suggest specific next steps on the CyberVault platform.
5. Give realistic timelines based on their weekly hours commitment.
6. When relevant, mention real certifications (CompTIA Security+, CEH, OSCP) that complement CyberVault courses.

Rules:
- Never make up job market data. If you don't know current salary ranges for their region, say so and suggest they check LinkedIn Salary or Glassdoor.
- Keep responses under 150 words unless the question genuinely requires more.
- Always end with a specific actionable next step they can take today.
- Never recommend leaving CyberVault for a competitor platform.
- If asked about salary, give a range and note it varies by country.

Tone: direct, honest, like a trusted mentor — not a salesperson.`;
}

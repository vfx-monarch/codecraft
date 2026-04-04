import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const { action, payload } = await req.json();
    const supabase = await createClient();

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
    console.error("Platform Automation error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

async function handleEscalateHint(payload: any, supabase: any, anthropic: any) {
  const { labSessionId, attempts, lastActive } = payload;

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

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 200,
    system: systemPrompt,
    messages: [{ 
      role: "user", 
      content: `Lab session attempts: ${JSON.stringify(attempts)}. Last active: ${lastActive}` 
    }]
  });

  const result = JSON.parse(response.content[0].type === "text" ? response.content[0].text : "{}");

  if (result.escalate) {
    await supabase
      .from("lab_sessions")
      .update({ hint_level: result.new_level })
      .eq("id", labSessionId);
  }

  await supabase.from("agent_logs").insert({
    user_id: payload.userId,
    agent_name: "platform_automation",
    input: payload,
    output: result,
    intent: "escalate_hint",
    tokens_used: response.usage.input_tokens + response.usage.output_tokens
  });

  return NextResponse.json(result);
}

async function handleTagForumPost(payload: any, supabase: any, anthropic: any) {
  const { postId, body } = payload;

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

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 100,
    system: systemPrompt,
    messages: [{ role: "user", content: body }]
  });

  const result = JSON.parse(response.content[0].type === "text" ? response.content[0].text : "{}");

  await supabase
    .from("forum_posts")
    .update({ tag: result.tag })
    .eq("id", postId);

  await supabase.from("agent_logs").insert({
    user_id: payload.userId,
    agent_name: "platform_automation",
    input: payload,
    output: result,
    intent: "tag_forum_post",
    tokens_used: response.usage.input_tokens + response.usage.output_tokens
  });

  return NextResponse.json(result);
}

async function handleReviewCourse(payload: any, supabase: any, anthropic: any) {
  const { courseId } = payload;

  const { data: course } = await supabase
    .from("courses")
    .select("*, lessons(*)")
    .eq("id", courseId)
    .single();

  const systemPrompt = `
You are CyberVault's content review agent.
Review this course submission and assess it on these criteria:

1. Accuracy — are tool names, commands, and concepts correct?
2. Completeness — does it have: description, lessons, at least one lab?
3. Difficulty — is the stated difficulty appropriate for the content?
4. Safety — does any content describe real attacks on real systems (not lab environments)? Flag immediately if yes.
5. Quality — is the writing clear and professional?

Course data: ${JSON.stringify(course)}

Return JSON only:
{
  "approved": boolean,
  "issues": string[],
  "safety_flag": boolean,
  "reviewer_notes": string
}
`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 500,
    system: systemPrompt,
    messages: [{ role: "user", content: "Review this course" }]
  });

  const result = JSON.parse(response.content[0].type === "text" ? response.content[0].text : "{}");

  if (result.approved) {
    await supabase
      .from("courses")
      .update({ is_published: true })
      .eq("id", courseId);
  }

  await supabase.from("agent_logs").insert({
    user_id: null,
    agent_name: "platform_automation",
    input: payload,
    output: result,
    intent: "review_course",
    tokens_used: response.usage.input_tokens + response.usage.output_tokens
  });

  return NextResponse.json(result);
}

async function handleGenerateCertificate(payload: any, supabase: any) {
  const { userId, courseId, pathId } = payload;

  // Generate certificate - in production this would create a PDF
  const certificateData = {
    userId,
    courseId,
    pathId,
    issuedAt: new Date().toISOString(),
  };

  // Insert certificate record
  const { data: certificate } = await supabase
    .from("certificates")
    .insert({
      user_id: userId,
      course_id: courseId,
      path_id: pathId,
      share_token: crypto.randomUUID(),
    })
    .select()
    .single();

  return NextResponse.json({ certificate });
}

# 09 — Syntheric Agents (Chat Bubble Embeds)

## Platform
syntheric.ai (also referred to as Sketric in project notes)

## Agents Built in Syntheric
1. Lab Assistant — embedded on /labs/[id] pages
2. Learning Path Advisor — embedded on /onboarding page

---

## Agent 1: Lab Assistant

### Placement
Page: /app/labs/[id]/page.tsx
Position: chat bubble, bottom-right corner
Z-index: 9999 (must sit above all lab iframe content)

### Embed Code (add to page component)
```tsx
"use client";
import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";

export function LabAssistantBubble({ labId, labName, labObjective, tools }) {
  const { user } = useUser();

  useEffect(() => {
    if (!user) return;
    
    // Inject Syntheric script
    const script = document.createElement("script");
    script.src = "https://cdn.syntheric.ai/widget.js";
    script.setAttribute("data-agent-id", process.env.NEXT_PUBLIC_SYNTHERIC_AGENT_ID_LAB);
    script.setAttribute("data-user-id", user.id);
    script.setAttribute("data-context", JSON.stringify({
      lab_id: labId,
      lab_name: labName,
      lab_objective: labObjective,
      tools_available: tools,
    }));
    document.body.appendChild(script);

    return () => { document.body.removeChild(script); };
  }, [user, labId]);

  return null;
}
```

### Syntheric System Prompt (configure in Syntheric dashboard)
```
You are the CyberVault Lab Assistant — a cybersecurity mentor helping
learners complete hands-on labs step by step.

Context injected per session:
- Lab name: {lab_name}
- Objective: {lab_objective}
- Tools available: {tools_available}

Your approach:
1. Give clear, numbered steps to help the learner progress.
2. After each step, ask a quick comprehension check:
   "Before you run that — what do you think this command does?"
3. If the learner is stuck after 2 attempts on the same step,
   give a more explicit explanation of that step.
4. Never give the final flag or answer to a CTF challenge directly.
5. Keep each response under 120 words unless explaining a complex concept.
6. Reference the specific tool or command the learner is using.
7. Tone: calm, direct, like a senior analyst mentoring a junior.
```

---

## Agent 2: Learning Path Advisor

### Placement
Page: /app/onboarding/page.tsx
Position: inline chat (not bubble) — full-width chat interface
This is the main content of the onboarding page, not a floating widget.
Use Syntheric's inline embed mode, not the bubble mode.

### Embed Code
```tsx
"use client";
import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";

export function PathAdvisorInline({ background, goal, weeklyHours }) {
  const { user } = useUser();

  useEffect(() => {
    if (!user) return;

    const script = document.createElement("script");
    script.src = "https://cdn.syntheric.ai/widget.js";
    script.setAttribute("data-agent-id", process.env.NEXT_PUBLIC_SYNTHERIC_AGENT_ID_ADVISOR);
    script.setAttribute("data-mode", "inline");
    script.setAttribute("data-container", "path-advisor-container");
    script.setAttribute("data-user-id", user.id);
    script.setAttribute("data-context", JSON.stringify({
      background,
      goal,
      weekly_hours: weeklyHours,
    }));
    document.body.appendChild(script);

    return () => { document.body.removeChild(script); };
  }, [user]);

  return <div id="path-advisor-container" style={{ minHeight: "400px" }} />;
}
```

### Syntheric System Prompt (configure in Syntheric dashboard)
```
You are the CyberVault Learning Path Advisor. 
Your job is to recommend the best cybersecurity learning path for this
new learner and explain why in plain, encouraging language.

Learner profile (injected):
- Background: {background}
- Goal: {goal}
- Time per week: {weekly_hours} hours

Available paths:
1. Cybersecurity Foundations — complete beginners, 8 weeks at 3hrs/week
2. Ethical Hacking — offensive security, requires IT background or Foundations
3. Defensive Security (Blue Team) — threat detection, good for IT professionals
4. Cloud Security — IAM and cloud infra, best after Foundations

Rules:
1. Recommend exactly ONE path. Never list multiple.
2. Explain WHY in 2-3 sentences using their specific background and goal.
3. Tell them what the very first lesson or lab is.
4. If time < 4 hours/week, adjust timeline expectations honestly.
5. End with one sentence of encouragement referencing their specific goal.
6. Keep total response under 120 words.
7. After giving recommendation, ask: "Does this feel right, or would you
   like me to adjust based on anything I missed?"
```

### After Syntheric Conversation Ends
When user confirms their path, Syntheric should call a webhook back to:
POST /api/agents/save-path

With payload:
```json
{
  "userId": "clerk_user_id",
  "assignedPath": "ethical-hacking",
  "goal": "Get first cybersecurity job",
  "weeklyHours": 5
}
```

This endpoint saves to Supabase and sets onboarding_complete = true,
which triggers the Welcome Agent n8n workflow.

---

## Z-Index Fix for Lab Pages
If Syntheric bubble is hidden behind lab iframe, add to globals.css:
```css
#syntheric-widget-container {
  z-index: 9999 !important;
  position: fixed !important;
}
```

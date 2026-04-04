# 05 — AI Agents Overview

## Agent Ownership Map

| Agent | Built By | Tool | Status |
|-------|----------|------|--------|
| Platform Automation Agent | Developer (you) | Anthropic API + Next.js | Code it |
| Career Advisor Agent | Developer (you) | Anthropic API + Next.js | Code it |
| Learning Path Advisor | Syntheric | syntheric.ai | Embed bubble |
| Lab Assistant | Syntheric | syntheric.ai | Embed bubble |
| Quiz Generator | n8n | n8n workflow | Build in n8n |
| Concept Summariser | n8n | n8n workflow | Build in n8n |
| Welcome Agent | n8n | n8n + Resend | Build in n8n |
| Profile Gap Detector | n8n | n8n workflow | Build in n8n |
| Churn Detector | n8n | n8n + Resend | Build in n8n |
| Progress Coach | n8n | n8n + Resend | Build in n8n |
| Win Celebrator | n8n | n8n + Resend | Build in n8n |
| Content QA Agent | n8n | n8n workflow | Build in n8n |
| SEO Writer | n8n | n8n workflow | Build in n8n |
| Outdated Content Flag | n8n | n8n workflow | Build in n8n |
| Forum Moderator | n8n | n8n workflow | Build in n8n |
| Unanswered Spotter | n8n | n8n workflow | Build in n8n |
| Weekly Digest Agent | n8n | n8n + Resend | Build in n8n |
| Course Builder AI | n8n | n8n workflow | Build in n8n |
| Review Summariser | n8n | n8n workflow | Build in n8n |
| Earnings Explainer | n8n | n8n workflow | Build in n8n |
| Support Triage | n8n | n8n + Resend | Build in n8n |
| Weekly Report Agent | n8n | n8n workflow | Build in n8n |
| Bug Report Classifier | n8n | n8n workflow | Build in n8n |

---

## Build Phases

### Phase 1 — Launch (build these first)
1. Learning Path Advisor — Syntheric embed
2. Lab Assistant — Syntheric embed
3. Platform Automation Agent — coded
4. Career Advisor Agent — coded
5. Churn Detector — n8n
6. Welcome Agent — n8n

### Phase 2 — Growth (after first paying users)
7. Progress Coach — n8n
8. Support Triage — n8n
9. Forum Moderator — n8n
10. Win Celebrator — n8n

### Phase 3 — Scale (after stable user base)
11. Quiz Generator — n8n
12. Concept Summariser — n8n
13. Content QA Agent — n8n
14. SEO Writer — n8n
15. Weekly Report Agent — n8n

### Phase 4 — Mature (when instructors are active)
16. Course Builder AI — n8n
17. Review Summariser — n8n
18. Earnings Explainer — n8n
19. Outdated Content Flag — n8n
20. Weekly Digest Agent — n8n
21. Unanswered Spotter — n8n
22. Bug Report Classifier — n8n
23. Profile Gap Detector — n8n

---

## Shared Context Store

All agents read from and write to the Supabase users table and agent_logs table.
No agent operates in isolation. The shared fields every agent uses:

- users.assigned_path — set by Learning Path Advisor
- users.goal — set by onboarding intake
- users.weekly_hours — set by onboarding intake
- users.onboarding_complete — gate for Welcome Agent
- lab_sessions.attempts — read by Lab Assistant, Churn Detector
- lab_sessions.last_active — primary churn signal
- lesson_completions — read by Progress Coach, Win Celebrator

---

## Anthropic API Model
All coded agents use: claude-sonnet-4-20250514
All n8n agents use: claude-haiku-4-5-20251001 for classification,
claude-sonnet-4-20250514 for generation.
Max tokens: 1000 for all agent calls unless specified otherwise.

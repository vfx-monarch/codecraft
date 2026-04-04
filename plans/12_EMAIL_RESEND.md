# 12 — Email (Resend)

## Setup
Install: resend
From address: hello@cybervault.io (verify domain in Resend dashboard)

## Email Templates

All templates are React Email components stored in /emails/ folder.
Install: @react-email/components react-email

### Template List
| Template ID | Trigger | Subject |
|-------------|---------|---------|
| welcome_day1 | Onboarding complete | Welcome to CyberVault — here's where to start |
| welcome_day3 | 3 days after signup | How's your first lab going? |
| welcome_day7_active | 7 days, has completions | You're making great progress |
| welcome_day7_inactive | 7 days, no completions | Still thinking about cybersecurity? |
| churn_nudge | Inactive 7+ days | Your path is waiting for you |
| progress_coach | 70-95% complete, idle | You're almost there — one more lesson |
| win_celebration | Certificate earned | You just earned your certificate |
| payment_failed | Stripe payment failed | Action needed — payment issue |
| course_approved | Course QA passed | Your course is live on CyberVault |
| course_issues | Course QA failed | Updates needed before your course goes live |
| unanswered_question | 48hr no reply | A learner needs your help |
| weekly_digest | Sunday 18:00 UTC | This week in CyberVault community |
| weekly_report | Monday 07:00 UTC | Your weekly platform report |
| support_confirmation | Support ticket submitted | We received your request |
| support_auto_response | Known issue category | Re: your support request |

---

## Resend Helper
```typescript
// /lib/resend/send.ts
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({
  to,
  templateId,
  data,
}: {
  to: string;
  templateId: string;
  data: Record<string, unknown>;
}) {
  const { EmailComponent, subject } = getTemplate(templateId, data);

  return await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to,
    subject,
    react: EmailComponent,
  });
}
```

---

## Example Template: win_celebration
```tsx
// /emails/win-celebration.tsx
import { Html, Body, Heading, Text, Button } from "@react-email/components";

export function WinCelebrationEmail({ name, achievement, certificateUrl }) {
  return (
    <Html>
      <Body>
        <Heading>Congratulations, {name}</Heading>
        <Text>You just completed {achievement}.</Text>
        <Text>Your certificate is ready to share on LinkedIn.</Text>
        <Button href={certificateUrl}>View Certificate</Button>
      </Body>
    </Html>
  );
}
```

---

## Unsubscribe
All marketing emails (weekly digest, churn nudge, progress coach) must
include an unsubscribe link. Store email preferences in Supabase:
Add column to users: email_marketing_opt_out boolean DEFAULT false
Resend handles transactional email compliance automatically.

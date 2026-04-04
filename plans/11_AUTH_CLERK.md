# 11 — Auth (Clerk)

## Setup
Install: @clerk/nextjs
Wrap root layout with <ClerkProvider>

## Roles
Three roles stored in Clerk publicMetadata:
- learner (default on signup)
- instructor (set manually by admin or via application flow)
- admin (set manually in Clerk dashboard)

## Middleware
File: /middleware.ts
```typescript
import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  publicRoutes: [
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
    "/api/health",
  ],
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$)|)", "/", "/(api|trpc)(.*)"],
};
```

## Role Check Helper
```typescript
// /lib/auth/getRole.ts
import { auth, clerkClient } from "@clerk/nextjs";

export async function getUserRole(): Promise<string> {
  const { userId } = auth();
  if (!userId) return "guest";
  const user = await clerkClient.users.getUser(userId);
  return (user.publicMetadata.role as string) ?? "learner";
}
```

## Clerk Webhook — Sync to Supabase
File: /app/api/webhooks/clerk/route.ts
On user.created event: insert row into Supabase users table
```typescript
case "user.created":
  await supabase.from("users").insert({
    id: event.data.id,
    email: event.data.email_addresses[0].email_address,
    full_name: `${event.data.first_name} ${event.data.last_name}`.trim(),
    avatar_url: event.data.image_url,
    role: "learner",
    subscription_status: "free",
  });
  break;
```

## After Sign-Up Redirect
Set NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding
This sends every new user through the Learning Path Advisor flow.

## Instructor Application Flow (Phase 2)
- Add "Become an Instructor" page
- User fills form (experience, LinkedIn, course idea)
- Admin reviews in Clerk dashboard and updates publicMetadata.role to "instructor"
- Resend email notifies user when approved

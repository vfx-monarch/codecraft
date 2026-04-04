import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Generate random 4-digit number
function generateRandomDigits(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// Generate username from first name + random digits
function generateUsername(firstName: string | null): string {
  const cleanName = (firstName || "user")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return `${cleanName}${generateRandomDigits()}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.text();
    
    // In production, verify the webhook signature with Clerk
    // const evt = Webhook.verify(body, signature, process.env.CLERK_WEBHOOK_SECRET);

    const evt = JSON.parse(body);
    const eventType = evt.type;

    const supabase = await createClient();

    switch (eventType) {
      case "user.created": {
        // Generate unique username
        const baseUsername = evt.data.first_name || "user";
        let username = generateUsername(baseUsername);
        
        // Check if username exists and regenerate if needed
        const { data: existingUser } = await supabase
          .from("users")
          .select("username")
          .eq("username", username)
          .single();
        
        if (existingUser) {
          username = generateUsername(baseUsername);
        }

        await supabase.from("users").insert({
          id: evt.data.id,
          email: evt.data.email_addresses[0]?.email_address || "",
          full_name: `${evt.data.first_name || ""} ${evt.data.last_name || ""}`.trim(),
          avatar_url: evt.data.image_url,
          username: username,
          role: "learner",
          subscription_status: "free",
          profile_public: true,
        });
        break;
      }

      case "user.updated": {
        // Get current username to preserve it
        const { data: currentUser } = await supabase
          .from("users")
          .select("username")
          .eq("id", evt.data.id)
          .single();

        await supabase
          .from("users")
          .update({
            email: evt.data.email_addresses[0]?.email_address || "",
            full_name: `${evt.data.first_name || ""} ${evt.data.last_name || ""}`.trim(),
            avatar_url: evt.data.image_url,
            // Only update username if it doesn't exist (for backward compatibility)
            ...(currentUser?.username ? {} : { username: generateUsername(evt.data.first_name) }),
          })
          .eq("id", evt.data.id);
        break;
      }

      case "user.deleted":
        await supabase.from("users").delete().eq("id", evt.data.id);
        break;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Clerk webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

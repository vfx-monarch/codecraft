import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature")!;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch {
      return new Response("Invalid signature", { status: 400 });
    }

    const supabase = await createClient();

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const customerId = session.customer as string;

        if (session.mode === "subscription") {
          await supabase
            .from("users")
            .update({
              subscription_status: "pro",
              stripe_customer_id: customerId,
            })
            .eq("id", userId);
        } else if (session.mode === "payment") {
          await supabase
            .from("users")
            .update({
              subscription_status: "lifetime",
              stripe_customer_id: customerId,
            })
            .eq("id", userId);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const { data: users } = await supabase
          .from("users")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .limit(1);

        if (users && users.length > 0) {
          await supabase
            .from("users")
            .update({ subscription_status: "free" })
            .eq("id", users[0].id);
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const { data: users } = await supabase
          .from("users")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .limit(1);

        if (users && users.length > 0) {
          const status = subscription.status === "active" ? "pro" : "free";
          await supabase
            .from("users")
            .update({ subscription_status: status })
            .eq("id", users[0].id);
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        // Send email notification (would integrate with Resend here)
        console.log("Payment failed for customer:", customerId);
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

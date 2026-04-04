import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    // Simple DB ping
    await supabase.from("users").select("id").limit(1);
    return NextResponse.json({ 
      status: "ok", 
      timestamp: new Date().toISOString() 
    });
  } catch {
    return NextResponse.json(
      { status: "error" }, 
      { status: 500 }
    );
  }
}

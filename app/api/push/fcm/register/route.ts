import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

    const body = await request.json();
    const token = typeof body.token === "string" ? body.token.trim() : "";
    const businessId = typeof body.businessId === "string" ? body.businessId : "";
    if (!token || token.length > 4096 || !businessId) {
      return NextResponse.json({ error: "A valid device token and business are required." }, { status: 400 });
    }

    const { data: business, error: businessError } = await supabase
      .from("businesses").select("id").eq("id", businessId).eq("owner_id", user.id).single();
    if (businessError || !business) return NextResponse.json({ error: "You do not manage this business." }, { status: 403 });

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) return NextResponse.json({ error: "Server is not configured." }, { status: 500 });
    const admin = createAdminClient(url, serviceKey, { auth: { persistSession: false } });
    const { error } = await admin.from("fcm_subscriptions").upsert({
      owner_id: user.id, business_id: businessId, fcm_token: token, platform: "android", updated_at: new Date().toISOString()
    }, { onConflict: "fcm_token" });
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("FCM registration error:", error);
    return NextResponse.json({ error: "Could not register this Android device." }, { status: 500 });
  }
}

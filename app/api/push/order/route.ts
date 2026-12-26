import { NextResponse } from "next/server";
import webpush from "web-push";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json();
    if (!orderId || typeof orderId !== "string") return NextResponse.json({ error: "Missing order ID" }, { status: 400 });
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!url || !key || !publicKey || !privateKey) return NextResponse.json({ skipped: true, reason: "Push is not configured" });
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:support@orderlink.app", publicKey, privateKey);
    const admin = createSupabaseClient(url, key, { auth: { persistSession: false } });
    const { data: order, error: orderError } = await admin.from("orders").select("id,business_id,customer_name,total").eq("id", orderId).single();
    if (orderError || !order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    const { data: subscriptions } = await admin.from("push_subscriptions").select("id,subscription").eq("business_id", order.business_id);
    const payload = JSON.stringify({ title: "New OrderLink order", body: order.customer_name + " placed a new order (" + Number(order.total).toFixed(2) + ").", url: "/dashboard/orders" });
    const results = await Promise.all((subscriptions || []).map(async (item) => {
      try { await webpush.sendNotification(item.subscription, payload); return true; }
      catch (error: any) { if (error?.statusCode === 404 || error?.statusCode === 410) await admin.from("push_subscriptions").delete().eq("id", item.id); return false; }
    }));
    return NextResponse.json({ sent: results.filter(Boolean).length });
  } catch (error) {
    console.error("Push notification error:", error);
    return NextResponse.json({ error: "Unable to send push notification" }, { status: 500 });
  }
}
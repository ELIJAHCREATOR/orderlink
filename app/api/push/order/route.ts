import { NextResponse } from "next/server";
import webpush from "web-push";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

function getFirebaseMessaging() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    const serviceAccount = JSON.parse(raw);
    const app = getApps().find(item => item.name === "orderlink-fcm") || initializeApp({
      credential: cert(serviceAccount),
      projectId: serviceAccount.project_id
    }, "orderlink-fcm");
    return getMessaging(app);
  } catch (error) {
    console.error("Firebase Admin configuration error:", error);
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json();
    if (!orderId || typeof orderId !== "string") return NextResponse.json({ error: "Missing order ID" }, { status: 400 });
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!url || !key) return NextResponse.json({ skipped: true, reason: "Notifications are not configured" });
    const admin = createSupabaseClient(url, key, { auth: { persistSession: false } });
    const { data: order, error: orderError } = await admin.from("orders").select("id,business_id,customer_name,total").eq("id", orderId).single();
    if (orderError || !order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const body = order.customer_name + " placed a new order (" + Number(order.total).toFixed(2) + ").";
    let webSent = 0;
    if (publicKey && privateKey) {
      webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:support@orderlink.app", publicKey, privateKey);
      const { data: subscriptions } = await admin.from("push_subscriptions").select("id,subscription").eq("business_id", order.business_id);
      const results = await Promise.all((subscriptions || []).map(async item => {
        try { await webpush.sendNotification(item.subscription, JSON.stringify({ title: "New OrderLink order", body, url: "/dashboard/orders" })); return true; }
        catch (error: any) { if (error?.statusCode === 404 || error?.statusCode === 410) await admin.from("push_subscriptions").delete().eq("id", item.id); return false; }
      }));
      webSent = results.filter(Boolean).length;
    }

    let fcmSent = 0;
    const messaging = getFirebaseMessaging();
    if (messaging) {
      const { data: devices } = await admin.from("fcm_subscriptions").select("id,fcm_token").eq("business_id", order.business_id);
      const tokens = (devices || []).map(item => item.fcm_token);
      if (tokens.length) {
        const result = await messaging.sendEachForMulticast({
          tokens,
          notification: { title: "New OrderLink order", body },
          data: { url: "/dashboard/orders", orderId: order.id }
        });
        fcmSent = result.successCount;
        const invalid = result.responses.flatMap((response, index) =>
          !response.success && ["messaging/registration-token-not-registered", "messaging/invalid-registration-token"].includes(response.error?.code || "")
            ? [devices![index].id] : []
        );
        if (invalid.length) await admin.from("fcm_subscriptions").delete().in("id", invalid);
      }
    }
    return NextResponse.json({ webSent, fcmSent });
  } catch (error) {
    console.error("Push notification error:", error);
    return NextResponse.json({ error: "Unable to send push notification" }, { status: 500 });
  }
}

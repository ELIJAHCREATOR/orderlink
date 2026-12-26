"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
function urlBase64ToUint8Array(value: string) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const raw = window.atob((value + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}
export default function PushNotifications({ businessId }: { businessId: string }) {
  const [state, setState] = useState<"idle" | "working" | "enabled" | "error">("idle");
  const [message, setMessage] = useState("");
  async function enable() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) { setState("error"); setMessage("Push notifications are not supported by this browser."); return; }
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!publicKey) { setState("error"); setMessage("Notifications are not configured yet. Please contact OrderLink support."); return; }
    setState("working"); setMessage("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Please allow notifications in your browser settings.");
      await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      const registration = await navigator.serviceWorker.ready;
      if (!registration.active) throw new Error("OrderLink notification service is still starting. Please wait a few seconds and try again.");
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource });
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in again, then enable notifications.");
      const { error } = await supabase.from("push_subscriptions").upsert({ owner_id: user.id, business_id: businessId, subscription: subscription.toJSON() }, { onConflict: "endpoint" });
      if (error) throw error;
      setState("enabled"); setMessage("Notifications are enabled on this device.");
    } catch (error) { setState("error"); setMessage(error instanceof Error ? error.message : "Could not enable notifications."); }
  }
  return <div className="mt-4 rounded-2xl border border-[#EDE3D8] bg-[#FFF9F0] p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-black">Order notifications</p><p className="mt-1 text-xs text-[#746B62]">Get an alert on this device when a new order arrives.</p></div><button onClick={enable} disabled={state === "working" || state === "enabled"} className="rounded-full bg-[#2D2925] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{state === "working" ? "Enabling..." : state === "enabled" ? "Enabled" : "Enable notifications"}</button></div>{message ? <p role="status" className={"mt-2 text-xs " + (state === "error" ? "text-red-700" : "text-green-700")}>{message}</p> : null}</div>;
}
"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

declare global {
  interface Window {
    OrderLinkAndroid?: { requestFcmToken: () => void };
  }
}

export default function PushNotifications({ businessId }: { businessId: string }) {
  const [state, setState] = useState<"idle" | "working" | "enabled" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const handleAndroidToken = async (event: Event) => {
      const token = (event as CustomEvent<string>).detail;
      if (!token) return;
      try {
        const response = await fetch("/api/push/fcm/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ token, businessId })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not register Android notifications.");
        setState("enabled");
        setMessage("Android notifications are enabled on this device.");
      } catch (error) {
        setState("error");
        setMessage(error instanceof Error ? error.message : "Could not register Android notifications.");
      }
    };
    window.addEventListener("orderlink-fcm-token", handleAndroidToken);
    return () => window.removeEventListener("orderlink-fcm-token", handleAndroidToken);
  }, [businessId]);

  async function enable() {
    setState("working");
    setMessage("");
    if (window.OrderLinkAndroid) {
      window.OrderLinkAndroid.requestFcmToken();
      setMessage("Connecting this Android device to OrderLink...");
      return;
    }
    if (!( "serviceWorker" in navigator) || !( "PushManager" in window) || !( "Notification" in window)) {
      setState("error");
      setMessage("Web push is not supported in this browser. Use the OrderLink Android app for native notifications.");
      return;
    }
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!publicKey) {
      setState("error");
      setMessage("Browser notifications are not configured. Please contact OrderLink support.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Please allow notifications in your browser settings.");
      await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      const registration = await navigator.serviceWorker.ready;
      if (!registration.active) throw new Error("OrderLink notification service is still starting. Please wait and try again.");
      const padding = "=".repeat((4 - publicKey.length % 4) % 4);
      const raw = window.atob((publicKey + padding).replace(/-/g, "+").replace(/_/g, "/"));
      const applicationServerKey = Uint8Array.from([...raw].map(char => char.charCodeAt(0)));
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in again, then enable notifications.");
      const { error } = await supabase.from("push_subscriptions").upsert({
        owner_id: user.id, business_id: businessId, subscription: subscription.toJSON()
      }, { onConflict: "endpoint" });
      if (error) throw error;
      setState("enabled");
      setMessage("Browser notifications are enabled on this device.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Could not enable notifications.");
    }
  }

  return <div className="mt-4 rounded-2xl border border-[#EDE3D8] bg-[#FFF9F0] p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm font-black">Order notifications</p><p className="mt-1 text-xs text-[#746B62]">Get an alert on this device when a new order arrives.</p></div>
      <button onClick={enable} disabled={state === "working" || state === "enabled"} className="rounded-full bg-[#2D2925] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">
        {state === "working" ? "Connecting..." : state === "enabled" ? "Enabled" : "Enable notifications"}
      </button>
    </div>
    {message ? <p role="status" className={"mt-2 text-xs " + (state === "error" ? "text-red-700" : "text-green-700")}>{message}</p> : null}
  </div>;
}

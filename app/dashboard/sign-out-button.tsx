"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }
  return <button onClick={signOut} className="rounded-full border border-[#E6DDD3] bg-white px-4 py-2 text-sm font-bold text-[#514940] hover:border-[#E96B2C]">Sign out</button>;
}

"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
      if (loginError) throw loginError;
      const next = searchParams.get("next");
      router.push(next?.startsWith("/") ? next : "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF9F0] px-5 py-10">
      <div className="mx-auto max-w-md">
        <Link href="/" className="text-2xl font-black tracking-tight">order<span className="text-[#E96B2C]">link</span></Link>
        <div className="mt-8 rounded-3xl border border-[#EDE3D8] bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">WELCOME BACK</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#25221F]">Sign in to OrderLink</h1>
          <p className="mt-2 text-sm text-[#746B62]">Manage your business and orders.</p>
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="block text-sm font-bold text-[#38332E]">Email address
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="you@example.com" />
            </label>
            <label className="block text-sm font-bold text-[#38332E]">Password
              <input required type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="Your password" />
            </label>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button disabled={loading} className="w-full rounded-full bg-[#E96B2C] px-5 py-3.5 text-sm font-black text-white hover:bg-[#D95D22] disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}</button>
          </form>
          <p className="mt-6 text-center text-sm text-[#746B62]">New to OrderLink? <Link href="/signup" className="font-bold text-[#D95D22]">Create an account</Link></p>
        </div>
        <p className="mt-5 text-center text-xs text-[#8A8178]"><Link href="/" className="hover:underline">← Back to OrderLink</Link></p>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AFRICAN_COUNTRIES, currencyForCountry } from "@/lib/currency";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [city, setCity] = useState("");
  const [serviceAreas, setServiceAreas] = useState("");
  const [businessType, setBusinessType] = useState("food");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();
      const { data, error: signupError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, business_name: businessName, phone, country, currency: currencyForCountry(country), city, service_areas: serviceAreas.split(",").map((area) => area.trim()).filter(Boolean), business_type: businessType },
          emailRedirectTo: window.location.origin + "/auth/callback?next=/dashboard",
        },
      });

      if (signupError) throw signupError;
      if (data.session) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setMessage("Your account has been created. Check your email to confirm your address, then sign in.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF9F0] px-5 py-10">
      <div className="mx-auto max-w-md">
        <Link href="/" className="text-2xl font-black tracking-tight">order<span className="text-[#E96B2C]">link</span></Link>
        <div className="mt-8 rounded-3xl border border-[#EDE3D8] bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">START SELLING ONLINE</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#25221F]">Create your business account</h1>
          <p className="mt-2 text-sm leading-6 text-[#746B62]">Set up your OrderLink account. You can manage your shop after signing in.</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="block text-sm font-bold text-[#38332E]">Your full name
              <input required value={fullName} onChange={e => setFullName(e.target.value)} autoComplete="name" className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="e.g. Ama Mensah" />
            </label>
            <label className="block text-sm font-bold text-[#38332E]">Business name
              <input required value={businessName} onChange={e => setBusinessName(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="e.g. Ama's Kitchen" />
            </label>
            <label className="block text-sm font-bold text-[#38332E]">Country
              <select required value={country} onChange={e => setCountry(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DDD3] bg-white px-4 py-3 font-normal outline-none focus:border-[#E96B2C]">
                {AFRICAN_COUNTRIES.map(([name, currency]) => <option key={name} value={name}>{name} ({currency})</option>)}
              </select>
              <span className="mt-1 block text-xs font-normal text-[#8A8178]">Your shop will automatically use {currencyForCountry(country)}.</span>
            </label>
            <label className="block text-sm font-bold text-[#38332E]">Business type
              <select required value={businessType} onChange={e => setBusinessType(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DDD3] bg-white px-4 py-3 font-normal outline-none focus:border-[#E96B2C]">
                <option value="food">Food & groceries (nearby customers)</option>
                <option value="products">Other products (sell nationwide)</option>
              </select>
            </label>
            <label className="block text-sm font-bold text-[#38332E]">Business city
              <input required value={city} onChange={e => setCity(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="e.g. Accra" />
            </label>
            <label className="block text-sm font-bold text-[#38332E]">Areas you deliver to
              <input value={serviceAreas} onChange={e => setServiceAreas(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="e.g. Osu, East Legon, Madina" />
              <span className="mt-1 block text-xs font-normal text-[#8A8178]">Separate areas with commas. Leave blank if you only serve your city.</span>
            </label>
            <label className="block text-sm font-bold text-[#38332E]">WhatsApp number
              <input required value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="Include country code" />
            </label>
            <label className="block text-sm font-bold text-[#38332E]">Email address
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="you@example.com" />
            </label>
            <label className="block text-sm font-bold text-[#38332E]">Password
              <input required type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" placeholder="At least 6 characters" />
            </label>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p>}
            <button disabled={loading} className="w-full rounded-full bg-[#E96B2C] px-5 py-3.5 text-sm font-black text-white hover:bg-[#D95D22] disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button>
          </form>
          <p className="mt-6 text-center text-sm text-[#746B62]">Already have an account? <Link href="/login" className="font-bold text-[#D95D22]">Sign in</Link></p>
        </div>
        <p className="mt-5 text-center text-xs text-[#8A8178]"><Link href="/" className="hover:underline">← Back to OrderLink</Link></p>
      </div>
    </main>
  );
}

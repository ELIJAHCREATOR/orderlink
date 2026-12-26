import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";
import LocationSettings from "./location-settings";
import PushNotifications from "@/components/push-notifications";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();

  const { data: businesses, error } = await supabase
    .from("businesses")
    .select("id,name,slug,phone,country,currency,city,service_areas,business_type,created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true });

  return (
    <main className="min-h-screen bg-[#FFF9F0]">
      <header className="border-b border-[#EDE3D8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-black tracking-tight">order<span className="text-[#E96B2C]">link</span></Link>
          <div className="flex items-center gap-3">{profile?.role === "admin" ? <Link href="/admin" className="rounded-full bg-[#2D2925] px-4 py-2.5 text-sm font-bold text-white">Admin centre ↗</Link> : null}<SignOutButton /></div>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-8 sm:py-10">
        <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">BUSINESS WORKSPACE</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#25221F] sm:text-4xl">Your business workspace</h1>
        <p className="mt-2 text-sm text-[#746B62]">{user.email}</p>

        <div className="mt-8 overflow-hidden rounded-3xl border border-[#EDE3D8] bg-white shadow-sm">
          <div className="border-b border-[#F1E9E1] bg-gradient-to-r from-[#FFF1E6] to-white px-6 py-5">
            <p className="text-xs font-black tracking-[.16em] text-[#D95D22]">YOUR STORE</p>
            <h2 className="mt-1 text-xl font-black text-[#25221F]">Business details</h2>
          </div>
          <div className="p-6">
            {error ? (
              <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                <p className="font-semibold">We found a problem loading your business record.</p>
                <p className="mt-1">Error code: {error.code || "Not provided"}</p>
                <p className="mt-1 break-words">Message: {error.message}</p>
                {error.details ? <p className="mt-1 break-words">Details: {error.details}</p> : null}
                {error.hint ? <p className="mt-1 break-words">Hint: {error.hint}</p> : null}
              </div>
            ) : businesses?.length ? (
              <div className="mt-4 space-y-3">
                {businesses.map((business) => (
                  <div key={business.id} className="rounded-2xl border border-[#EDE3D8] p-4">
                    <h3 className="font-black">{business.name}</h3>
                    <p className="mt-1 text-sm text-[#746B62]">{business.phone || "No phone number added"}</p><p className="mt-1 text-xs font-semibold text-[#8B8177]">{business.country || "Country not set"} · {business.currency || "NGN"}</p>
                    <a href={(process.env.NEXT_PUBLIC_SITE_URL || "https://orderlink-jdw2.onrender.com") + "/" + business.slug} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-bold text-[#073B20] hover:bg-[#1FBD5B]">Open your shop ↗</a>
                    <p className="mt-2 break-all text-xs text-[#8B8177]">{(process.env.NEXT_PUBLIC_SITE_URL || "https://orderlink-jdw2.onrender.com") + "/" + business.slug}</p>
                    <LocationSettings businessId={business.id} country={business.country || ""} city={business.city || ""} serviceAreas={business.service_areas || []} businessType={business.business_type || "products"} />
                    <PushNotifications businessId={business.id} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#746B62]">Your account is signed in, but no business record is linked to this account yet.</p>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link href="/dashboard/products" className="group rounded-3xl border border-[#EDE3D8] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#E96B2C] hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF1E6] text-xl">🛍️</div>
            <h2 className="font-black text-[#25221F]">Products <span className="text-[#E96B2C]">→</span></h2>
            <p className="mt-2 text-sm leading-6 text-[#746B62]">Add products, set prices, update photos and manage availability.</p>
          </Link>
          <Link href="/dashboard/orders" className="rounded-3xl border border-[#EDE3D8] bg-white p-6 transition hover:border-[#E96B2C]">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F9EE] text-xl">📦</div>
            <h2 className="font-black text-[#25221F]">Orders <span className="text-[#E96B2C]">→</span></h2>
            <p className="mt-2 text-sm leading-6 text-[#746B62]">View customer orders, contact buyers and update order status.</p>
          </Link>
        </div>
      </section>
    </main>
  );
}

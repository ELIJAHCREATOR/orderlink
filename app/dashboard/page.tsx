import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: businesses, error } = await supabase
    .from("businesses")
    .select("id,name,slug,phone,created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true });

  return (
    <main className="min-h-screen bg-[#FFF9F0]">
      <header className="border-b border-[#EDE3D8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-black tracking-tight">order<span className="text-[#E96B2C]">link</span></Link>
          <SignOutButton />
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">BUSINESS WORKSPACE</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#25221F]">Welcome back</h1>
        <p className="mt-2 text-sm text-[#746B62]">{user.email}</p>

        <div className="mt-8 rounded-3xl border border-[#EDE3D8] bg-white p-6">
          <h2 className="text-xl font-black text-[#25221F]">Your business</h2>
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
                  <p className="mt-1 text-sm text-[#746B62]">{business.phone || "No phone number added"}</p>
                  <p className="mt-2 break-all text-sm font-semibold text-[#D95D22]">Your shop link: {process.env.NEXT_PUBLIC_SITE_URL || "https://orderlink-jdw2.onrender.com"}/{business.slug}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#746B62]">Your account is signed in, but no business record is linked to this account yet.</p>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link href="/dashboard/products" className="rounded-3xl border border-[#EDE3D8] bg-white p-6 transition hover:border-[#E96B2C]">
            <h2 className="font-black text-[#25221F]">Products <span className="text-[#E96B2C]">→</span></h2>
            <p className="mt-2 text-sm leading-6 text-[#746B62]">Add products, set prices, update photos and manage availability.</p>
          </Link>
          <Link href="/dashboard/orders" className="rounded-3xl border border-[#EDE3D8] bg-white p-6 transition hover:border-[#E96B2C]">
            <h2 className="font-black text-[#25221F]">Orders <span className="text-[#E96B2C]">→</span></h2>
            <p className="mt-2 text-sm leading-6 text-[#746B62]">View customer orders, contact buyers and update order status.</p>
          </Link>
        </div>
      </section>
    </main>
  );
}

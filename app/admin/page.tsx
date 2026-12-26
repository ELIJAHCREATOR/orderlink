import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("role").eq("id", user.id).single();

  if (profileError || profile?.role !== "admin") redirect("/dashboard");

  const [businessResult, profileResult, orderResult] = await Promise.all([
    supabase.from("businesses").select("id,name,slug,phone,created_at").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id,full_name,phone,role,created_at").order("created_at", { ascending: false }),
    supabase.from("orders").select("id,business_id,customer_name,customer_phone,total,status,created_at").order("created_at", { ascending: false }).limit(50),
  ]);

  const businesses = businessResult.data || [];
  const profiles = profileResult.data || [];
  const orders = orderResult.data || [];
  const money = (value: number) => "₦" + Number(value).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const businessNames = new Map(businesses.map((b) => [b.id, b.name]));

  return (
    <main className="min-h-screen bg-[#FFF9F0] text-[#25221F]">
      <header className="border-b border-[#EDE3D8] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-black">order<span className="text-[#E96B2C]">link</span></Link>
          <div className="flex items-center gap-3"><span className="rounded-full bg-[#FFF1E6] px-3 py-2 text-xs font-black text-[#B65325]">PLATFORM ADMIN</span><Link href="/dashboard" className="text-sm font-bold">Business dashboard</Link></div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-8 sm:py-10">
        <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">ORDERLINK CONTROL CENTRE</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Platform overview</h1>
        <p className="mt-2 text-sm text-[#746B62]">Signed in as {user.email}. Monitor businesses, accounts and customer orders.</p>
        {(businessResult.error || profileResult.error || orderResult.error) ? <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">Some platform data could not be loaded. Check that the Admin SQL setup has been run in Supabase.</p> : null}
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-[#EDE3D8] bg-white p-6"><p className="text-sm font-bold text-[#746B62]">Businesses</p><p className="mt-2 text-3xl font-black">{businesses.length}</p></div>
          <div className="rounded-3xl border border-[#EDE3D8] bg-white p-6"><p className="text-sm font-bold text-[#746B62]">Registered accounts</p><p className="mt-2 text-3xl font-black">{profiles.length}</p></div>
          <div className="rounded-3xl border border-[#EDE3D8] bg-white p-6"><p className="text-sm font-bold text-[#746B62]">Recent orders</p><p className="mt-2 text-3xl font-black">{orders.length}</p><p className="mt-1 text-xs text-[#8B8177]">Latest 50 orders</p></div>
        </div>

        <section className="mt-8 rounded-3xl border border-[#EDE3D8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Businesses</h2><span className="text-xs font-bold text-[#8B8177]">{businesses.length} total</span></div>
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead><tr className="border-b text-xs text-[#8B8177]"><th className="py-3 pr-4">Business</th><th className="py-3 pr-4">Phone</th><th className="py-3 pr-4">Store link</th><th className="py-3">Joined</th></tr></thead><tbody>{businesses.map((b) => <tr key={b.id} className="border-b border-[#F1E9E1]"><td className="py-3 pr-4 font-bold">{b.name}</td><td className="py-3 pr-4">{b.phone || "—"}</td><td className="py-3 pr-4"><a className="font-bold text-[#B65325]" href={"/" + b.slug} target="_blank" rel="noreferrer">Open shop ↗</a></td><td className="py-3">{new Date(b.created_at).toLocaleDateString()}</td></tr>)}</tbody></table>{businesses.length === 0 ? <p className="py-5 text-sm text-[#746B62]">No businesses registered yet.</p> : null}</div>
        </section>

        <section className="mt-6 rounded-3xl border border-[#EDE3D8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">User accounts</h2><span className="text-xs font-bold text-[#8B8177]">{profiles.length} total</span></div>
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b text-xs text-[#8B8177]"><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Phone</th><th className="py-3 pr-4">Role</th><th className="py-3">Joined</th></tr></thead><tbody>{profiles.map((p) => <tr key={p.id} className="border-b border-[#F1E9E1]"><td className="py-3 pr-4 font-bold">{p.full_name || "Unnamed user"}</td><td className="py-3 pr-4">{p.phone || "—"}</td><td className="py-3 pr-4"><span className="rounded-full bg-[#FFF1E6] px-2.5 py-1 text-xs font-bold">{p.role}</span></td><td className="py-3">{p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}</td></tr>)}</tbody></table></div>
        </section>

        <section className="mt-6 rounded-3xl border border-[#EDE3D8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Recent orders</h2><span className="text-xs font-bold text-[#8B8177]">Latest {orders.length}</span></div>
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr className="border-b text-xs text-[#8B8177]"><th className="py-3 pr-4">Customer</th><th className="py-3 pr-4">Business</th><th className="py-3 pr-4">Total</th><th className="py-3 pr-4">Status</th><th className="py-3">Date</th></tr></thead><tbody>{orders.map((o) => <tr key={o.id} className="border-b border-[#F1E9E1]"><td className="py-3 pr-4"><p className="font-bold">{o.customer_name}</p><p className="text-xs text-[#8B8177]">{o.customer_phone}</p></td><td className="py-3 pr-4">{businessNames.get(o.business_id) || "Business"}</td><td className="py-3 pr-4 font-bold">{money(o.total)}</td><td className="py-3 pr-4 capitalize">{o.status}</td><td className="py-3">{new Date(o.created_at).toLocaleDateString()}</td></tr>)}</tbody></table>{orders.length === 0 ? <p className="py-5 text-sm text-[#746B62]">No orders yet.</p> : null}</div>
        </section>
      </section>
    </main>
  );
}

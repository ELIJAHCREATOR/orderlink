import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OrdersManager from "./orders-manager";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: businesses, error: businessError } = await supabase
    .from("businesses").select("id,name,currency").eq("owner_id", user.id).order("created_at", { ascending: true });
  const business = businesses?.[0];
  let orders: any[] = [];
  let orderError = businessError?.message || "";

  if (business) {
    const result = await supabase.from("orders")
      .select("id,customer_name,customer_phone,delivery_address,items,total,status,created_at")
      .eq("business_id", business.id).order("created_at", { ascending: false });
    orders = result.data || [];
    orderError = result.error?.message || "";
  }

  return <main className="min-h-screen bg-[#FFF9F0]">
    <header className="border-b border-[#EDE3D8] bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
      <Link href="/dashboard" className="text-2xl font-black tracking-tight">order<span className="text-[#E96B2C]">link</span></Link>
      <Link href="/dashboard" className="text-sm font-bold text-[#746B62]">Back to dashboard</Link>
    </div></header>
    <section className="mx-auto max-w-5xl px-5 py-9">
      <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">STORE MANAGEMENT</p>
      <h1 className="mt-2 text-3xl font-black text-[#25221F]">Customer orders</h1>
      <p className="mt-2 text-sm text-[#746B62]">Review incoming orders and update their progress.</p>
      {!business ? <p className="mt-6 rounded-xl bg-white p-4 text-sm text-[#746B62]">No business is linked to this account yet.</p>
        : orderError ? <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Could not load orders: {orderError}</p>
        : <div className="mt-7"><OrdersManager initialOrders={orders} currency={business.currency || "NGN"}/></div>}
    </section>
  </main>;
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProductsManager from "./products-manager";

export default async function ProductsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: businesses, error: businessError } = await supabase
    .from("businesses")
    .select("id,name,currency")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true });

  const business = businesses?.[0];
  let products: any[] = [];
  let productError = "";

  if (business) {
    const result = await supabase
      .from("products")
      .select("id,name,description,price,image_url,category,is_available,created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false });
    products = result.data || [];
    productError = result.error?.message || "";
  }

  return (
    <main className="min-h-screen bg-[#FFF9F0]">
      <header className="border-b border-[#EDE3D8] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link href="/dashboard" className="text-2xl font-black tracking-tight">order<span className="text-[#E96B2C]">link</span></Link>
          <Link href="/dashboard" className="text-sm font-bold text-[#746B62] hover:text-[#E96B2C]">Back to dashboard</Link>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-5 py-9">
        <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">STORE MANAGEMENT</p>
        <h1 className="mt-2 text-3xl font-black text-[#25221F]">Products</h1>
        <p className="mt-2 text-sm text-[#746B62]">Add and manage the items customers can order from your shop.</p>

        {businessError ? (
          <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Could not load your business: {businessError.message}</p>
        ) : !business ? (
          <p className="mt-6 rounded-xl bg-white p-4 text-sm text-[#746B62]">No business is linked to this account yet.</p>
        ) : (
          <div className="mt-7">
            <div className="mb-5 rounded-2xl border border-[#EDE3D8] bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#8B8177]">Managing products for</p>
              <p className="mt-1 text-lg font-black text-[#25221F]">{business.name}</p>
            </div>
            {productError ? <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Products database permission issue: {productError}</p> : null}
            <ProductsManager businessId={business.id} currency={business.currency || "NGN"} initialProducts={products} />
          </div>
        )}
      </section>
    </main>
  );
}

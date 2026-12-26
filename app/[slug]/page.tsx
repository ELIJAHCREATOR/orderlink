import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Storefront from "./storefront";

export const dynamic = "force-dynamic";

export default async function BusinessStorefront({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .select("id,name,slug,phone,whatsapp_number,description,address,country,currency")
    .eq("slug", slug)
    .maybeSingle();

  if (businessError || !business) notFound();

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id,name,description,price,image_url,category,is_available")
    .eq("business_id", business.id)
    .eq("is_available", true)
    .order("created_at", { ascending: false });

  return <Storefront business={business} products={products || []} loadError={productsError?.message || ""} />;
}

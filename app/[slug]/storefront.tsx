"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Minus, Plus, ShoppingBag, Store, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Business = {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  whatsapp_number: string | null;
  description: string | null;
  address: string | null;
  country: string | null;
  currency: string;
};
type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
};

const money = (amount: number, currency: string) => new Intl.NumberFormat(undefined, { style: "currency", currency: currency || "NGN", maximumFractionDigits: 2 }).format(Number(amount) || 0);

export default function Storefront({ business, products, loadError }: { business: Business; products: Product[]; loadError: string }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [category, setCategory] = useState("All");
  const [showCart, setShowCart] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map(p => p.category?.trim()).filter((v): v is string => Boolean(v))))], [products]);
  const visibleProducts = useMemo(() => category === "All" ? products : products.filter(p => p.category?.trim() === category), [category, products]);
  const cartItems = products.filter(p => (cart[p.id] || 0) > 0);
  const totalItems = Object.values(cart).reduce((sum, count) => sum + count, 0);
  const total = cartItems.reduce((sum, p) => sum + Number(p.price) * cart[p.id], 0);

  function changeQuantity(id: string, amount: number) {
    setCart(current => {
      const next = { ...current, [id]: Math.max(0, (current[id] || 0) + amount) };
      if (!next[id]) delete next[id];
      return next;
    });
  }

  async function checkout() {
    if (!customerName.trim() || !phone.trim() || !address.trim() || cartItems.length === 0 || submitting) return;
    setSubmitting(true);
    setCheckoutError("");
    const lines = cartItems.map(p => "- " + p.name + " x" + cart[p.id] + " — " + money(Number(p.price) * cart[p.id], business.currency)).join("\n");
    const message = "Hello " + business.name + "! I'd like to place an order:\n\n" + lines + "\n\nTotal: " + money(total, business.currency) + "\nName: " + customerName.trim() + "\nPhone: " + phone.trim() + "\nDelivery address / pickup: " + address.trim();
    const rawDestination = (business.whatsapp_number || business.phone || "").trim();
    let destination = rawDestination.replace(/[^0-9]/g, "");
    if (destination.startsWith("00")) destination = destination.slice(2);
    if (destination.startsWith("0") || destination.length < 8 || destination.length > 15) {
      setCheckoutError("This shop has not set a valid WhatsApp number with country code. Please contact the business owner.");
      setSubmitting(false);
      return;
    }
    const url = "https://wa.me/" + destination + "?text=" + encodeURIComponent(message);
    try {
      const supabase = createClient();
      const { data: savedOrder, error } = await supabase.from("orders").insert({
        business_id: business.id,
        customer_name: customerName.trim(),
        customer_phone: phone.trim(),
        delivery_address: address.trim(),
        items: cartItems.map(p => ({ product_id: p.id, name: p.name, quantity: cart[p.id], unit_price: Number(p.price), line_total: Number(p.price) * cart[p.id] })),
        total,
        status: "pending"
      }).select("id").single();
      if (error) throw error;
      // Send a best-effort push alert to the shop owner; checkout still proceeds if push is unavailable.
      if (savedOrder?.id) void fetch("/api/push/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: savedOrder.id }) }).catch(() => undefined);
      window.location.href = url;
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : "We couldn't save your order. Please try again.");
      setSubmitting(false);
    }
  }

  return <main className="min-h-screen bg-[#FFF9F0] text-[#25221F]">
    <div className="bg-[#2D2925] px-4 py-2 text-center text-xs font-semibold tracking-wide text-white">SHOP LOCAL WITH ORDERLINK</div>
    <header className="sticky top-0 z-30 border-b border-[#EDE3D8] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">
        <a href="/" className="flex items-center gap-2 text-xl font-black tracking-tight"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E96B2C] text-white"><Store size={19}/></span>{business.name}</a>
        <button onClick={() => setShowCart(true)} className="relative flex items-center gap-2 rounded-full bg-[#2D2925] px-4 py-2.5 text-sm font-bold text-white"><ShoppingBag size={17}/> <span className="hidden sm:inline">Your order</span><span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E96B2C] px-1 text-[11px]">{totalItems}</span></button>
      </div>
    </header>

    <section className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:pb-12 sm:pt-14">
      <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">WELCOME TO OUR STORE</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">{business.name}</h1>
      {business.description ? <p className="mt-3 max-w-2xl text-sm leading-6 text-[#746B62] sm:text-base">{business.description}</p> : <p className="mt-3 text-sm text-[#746B62]">Browse our products and place your order directly with us.</p>}
      {business.address ? <p className="mt-3 text-xs font-semibold text-[#8B8177]">{business.address}</p> : null}
    </section>

    <section className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">OUR PRODUCTS</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Browse the shop</h2></div>
          <span className="rounded-full bg-[#FFF3E9] px-3 py-2 text-xs font-bold text-[#B65325]">{products.length} available {products.length === 1 ? "item" : "items"}</span>
        </div>
        {categories.length > 1 ? <div className="mt-6 flex gap-2 overflow-x-auto pb-2">{categories.map(item => <button key={item} onClick={() => setCategory(item)} className={"whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold " + (category === item ? "bg-[#2D2925] text-white" : "bg-[#FFF9F0] text-[#746B62]")}>{item}</button>)}</div> : null}
        {loadError ? <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Some products could not be loaded. Please try again later.</p> : null}
        {visibleProducts.length === 0 ? <div className="mt-7 rounded-3xl border border-dashed border-[#DCCFC2] bg-[#FFF9F0] px-6 py-14 text-center"><ShoppingBag className="mx-auto text-[#E96B2C]" size={32}/><h3 className="mt-4 text-lg font-black">No products available yet</h3><p className="mt-2 text-sm text-[#746B62]">Please check back soon.</p></div> : <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {visibleProducts.map(product => <article key={product.id} className="overflow-hidden rounded-3xl border border-[#EDE3D8] bg-white transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex aspect-square items-center justify-center overflow-hidden bg-[#F7EFE6]">{product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" className="h-full w-full object-cover"/> : <div className="text-5xl">🛍️</div>}</div>
            <div className="p-3.5 sm:p-4">
              {product.category ? <p className="text-[10px] font-black uppercase tracking-widest text-[#E96B2C]">{product.category}</p> : null}
              <h3 className="mt-1 text-sm font-black sm:text-base">{product.name}</h3>
              {product.description ? <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#746B62]">{product.description}</p> : null}
              <div className="mt-3 flex items-center justify-between gap-2"><span className="text-sm font-black sm:text-base">{money(Number(product.price), business.currency)}</span><button onClick={() => changeQuantity(product.id, 1)} aria-label={"Add " + product.name} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E96B2C] text-white"><Plus size={17}/></button></div>
              {cart[product.id] ? <p className="mt-2 text-xs font-bold text-[#E96B2C]">{cart[product.id]} in your order</p> : null}
            </div>
          </article>)}
        </div>}
      </div>
    </section>

    <footer className="border-t border-[#EDE3D8] px-5 py-7"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 text-xs text-[#8B8177]"><a href="/" className="flex items-center gap-1 font-black text-[#25221F]"><ArrowLeft size={14}/> OrderLink</a><span>Local businesses. One simple link.</span></div></footer>

    {showCart ? <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={() => setShowCart(false)}><div className="flex h-full w-full max-w-md flex-col bg-[#FFF9F0] shadow-2xl" onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between border-b border-[#EDE3D8] bg-white p-5"><div><p className="text-xs font-bold uppercase tracking-widest text-[#E96B2C]">{business.name}</p><h2 className="text-xl font-black">Your order</h2></div><button onClick={() => setShowCart(false)} className="rounded-full bg-[#FFF9F0] p-2" aria-label="Close cart"><X size={19}/></button></div>
      <div className="flex-1 overflow-y-auto p-5">{cartItems.length === 0 ? <div className="py-16 text-center"><ShoppingBag className="mx-auto text-[#E96B2C]" size={35}/><p className="mt-4 font-black">Your order is empty</p><p className="mt-1 text-sm text-[#746B62]">Add something from the shop.</p></div> : <div className="space-y-4">{cartItems.map(item => <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-[#EDE3D8] bg-white p-3">{item.image_url ? <img src={item.image_url} alt="" className="h-14 w-14 rounded-xl object-cover"/> : <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F7EFE6] text-2xl">🛍️</span>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-black">{item.name}</p><p className="text-xs text-[#746B62]">{money(Number(item.price), business.currency)}</p></div><div className="flex items-center gap-2"><button onClick={() => changeQuantity(item.id, -1)} className="rounded-full border border-[#EDE3D8] p-1.5"><Minus size={13}/></button><span className="w-4 text-center text-sm font-bold">{cart[item.id]}</span><button onClick={() => changeQuantity(item.id, 1)} className="rounded-full bg-[#E96B2C] p-1.5 text-white"><Plus size={13}/></button></div></div>)}</div>}
        {cartItems.length > 0 ? <div className="mt-6 border-t border-[#EDE3D8] pt-4"><div className="flex justify-between text-sm font-bold"><span>Subtotal</span><span>{money(total, business.currency)}</span></div><p className="mt-1 text-xs text-[#746B62]">Delivery fee, if any, is confirmed by the business.</p><div className="mt-6 space-y-3"><p className="text-sm font-black">Your details</p><input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Your name" className="w-full rounded-xl border border-[#E6DDD3] bg-white px-4 py-3 text-sm outline-none focus:border-[#E96B2C]"/><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="WhatsApp / phone number" className="w-full rounded-xl border border-[#E6DDD3] bg-white px-4 py-3 text-sm outline-none focus:border-[#E96B2C]"/><textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="Delivery address or pickup instructions" rows={3} className="w-full resize-none rounded-xl border border-[#E6DDD3] bg-white px-4 py-3 text-sm outline-none focus:border-[#E96B2C]"/></div></div> : null}
      </div>
      {cartItems.length > 0 ? <div className="border-t border-[#EDE3D8] bg-white p-5">{checkoutError ? <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{checkoutError}</p> : null}<button onClick={checkout} disabled={!customerName.trim() || !phone.trim() || !address.trim() || submitting} className="w-full rounded-full bg-[#25D366] py-4 text-sm font-black text-[#073B20] shadow-sm transition hover:bg-[#1FBD5B] disabled:cursor-not-allowed disabled:opacity-40">{submitting ? "Saving your order..." : "Continue to WhatsApp · " + money(total, business.currency)}</button><p className="mt-2 text-center text-[11px] text-[#746B62]">Your order is saved and opens in WhatsApp for confirmation.</p></div> : null}
    </div></div> : null}
  </main>;
}

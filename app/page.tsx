"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ShoppingBag, Store, Search, Plus, Minus, X, CheckCircle2, Menu, Bike, Download } from "lucide-react";

const products = [
  { id: 1, name: "Jollof rice & chicken", description: "Smoky party jollof with grilled chicken", price: 4500, category: "Meals", emoji: "🍛", color: "bg-orange-100" },
  { id: 2, name: "Beef burger", description: "Juicy beef, fresh lettuce and house sauce", price: 3800, category: "Meals", emoji: "🍔", color: "bg-amber-100" },
  { id: 3, name: "Fresh fruit bowl", description: "A colourful mix of seasonal fruits", price: 2500, category: "Fresh", emoji: "🍉", color: "bg-rose-100" },
  { id: 4, name: "Chicken shawarma", description: "Chicken, crunchy vegetables and creamy sauce", price: 3200, category: "Meals", emoji: "🌯", color: "bg-yellow-100" },
  { id: 5, name: "Chilled zobo", description: "Homemade hibiscus drink with ginger", price: 1000, category: "Drinks", emoji: "🥤", color: "bg-purple-100" },
  { id: 6, name: "Chocolate cake", description: "Soft chocolate cake, baked fresh today", price: 2200, category: "Treats", emoji: "🍰", color: "bg-pink-100" }
];
const money = (amount: number) => "₦" + amount.toLocaleString("en-NG");

export default function Home() {
  const [cart, setCart] = useState<Record<number, number>>({});
  const [category, setCategory] = useState("All");
  const [showCart, setShowCart] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [isNativeApp, setIsNativeApp] = useState(false);

  useEffect(() => {
    setIsNativeApp(typeof window !== "undefined" && Boolean((window as Window & { OrderLinkAndroid?: unknown }).OrderLinkAndroid));
  }, []);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const visibleProducts = useMemo(() => category === "All" ? products : products.filter(p => p.category === category), [category]);
  const cartItems = products.filter(p => cart[p.id]);
  const totalItems = Object.values(cart).reduce((sum, n) => sum + n, 0);
  const total = cartItems.reduce((sum, p) => sum + p.price * cart[p.id], 0);

  function quantity(id: number, change: number) {
    setCart(current => {
      const next = { ...current, [id]: Math.max(0, (current[id] || 0) + change) };
      if (!next[id]) delete next[id];
      return next;
    });
  }

  function checkout() {
    if (!customerName.trim() || !phone.trim() || !address.trim() || !cartItems.length) return;
    const lines = cartItems.map(p => `- ${p.name} x${cart[p.id]} — ${money(p.price * cart[p.id])}`).join("\n");
    const message = `Hello Ama's Kitchen! I'd like to order:\n\n${lines}\n\nTotal: ${money(total)}\nName: ${customerName}\nPhone: ${phone}\nDelivery address: ${address}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
  }

  return <main className="min-h-screen overflow-hidden">
    <div className="bg-[#2D2925] px-4 py-2 text-center text-xs font-medium tracking-wide text-white">A simple online shop for your neighbourhood</div>
    <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <a href="#" className="flex items-center gap-2.5"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange text-white"><ShoppingBag size={21}/></span><span className="text-xl font-black tracking-tight">order<span className="text-orange">link</span></span></a>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-[#625B54] md:flex"><a href="/explore" className="hover:text-orange">Find nearby shops</a><a href="#shop" className="hover:text-orange">Demo shop</a><a href="#how" className="hover:text-orange">How it works</a><a href="#business" className="hover:text-orange">For businesses</a></nav>
        <div className="flex items-center gap-2"><button onClick={() => setShowCart(true)} className="relative flex items-center gap-2 rounded-full bg-[#2D2925] px-4 py-2.5 text-sm font-bold text-white hover:bg-orange"><ShoppingBag size={17}/><span className="hidden sm:inline">Your order</span><span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange px-1 text-[11px]">{totalItems}</span></button><button className="rounded-full p-2 md:hidden" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu"><Menu size={21}/></button></div>
      </div>
      {mobileMenu && <div className="border-t border-line px-5 py-4 text-sm font-semibold"><a className="block py-2" href="/explore">Find nearby shops</a><a className="block py-2" href="#shop">Demo shop</a><a className="block py-2" href="#how">How it works</a><a className="block py-2" href="#business">For businesses</a></div>}
    </header>

    <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 md:grid-cols-[1.05fr_.95fr] md:px-8 md:pb-24 md:pt-20">
      <div><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#F5D8C5] bg-white px-3.5 py-2 text-xs font-bold text-[#D95D22]"><span className="h-2 w-2 rounded-full bg-orange"/> YOUR NEIGHBOURHOOD, DELIVERED</div>
        <h1 className="max-w-2xl text-5xl font-black leading-[1.04] tracking-[-.055em] sm:text-6xl lg:text-7xl">Good food.<br/><span className="text-orange">Great local</span><br/>businesses.</h1>
        <p className="mt-6 max-w-lg text-base leading-7 text-muted sm:text-lg">Discover what your neighbourhood has to offer. Order from local businesses in a few taps, then confirm your order directly on WhatsApp.</p>
        <div className="mt-8 flex flex-wrap gap-3"><a href="#shop" className="inline-flex items-center gap-2 rounded-full bg-orange px-6 py-3.5 text-sm font-bold text-white shadow-soft hover:bg-[#D95D22]">Explore the shop <ArrowRight size={17}/></a><a href="/explore" className="rounded-full border border-line bg-white px-6 py-3.5 text-sm font-bold">Find shops</a>{!isNativeApp && <a href="https://github.com/ELIJAHCREATOR/orderlink/releases/download/orderlink-android/app-debug.apk" className="inline-flex items-center gap-2 rounded-full border border-[#F5D8C5] bg-white px-6 py-3.5 text-sm font-bold text-[#D95D22]"><Download size={17}/> Download Android app</a>}<a href="#business" className="rounded-full border border-line bg-white px-6 py-3.5 text-sm font-bold">I'm a business owner</a></div>
        <div className="mt-10 flex flex-wrap gap-5 text-xs font-semibold text-muted"><span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-orange"/> Easy ordering</span><span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-orange"/> Local sellers</span><span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-orange"/> WhatsApp checkout</span></div>
      </div>
      <div className="relative mx-auto w-full max-w-lg"><div className="absolute -right-4 -top-5 h-28 w-28 rounded-full bg-[#FCE5D5]"/><div className="absolute -bottom-5 -left-4 h-24 w-24 rounded-full bg-[#F7E9B8]"/><div className="relative grid grid-cols-2 gap-3 rounded-[2rem] bg-[#F3EBDD] p-4 sm:gap-4 sm:p-5">
        <div className="col-span-2 flex items-center justify-between rounded-2xl bg-white p-4"><div><p className="text-xs font-semibold text-muted">TODAY'S PICK</p><p className="mt-1 text-lg font-black">Made around you</p></div><span className="rounded-full bg-[#FFF0E5] px-3 py-1.5 text-xs font-bold text-orange">Fresh daily</span></div>
        <div className="flex aspect-square flex-col justify-between rounded-2xl bg-[#FBDCC6] p-4"><span className="text-5xl">🍲</span><div><p className="font-black">Local kitchens</p><p className="text-xs text-[#80624E]">Meals made with love</p></div></div>
        <div className="flex aspect-square flex-col justify-between rounded-2xl bg-[#E7EEDB] p-4"><span className="text-5xl">🥑</span><div><p className="font-black">Fresh markets</p><p className="text-xs text-[#66735B]">Good things, nearby</p></div></div>
        <div className="col-span-2 flex items-center gap-4 rounded-2xl bg-white p-4"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF0E5] text-2xl">🛵</div><div className="flex-1"><p className="font-black">Order in your area</p><p className="text-xs text-muted">Find shops, food and everyday essentials</p></div><ArrowRight className="text-orange"/></div>
      </div></div>
    </section>

    <section id="shop" className="bg-white py-16 md:py-20"><div className="mx-auto max-w-7xl px-5 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black tracking-[.18em] text-orange">A TASTE OF WHAT'S NEARBY</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Popular at Ama's Kitchen</h2><p className="mt-2 text-sm text-muted">A sample storefront showing how local businesses can sell with OrderLink.</p></div><span className="rounded-full bg-[#FFF3E9] px-4 py-2 text-xs font-bold text-[#D95D22]"><Store size={14} className="mr-1 inline"/> Demo storefront</span></div>
      <div className="mt-8 flex gap-2 overflow-x-auto pb-2">{["All","Meals","Fresh","Drinks","Treats"].map(item => <button key={item} onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-bold ${category === item ? "bg-[#2D2925] text-white" : "bg-cream text-[#746B62] hover:bg-[#F6E9DC]"}`}>{item}</button>)}</div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:gap-6">{visibleProducts.map(item => <article key={item.id} className="group overflow-hidden rounded-3xl border border-line bg-white transition hover:-translate-y-1 hover:shadow-soft"><div className={`flex aspect-[1.35/1] items-center justify-center text-6xl sm:text-7xl ${item.color}`}>{item.emoji}</div><div className="p-3.5 sm:p-5"><p className="text-[10px] font-black uppercase tracking-widest text-orange">{item.category}</p><h3 className="mt-1.5 text-sm font-black sm:text-base">{item.name}</h3><p className="mt-1 hidden min-h-10 text-xs leading-5 text-muted sm:block">{item.description}</p><div className="mt-3 flex items-center justify-between gap-2"><span className="text-sm font-black sm:text-base">{money(item.price)}</span><button onClick={() => quantity(item.id,1)} className="flex h-9 w-9 items-center justify-center rounded-full bg-orange text-white hover:bg-[#D95D22]" aria-label={`Add ${item.name}`}><Plus size={17}/></button></div>{cart[item.id] ? <p className="mt-2 text-xs font-bold text-orange">{cart[item.id]} in your order</p> : null}</div></article>)}</div>
    </div></section>

    <section id="how" className="py-16 md:py-20"><div className="mx-auto max-w-7xl px-5 md:px-8"><div className="max-w-xl"><p className="text-xs font-black tracking-[.18em] text-orange">SIMPLE BY DESIGN</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Ordering should feel easy.</h2></div><div className="mt-9 grid gap-4 md:grid-cols-3">{[{n:"01",icon:Search,title:"Find your local shop",body:"Explore a business's own online storefront and see what's available."},{n:"02",icon:ShoppingBag,title:"Build your order",body:"Choose products, adjust quantities and review your order total."},{n:"03",icon:Bike,title:"Send on WhatsApp",body:"Share your order and delivery details directly with the business."}].map(step => <div key={step.n} className="rounded-3xl border border-line bg-white p-6"><div className="flex items-center justify-between"><span className="text-xs font-black tracking-widest text-orange">{step.n}</span><step.icon className="text-orange" size={23}/></div><h3 className="mt-7 text-lg font-black">{step.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{step.body}</p></div>)}</div></div></section>

    <section id="business" className="px-5 pb-16 md:px-8 md:pb-20"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 rounded-[2rem] bg-[#2D2925] p-7 text-white sm:p-10 md:flex-row md:items-center md:p-14"><div className="max-w-xl"><p className="text-xs font-black tracking-[.18em] text-[#FFAA79]">GROW YOUR BUSINESS</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your business deserves to be online.</h2><p className="mt-4 text-sm leading-6 text-white/65">Create a simple storefront, add your products and share one link with your customers. No complicated setup.</p></div><a href="/signup" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-orange px-6 py-3.5 text-sm font-bold text-white hover:bg-[#D95D22]">Create your shop <ArrowRight size={17}/></a></div></section>
    <footer className="border-t border-line bg-white px-5 py-7 md:px-8"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-xs text-muted sm:flex-row"><p className="font-black text-ink">order<span className="text-orange">link</span></p><div className="flex flex-wrap gap-4">{!isNativeApp && <a className="font-semibold text-orange" href="https://github.com/ELIJAHCREATOR/orderlink/releases/download/orderlink-android/app-debug.apk">Download Android app</a>}<p>Local businesses. One simple link. © {new Date().getFullYear()} OrderLink.</p></div></div></footer>

    {showCart && <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={() => setShowCart(false)}><div className="flex h-full w-full max-w-md flex-col bg-cream shadow-2xl" onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between border-b border-line bg-white p-5"><div><p className="text-xs font-bold uppercase tracking-widest text-orange">Ama's Kitchen</p><h2 className="text-xl font-black">Your order</h2></div><button onClick={() => setShowCart(false)} className="rounded-full bg-cream p-2" aria-label="Close cart"><X size={19}/></button></div>
      <div className="flex-1 overflow-y-auto p-5">{cartItems.length === 0 ? <div className="py-16 text-center"><ShoppingBag className="mx-auto text-orange" size={35}/><p className="mt-4 font-black">Your order is empty</p><p className="mt-1 text-sm text-muted">Add something tasty from the shop.</p></div> : <div className="space-y-4">{cartItems.map(item => <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3"><span className={`flex h-14 w-14 items-center justify-center rounded-xl text-3xl ${item.color}`}>{item.emoji}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-black">{item.name}</p><p className="text-xs text-muted">{money(item.price)}</p></div><div className="flex items-center gap-2"><button onClick={() => quantity(item.id,-1)} className="rounded-full border border-line p-1.5"><Minus size={13}/></button><span className="w-4 text-center text-sm font-bold">{cart[item.id]}</span><button onClick={() => quantity(item.id,1)} className="rounded-full bg-orange p-1.5 text-white"><Plus size={13}/></button></div></div>)}</div>}
      {cartItems.length > 0 && <div className="mt-6 border-t border-line pt-4"><div className="flex justify-between text-sm font-bold"><span>Subtotal</span><span>{money(total)}</span></div><p className="mt-1 text-xs text-muted">Delivery fee, if any, is confirmed by the business.</p><div className="mt-6 space-y-3"><p className="text-sm font-black">Delivery details</p><input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Your name" className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-orange"/><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="WhatsApp / phone number" className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-orange"/><textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="Delivery address or pickup instructions" rows={3} className="w-full resize-none rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-orange"/></div></div>}</div>
      {cartItems.length > 0 && <div className="border-t border-line bg-white p-5"><button onClick={checkout} disabled={!customerName.trim() || !phone.trim() || !address.trim()} className="w-full rounded-full bg-orange py-4 text-sm font-black text-white hover:bg-[#D95D22] disabled:cursor-not-allowed disabled:opacity-40">Continue to WhatsApp · {money(total)}</button><p className="mt-2 text-center text-[11px] text-muted">Your order opens in WhatsApp for confirmation.</p></div>}
    </div></div>}
  </main>;
}
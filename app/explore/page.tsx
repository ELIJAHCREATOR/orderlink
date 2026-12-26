"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MapPin, Search, Store } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AFRICAN_COUNTRIES } from "@/lib/currency";

type Business = {
  id: string; name: string; slug: string; description: string | null;
  country: string | null; city: string | null; service_areas: string[] | null;
  business_type: "food" | "products";
};

export default function ExplorePage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [kind, setKind] = useState<"all" | "food" | "products">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [locationLoaded, setLocationLoaded] = useState(false);

  // Remember the customer's last selected delivery location on this device.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("orderlink-customer-location");
      if (saved) {
        const parsed = JSON.parse(saved) as { country?: string; city?: string; area?: string };
        setCountry(parsed.country || "");
        setCity(parsed.city || "");
        setArea(parsed.area || "");
      }
    } catch {
      localStorage.removeItem("orderlink-customer-location");
    }
    setLocationLoaded(true);
  }, []);

  useEffect(() => {
    if (!locationLoaded) return;
    localStorage.setItem("orderlink-customer-location", JSON.stringify({ country, city, area }));
  }, [country, city, area, locationLoaded]);

  function clearLocation() {
    setCountry("");
    setCity("");
    setArea("");
    localStorage.removeItem("orderlink-customer-location");
  }

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data, error: queryError } = await supabase
        .from("businesses")
        .select("id,name,slug,description,country,city,service_areas,business_type")
        .order("created_at", { ascending: false });
      if (queryError) setError("Could not load shops. Please try again.");
      else setBusinesses((data || []) as Business[]);
      setLoading(false);
    };
    load();
  }, []);

  const visible = useMemo(() => businesses.filter((shop) => {
    if (!country || (shop.country || "").toLocaleLowerCase() !== country.toLocaleLowerCase()) return false;
    if (kind !== "all" && shop.business_type !== kind) return false;
    if (shop.business_type === "food") {
      if (!city || (shop.city || "").toLocaleLowerCase() !== city.trim().toLocaleLowerCase()) return false;
      const areas = shop.service_areas || [];
      if (areas.length && area.trim() && !areas.some((item) => item.toLocaleLowerCase() === area.trim().toLocaleLowerCase())) return false;
      if (areas.length && !area.trim()) return false;
    }
    return true;
  }), [businesses, country, city, area, kind]);

  return <main className="min-h-screen bg-[#FFF9F0] text-[#25221F]">
    <header className="border-b border-[#EDE3D8] bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="text-2xl font-black tracking-tight">order<span className="text-[#E96B2C]">link</span></Link>
        <Link href="/signup" className="rounded-full bg-[#E96B2C] px-4 py-2.5 text-sm font-bold text-white">Open a shop</Link>
      </div>
    </header>
    <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <p className="text-xs font-black tracking-[.18em] text-[#E96B2C]">ORDERLINK MARKETPLACE</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Find shops around you.</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#746B62]">Choose your country to browse shops nationwide. Add your city and delivery area to find food and grocery businesses that serve you. Other products remain available across your country.</p>

      <div className="mt-8 rounded-3xl border border-[#EDE3D8] bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-bold">Your country
            <select value={country} onChange={e => setCountry(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DDD3] bg-white px-4 py-3 font-normal outline-none focus:border-[#E96B2C]">
              <option value="">Choose country</option>
              {AFRICAN_COUNTRIES.map(([name]) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <label className="text-sm font-bold">Your city
            <input value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Accra" className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" />
          </label>
          <label className="text-sm font-bold sm:col-span-2">Your neighbourhood / area
            <input value={area} onChange={e => setArea(e.target.value)} placeholder="e.g. Osu, East Legon, Madina" className="mt-2 w-full rounded-xl border border-[#E6DDD3] px-4 py-3 font-normal outline-none focus:border-[#E96B2C]" />
            <span className="mt-1 block text-xs font-normal text-[#8B8177]">Enter the area where you want the food delivered.</span>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-[#8B8177]">Your location is saved on this device so you do not have to enter it every time.</p><button type="button" onClick={clearLocation} className="text-xs font-bold text-[#D95D22] underline underline-offset-4">Change / clear location</button></div>
      <div className="mt-5 flex flex-wrap gap-2">
          {([{id:"all",label:"All shops"},{id:"food",label:"Food & groceries"},{id:"products",label:"Other products"}] as const).map(tab => <button key={tab.id} onClick={() => setKind(tab.id)} className={"rounded-full px-4 py-2.5 text-sm font-bold " + (kind === tab.id ? "bg-[#2D2925] text-white" : "bg-[#FFF3E9] text-[#746B62]")}>{tab.label}</button>)}
        </div>
      </div>

      <div className="mt-9 flex items-center justify-between gap-3">
        <div><h2 className="text-2xl font-black">Shops available to you</h2><p className="mt-1 text-sm text-[#746B62]">{visible.length} matching {visible.length === 1 ? "shop" : "shops"}</p></div>
        <MapPin className="text-[#E96B2C]" size={22}/>
      </div>
      {!locationLoaded || loading ? <p className="mt-5 rounded-2xl bg-white p-8 text-center text-sm text-[#746B62]">Loading shops…</p>
      : !country ? <p className="mt-5 rounded-2xl border border-dashed border-[#DCCFC2] bg-white p-8 text-center text-sm text-[#746B62]">Choose your country to discover shops. Add your city and delivery area to see food and grocery businesses nearby.</p>
      : error ? <p role="alert" className="mt-5 rounded-2xl bg-amber-50 p-5 text-sm text-amber-900">{error}</p>
      : visible.length ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(shop => <article key={shop.id} className="rounded-3xl border border-[#EDE3D8] bg-white p-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF1E6] text-[#E96B2C]"><Store size={21}/></div>
        <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-[#E96B2C]">{shop.business_type === "food" ? "Food & groceries · Nearby" : "Products · Nationwide"}</p>
        <h3 className="mt-1 text-xl font-black">{shop.name}</h3>
        {shop.description ? <p className="mt-2 line-clamp-2 text-sm leading-5 text-[#746B62]">{shop.description}</p> : null}
        <p className="mt-3 text-xs font-semibold text-[#8B8177]">{[shop.city, shop.country].filter(Boolean).join(", ")}</p>
        <Link href={"/" + shop.slug} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E96B2C] px-4 py-2.5 text-sm font-bold text-white">Visit shop <Search size={15}/></Link>
      </article>)}</div>
      : <p className="mt-5 rounded-2xl border border-dashed border-[#DCCFC2] bg-white p-8 text-center text-sm text-[#746B62]">No shops match this location yet. Try another area, or check back as more businesses join OrderLink.</p>}
    </section>
  </main>;
}

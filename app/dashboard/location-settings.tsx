"use client";

import { useState } from "react";
import { AFRICAN_COUNTRIES } from "@/lib/currency";
import { createClient } from "@/lib/supabase/client";

export default function LocationSettings({ businessId, country: initialCountry, city: initialCity, serviceAreas: initialAreas, businessType: initialType }: { businessId: string; country: string; city: string; serviceAreas: string[]; businessType: string }) {
  const [country, setCountry] = useState(initialCountry);
  const [city, setCity] = useState(initialCity);
  const [areas, setAreas] = useState(initialAreas.join(", "));
  const [type, setType] = useState(initialType);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setSaving(true); setMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("businesses").update({
      country, city: city.trim(), service_areas: areas.split(",").map(v => v.trim()).filter(Boolean), business_type: type
    }).eq("id", businessId);
    setSaving(false);
    setMessage(error ? "Could not save: " + error.message : "Shop location saved.");
  }

  return <div className="mt-5 rounded-2xl border border-[#EDE3D8] bg-[#FFFCF8] p-4">
    <p className="text-sm font-black">Marketplace location & delivery coverage</p>
    <p className="mt-1 text-xs leading-5 text-[#746B62]">Food shops are shown only to customers in areas you serve. Other products are shown across your country.</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <label className="text-xs font-bold text-[#38332E]">Business type
        <select value={type} onChange={e => setType(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-2.5 text-sm font-normal">
          <option value="food">Food & groceries (nearby)</option><option value="products">Other products (nationwide)</option>
        </select>
      </label>
      <label className="text-xs font-bold text-[#38332E]">Country
        <select value={country} onChange={e => setCountry(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-2.5 text-sm font-normal">
          <option value="">Choose country</option>{AFRICAN_COUNTRIES.map(([name]) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <label className="text-xs font-bold text-[#38332E] sm:col-span-2">Business city
        <input value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Accra" className="mt-1.5 w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-2.5 text-sm font-normal"/>
      </label>
      <label className="text-xs font-bold text-[#38332E] sm:col-span-2">Delivery neighbourhoods / areas
        <input value={areas} onChange={e => setAreas(e.target.value)} placeholder="e.g. Osu, East Legon, Madina" className="mt-1.5 w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-2.5 text-sm font-normal"/>
        <span className="mt-1 block font-normal text-[#8B8177]">Comma-separated. If blank, food orders are shown to customers anywhere in your city.</span>
      </label>
    </div>
    <div className="mt-3 flex items-center gap-3"><button onClick={save} disabled={saving || !country || !city.trim()} className="rounded-full bg-[#2D2925] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{saving ? "Saving…" : "Save coverage"}</button>{message ? <span role="status" className="text-xs text-[#746B62]">{message}</span> : null}</div>
  </div>;
}

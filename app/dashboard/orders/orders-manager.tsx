"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Order = {
  id: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string | null;
  items: Array<{ name: string; quantity: number; unit_price: number; line_total: number }>;
  total: number;
  status: "pending" | "confirmed" | "preparing" | "completed" | "cancelled";
  created_at: string;
};

const money = (amount: number, currency: string) => new Intl.NumberFormat(undefined, { style: "currency", currency: currency || "NGN", maximumFractionDigits: 2 }).format(Number(amount) || 0);
const statuses = ["pending", "confirmed", "preparing", "completed", "cancelled"] as const;

export default function OrdersManager({ initialOrders, currency }: { initialOrders: Order[]; currency: string }) {
  const [orders, setOrders] = useState(initialOrders);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");
  async function updateStatus(id: string, status: Order["status"]) {
    setSaving(id); setError("");
    const supabase = createClient();
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) setError(error.message);
    else setOrders(current => current.map(order => order.id === id ? { ...order, status } : order));
    setSaving("");
  }
  if (!orders.length) return <div className="rounded-3xl border border-dashed border-[#DCCFC2] bg-white px-6 py-14 text-center"><h2 className="text-lg font-black">No orders yet</h2><p className="mt-2 text-sm text-[#746B62]">New customer orders will appear here.</p></div>;
  return <div className="space-y-4">
    {error ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
    {orders.map(order => <article key={order.id} className="rounded-3xl border border-[#EDE3D8] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-widest text-[#E96B2C]">Order #{order.id.slice(0,8)}</p><h2 className="mt-1 text-lg font-black">{order.customer_name}</h2><p className="text-sm text-[#746B62]">{order.customer_phone}</p></div>
        <div className="text-right"><p className="text-lg font-black">{money(Number(order.total), currency)}</p><p className="text-xs text-[#8B8177]">{new Date(order.created_at).toLocaleString()}</p></div>
      </div>
      <div className="mt-4 rounded-2xl bg-[#FFF9F0] p-4">
        <p className="text-xs font-black uppercase tracking-wider text-[#8B8177]">Items</p>
        <div className="mt-2 space-y-2">{(Array.isArray(order.items) ? order.items : []).map((item, index) => <div key={index} className="flex justify-between gap-3 text-sm"><span>{item.name} × {item.quantity}</span><span className="font-bold">{money(Number(item.line_total), currency)}</span></div>)}</div>
        {order.delivery_address ? <p className="mt-3 border-t border-[#EDE3D8] pt-3 text-sm"><span className="font-bold">Delivery / pickup:</span> {order.delivery_address}</p> : null}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <a href={"https://wa.me/" + order.customer_phone.replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer" className="text-sm font-bold text-[#D95D22]">Message customer on WhatsApp →</a>
        <select value={order.status} disabled={saving === order.id} onChange={e => updateStatus(order.id, e.target.value as Order["status"])} className="rounded-full border border-[#E6DDD3] bg-white px-4 py-2 text-sm font-bold capitalize">
          {statuses.map(status => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>
    </article>)}
  </div>;
}

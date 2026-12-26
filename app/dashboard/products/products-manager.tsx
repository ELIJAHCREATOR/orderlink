"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
};

const emptyForm = { name: "", description: "", price: "", image_url: "", category: "" };

export default function ProductsManager({ businessId, currency, initialProducts }: { businessId: string; currency: string; initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage("");
    if (!file.type.startsWith("image/")) {
      setMessage("Choose an image file.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    const supabase = createClient();
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${businessId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("product-images").upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

    if (error) {
      setMessage(error.message);
    } else {
      const { data } = supabase.storage.from("product-images").getPublicUrl(filePath);
      updateField("image_url", data.publicUrl);
      setMessage("Image uploaded. Save the product to keep it.");
    }
    setUploading(false);
    event.target.value = "";
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!form.name.trim() || !form.price || Number(form.price) < 0) {
      setMessage("Enter a product name and a valid price.");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      image_url: form.image_url.trim() || null,
      category: form.category.trim() || null,
    };
    const result = editingId
      ? await supabase.from("products").update(payload).eq("id", editingId).eq("business_id", businessId).select("id,name,description,price,image_url,category,is_available").single()
      : await supabase.from("products").insert({ ...payload, business_id: businessId }).select("id,name,description,price,image_url,category,is_available").single();

    if (result.error) {
      setMessage(result.error.message);
    } else if (result.data) {
      setProducts((current) => editingId ? current.map((item) => item.id === editingId ? result.data as Product : item) : [result.data as Product, ...current]);
      resetForm();
      setMessage(editingId ? "Product updated." : "Product added.");
    }
    setBusy(false);
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      image_url: product.image_url || "",
      category: product.category || "",
    });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleAvailability(product: Product) {
    setMessage("");
    const supabase = createClient();
    const result = await supabase.from("products").update({ is_available: !product.is_available }).eq("id", product.id).eq("business_id", businessId);
    if (result.error) setMessage(result.error.message);
    else setProducts((current) => current.map((item) => item.id === product.id ? { ...item, is_available: !product.is_available } : item));
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm("Delete " + product.name + "? This cannot be undone.")) return;
    setMessage("");
    const supabase = createClient();
    const result = await supabase.from("products").delete().eq("id", product.id).eq("business_id", businessId);
    if (result.error) setMessage(result.error.message);
    else setProducts((current) => current.filter((item) => item.id !== product.id));
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <form onSubmit={saveProduct} className="h-fit rounded-3xl border border-[#EDE3D8] bg-white p-5 sm:p-6">
        <h2 className="text-xl font-black text-[#25221F]">{editingId ? "Edit product" : "Add a product"}</h2>
        <p className="mt-1 text-sm text-[#746B62]">Add the details customers will see in your shop.</p>
        <div className="mt-5 space-y-4">
          <label className="block text-sm font-bold text-[#514940]">Product name *
            <input required value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="e.g. Jollof rice" className="mt-1.5 w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-3 font-normal outline-none focus:border-[#E96B2C]" />
          </label>
          <label className="block text-sm font-bold text-[#514940]">Price ({currency}) *
            <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => updateField("price", e.target.value)} placeholder="e.g. 25.00" className="mt-1.5 w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-3 font-normal outline-none focus:border-[#E96B2C]" />
          </label>
          <label className="block text-sm font-bold text-[#514940]">Category
            <input value={form.category} onChange={(e) => updateField("category", e.target.value)} placeholder="e.g. Meals, Drinks" className="mt-1.5 w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-3 font-normal outline-none focus:border-[#E96B2C]" />
          </label>
          <label className="block text-sm font-bold text-[#514940]">Description
            <textarea rows={3} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Describe this product" className="mt-1.5 w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-3 font-normal outline-none focus:border-[#E96B2B]" />
          </label>
          <div>
            <label className="block text-sm font-bold text-[#514940]">Product photo
              <input type="file" accept="image/*" onChange={uploadImage} disabled={uploading} className="mt-1.5 block w-full rounded-xl border border-[#E6DDD3] bg-white px-3 py-3 text-sm font-normal file:mr-3 file:rounded-full file:border-0 file:bg-[#FFF3E8] file:px-3 file:py-2 file:font-bold file:text-[#B65325]" />
            </label>
            <p className="mt-1 text-xs text-[#8B8177]">Choose a photo from your phone. JPG, PNG or WebP; maximum 5 MB.</p>
            {uploading ? <p className="mt-2 text-sm font-semibold text-[#B65325]">Uploading photo...</p> : null}
            {form.image_url ? <div className="mt-3 flex items-center gap-3"><img src={form.image_url} alt="Product preview" className="h-20 w-20 rounded-xl border border-[#EDE3D8] object-cover" /><button type="button" onClick={() => updateField("image_url", "")} className="text-sm font-bold text-red-600">Remove photo</button></div> : null}
          </div>
        </div>
        {message ? <p role="status" className="mt-4 rounded-xl bg-[#FFF3E8] p-3 text-sm text-[#8A431E]">{message}</p> : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <button disabled={busy || uploading} className="rounded-full bg-[#E96B2C] px-5 py-3 text-sm font-black text-white disabled:opacity-60">{busy ? "Saving..." : editingId ? "Save changes" : "Add product"}</button>
          {editingId ? <button type="button" onClick={resetForm} className="rounded-full border border-[#E6DDD3] px-5 py-3 text-sm font-bold text-[#514940]">Cancel</button> : null}
        </div>
      </form>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black text-[#25221F]">Your products</h2>
          <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-[#746B62]">{products.length} items</span>
        </div>
        {products.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#DCCFC2] bg-white/70 p-8 text-center">
            <p className="font-black text-[#25221F]">No products yet</p>
            <p className="mt-2 text-sm text-[#746B62]">Your products will appear here after you add the first one.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((product) => (
              <article key={product.id} className="flex gap-3 rounded-2xl border border-[#EDE3D8] bg-white p-3">
                {product.image_url ? <img src={product.image_url} alt={product.name} className="h-20 w-20 rounded-xl object-cover" /> : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#FFF3E8] text-xs font-bold text-[#B65A2A]">No photo</div>}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><h3 className="font-black text-[#25221F]">{product.name}</h3><p className="text-sm font-bold text-[#E96B2C]">{new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(product.price))}</p></div>
                    <span className={product.is_available ? "rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700" : "rounded-full bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-600"}>{product.is_available ? "Available" : "Unavailable"}</span>
                  </div>
                  {product.category ? <p className="mt-1 text-xs text-[#8B8177]">{product.category}</p> : null}
                  {product.description ? <p className="mt-1 line-clamp-2 text-sm text-[#746B62]">{product.description}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold">
                    <button onClick={() => editProduct(product)} className="text-[#B65325]">Edit</button>
                    <button onClick={() => toggleAvailability(product)} className="text-[#514940]">{product.is_available ? "Mark unavailable" : "Mark available"}</button>
                    <button onClick={() => deleteProduct(product)} className="text-red-600">Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

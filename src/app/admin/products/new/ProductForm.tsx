"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Category, DigitalProduct } from "@/types";
import { SITE_LIMITS } from "@/lib/limits";

export default function ProductForm({
  categories,
  initialProduct,
}: {
  categories: Category[];
  initialProduct?: DigitalProduct;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState(initialProduct?.thumbnail || "");
  const [stockType, setStockType] = useState(initialProduct?.stockType || "unlimited");

  // For the category select we use controlled state so default works reliably
  const [categoryId, setCategoryId] = useState<string>(
    initialProduct?.categoryId
      ? String(initialProduct.categoryId)
      : categories[0]?.id
      ? String(categories[0].id)
      : ""
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Limit check for new products only
    if (!initialProduct) {
      const { count } = await supabase.from("products").select("*", { count: "exact", head: true });
      if (count && count >= SITE_LIMITS.MAX_PRODUCTS) {
        setError(`Limit reached: cannot add more than ${SITE_LIMITS.MAX_PRODUCTS} products.`);
        return;
      }
    }

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const productData = Object.fromEntries(formData.entries());

    let thumbnail_url = imageUrl;

    // Upload thumbnail if file was chosen
    if (thumbnail) {
      const fileExt = thumbnail.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const filePath = `thumbnails/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, thumbnail);

      if (uploadError) {
        setError("Image upload failed: " + uploadError.message);
        setLoading(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);

      thumbnail_url = publicUrl;
    }

    const fieldsToSave = {
      name: productData.name as string,
      slug: (productData.slug as string).trim().toLowerCase().replace(/\s+/g, "-"),
      tagline: productData.tagline as string,
      description: productData.description as string,
      price: Number(productData.price),
      original_price: productData.original_price ? Number(productData.original_price) : null,
      category_id: categoryId ? Number(categoryId) : null,
      stock_type: stockType,
      stock_quantity: stockType === "limited" ? Number(productData.stock_quantity) : -1,
      trending: "trending" in productData,
      featured: "featured" in productData,
      thumbnail_url,
      format: (productData.format as string).split(",").map((s) => s.trim()).filter(Boolean),
      features: (productData.features as string).split(",").map((s) => s.trim()).filter(Boolean),
    };

    const dbOp = initialProduct
      ? supabase.from("products").update(fieldsToSave).eq("id", initialProduct.id)
      : supabase.from("products").insert(fieldsToSave);

    const { error: dbError } = await dbOp;

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 800);
    }
  };

  const inputClass =
    "w-full bg-black/60 border border-white/10 px-5 py-3.5 rounded-xl font-bold text-sm text-white focus:outline-none focus:border-[#BAFF66]/50 focus:ring-1 focus:ring-[#BAFF66]/20 transition-all placeholder:text-zinc-700";
  const labelClass = "block text-[9px] font-black uppercase text-zinc-500 tracking-widest mb-2";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">

      {/* Error / Success banners */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400">
          <Icon icon="solar:danger-bold" className="text-lg shrink-0" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-3 p-4 bg-[#BAFF66]/10 border border-[#BAFF66]/30 rounded-2xl text-[#BAFF66]">
          <Icon icon="solar:check-circle-bold" className="text-lg shrink-0" />
          <p className="text-sm font-bold">Saved! Redirecting...</p>
        </div>
      )}

      <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
        <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Basic Info</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Product Name *</label>
            <input name="name" defaultValue={initialProduct?.name || ""} required className={inputClass} placeholder="e.g. Netflix Premium" />
          </div>
          <div>
            <label className={labelClass}>Slug (URL) *</label>
            <input name="slug" defaultValue={initialProduct?.slug || ""} required className={inputClass} placeholder="e.g. netflix-premium" />
          </div>
        </div>

        <div>
          <label className={labelClass}>Tagline</label>
          <input name="tagline" defaultValue={initialProduct?.tagline || ""} className={inputClass} placeholder="Short one-line description" />
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <textarea name="description" rows={4} defaultValue={initialProduct?.description || ""} className={inputClass} placeholder="Full product description..." />
        </div>
      </div>

      <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
        <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Pricing &amp; Category</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className={labelClass}>Sale Price ($) *</label>
            <input name="price" type="number" step="0.01" min="0" defaultValue={initialProduct?.price || ""} required className={inputClass} placeholder="9.99" />
          </div>
          <div>
            <label className={labelClass}>Original Price ($)</label>
            <input name="original_price" type="number" step="0.01" min="0" defaultValue={initialProduct?.originalPrice || ""} className={inputClass} placeholder="19.99" />
          </div>
          <div>
            <label className={labelClass}>Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className={inputClass + " appearance-none"}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={String(cat.id)} className="bg-zinc-900 text-white">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
        <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Inventory</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Stock Type</label>
            <select
              value={stockType}
              onChange={(e) => setStockType(e.target.value as "unlimited" | "limited")}
              className={inputClass + " appearance-none"}
            >
              <option value="unlimited" className="bg-zinc-900">Unlimited</option>
              <option value="limited" className="bg-zinc-900">Limited</option>
            </select>
          </div>
          {stockType === "limited" && (
            <div>
              <label className={labelClass}>Stock Quantity</label>
              <input
                name="stock_quantity"
                type="number"
                min="0"
                defaultValue={initialProduct?.stockQuantity ?? 0}
                className={inputClass}
                placeholder="50"
              />
            </div>
          )}
        </div>
      </div>

      <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
        <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Thumbnail</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <div>
            <label className={labelClass}>Upload Image</label>
            <label className="flex flex-col items-center justify-center w-full h-32 border border-white/10 border-dashed rounded-xl cursor-pointer bg-black/40 hover:border-[#BAFF66]/40 hover:bg-[#BAFF66]/3 transition-all group">
              <Icon icon="solar:upload-bold" className="text-2xl mb-2 text-zinc-600 group-hover:text-[#BAFF66] transition-colors" />
              <p className="text-[10px] font-black uppercase text-zinc-600 group-hover:text-[#BAFF66] tracking-widest transition-colors">
                {thumbnail ? thumbnail.name : "Click to upload"}
              </p>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) { setThumbnail(f); setImageUrl(URL.createObjectURL(f)); }
              }} />
            </label>
          </div>

          <div>
            <label className={labelClass}>Or Paste Image URL</label>
            <input
              value={imageUrl}
              onChange={(e) => { setImageUrl(e.target.value); setThumbnail(null); }}
              placeholder="https://..."
              className={inputClass}
            />
            {imageUrl && (
              <div className="mt-3 relative w-full h-24 rounded-xl overflow-hidden border border-white/10">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <span className="absolute bottom-2 left-3 text-[8px] font-black text-white uppercase tracking-widest">Preview</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
        <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Details</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Formats (comma separated)</label>
            <input name="format" defaultValue={initialProduct?.format?.join(", ") || ""} placeholder="Account, License, Key" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Features (comma separated)</label>
            <input name="features" defaultValue={initialProduct?.features?.join(", ") || ""} placeholder="4K, No Ads, Instant Delivery" className={inputClass} />
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input type="checkbox" name="trending" defaultChecked={initialProduct?.trending || false} className="sr-only peer" />
              <div className="w-10 h-5 bg-white/10 rounded-full border border-white/15 peer-checked:bg-[#BAFF66]/30 peer-checked:border-[#BAFF66]/50 transition-all" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-zinc-600 rounded-full peer-checked:bg-[#BAFF66] peer-checked:translate-x-5 transition-all" />
            </div>
            <span className="text-xs font-black uppercase text-zinc-500 group-hover:text-white transition-colors tracking-widest">Trending</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input type="checkbox" name="featured" defaultChecked={initialProduct?.featured || false} className="sr-only peer" />
              <div className="w-10 h-5 bg-white/10 rounded-full border border-white/15 peer-checked:bg-purple-500/30 peer-checked:border-purple-500/50 transition-all" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-zinc-600 rounded-full peer-checked:bg-purple-400 peer-checked:translate-x-5 transition-all" />
            </div>
            <span className="text-xs font-black uppercase text-zinc-500 group-hover:text-white transition-colors tracking-widest">Featured</span>
          </label>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="px-8 py-4 rounded-xl border border-white/10 text-zinc-400 font-black text-xs uppercase tracking-widest hover:bg-white/5 transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || success}
          className="flex-1 bg-[#BAFF66] text-black py-4 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-white transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(186,255,102,0.2)]"
        >
          {loading ? (
            <><Icon icon="solar:spinner-bold" className="animate-spin" /> Saving...</>
          ) : success ? (
            <><Icon icon="solar:check-circle-bold" /> Saved!</>
          ) : initialProduct ? (
            "Update Product"
          ) : (
            "Create Product"
          )}
        </button>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Category, DigitalProduct } from "@/types";
import { SITE_LIMITS } from "@/lib/limits";

export default function ProductForm({ 
  categories, 
  initialProduct 
}: { 
  categories: Category[]; 
  initialProduct?: DigitalProduct; 
}) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState(initialProduct?.thumbnail || "");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Check if we are over the limit (Conceptual check) for new products only
    if (!initialProduct) {
      const { count } = await supabase.from("products").select("*", { count: "exact", head: true });
      if (count && count >= SITE_LIMITS.MAX_PRODUCTS) {
        alert(`USAGE LIMIT REACHED: You cannot add more than ${SITE_LIMITS.MAX_PRODUCTS} products in the current configuration.`);
        return;
      }
    }

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const productData = Object.fromEntries(formData.entries());

    let thumbnail_url = imageUrl;

    // 1. Upload Thumbnail to Supabase Storage
    if (thumbnail) {
      const fileExt = thumbnail.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `thumbnails/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, thumbnail);

      if (uploadError) {
        alert("Error uploading image");
        setLoading(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);
      
      thumbnail_url = publicUrl;
    }

    const fieldsToSave = {
      name: productData.name,
      slug: productData.slug,
      tagline: productData.tagline,
      description: productData.description,
      price: Number(productData.price),
      original_price: productData.original_price ? Number(productData.original_price) : null,
      category_id: Number(productData.category_id),
      stock_type: productData.stock_type,
      stock_quantity: productData.stock_type === 'limited' ? Number(productData.stock_quantity) : -1,
      trending: productData.trending === 'on',
      featured: productData.featured === 'on',
      thumbnail_url: thumbnail_url,
      format: (productData.format as string).split(',').map(s => s.trim()).filter(Boolean),
      features: (productData.features as string).split(',').map(s => s.trim()).filter(Boolean),
    };

    // 2. Perform DB operation (Insert vs Update)
    const dbOp = initialProduct 
      ? supabase.from("products").update(fieldsToSave).eq("id", initialProduct.id)
      : supabase.from("products").insert(fieldsToSave);

    const { error: dbError } = await dbOp;

    if (dbError) {
      alert(dbError.message);
    } else {
      router.push("/admin/products");
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 premium-glass bg-white/5 border border-white/10 rounded-[40px] p-10 max-w-4xl text-white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Product Name</label>
            <input 
              name="name" 
              defaultValue={initialProduct?.name || ""} 
              required 
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Slug (URL)</label>
            <input 
              name="slug" 
              defaultValue={initialProduct?.slug || ""} 
              required 
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Price ($ USD)</label>
              <input 
                name="price" 
                type="number" 
                step="0.0001"
                defaultValue={initialProduct?.price || ""} 
                required 
                className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
              />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Original Price ($ USD)</label>
              <input 
                name="original_price" 
                type="number" 
                step="0.0001"
                defaultValue={initialProduct?.originalPrice || ""} 
                className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Category</label>
            <select 
              name="category_id" 
              defaultValue={initialProduct ? categories.find(c => c.slug === initialProduct.category)?.id : undefined} 
              required 
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 appearance-none text-white transition-colors"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id} className="bg-zinc-900 text-white">{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Stock Type</label>
            <select 
              name="stock_type" 
              defaultValue={initialProduct?.stockType || "unlimited"} 
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 appearance-none text-white transition-colors"
            >
              <option value="unlimited" className="bg-zinc-900 text-white">Unlimited</option>
              <option value="limited" className="bg-zinc-900 text-white">Limited</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Stock Quantity (if limited)</label>
            <input 
              name="stock_quantity" 
              type="number" 
              defaultValue={initialProduct?.stockQuantity ?? -1} 
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Thumbnail Image (Upload File)</label>
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border border-white/10 border-dashed rounded-2xl cursor-pointer bg-black/50 hover:border-[#BAFF66]/50 transition-all group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Icon icon="solar:upload-bold" className="text-3xl mb-2 text-zinc-500 group-hover:text-[#BAFF66] transition-colors" />
                <p className="text-[10px] font-black uppercase text-zinc-500 group-hover:text-[#BAFF66] tracking-widest transition-colors">
                  {thumbnail ? thumbnail.name : 'Click to upload image'}
                </p>
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">OR Paste Thumbnail Image URL</label>
            <input 
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..." 
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
            />
          </div>
          {imageUrl && (
            <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-2xl">
              <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0 border border-white/10">
                <img src={imageUrl} alt="Thumbnail Preview" className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Image Preview</span>
                <p className="text-[10px] text-zinc-400 font-bold truncate max-w-[200px]">{imageUrl}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Tagline</label>
        <input 
          name="tagline" 
          defaultValue={initialProduct?.tagline || ""} 
          className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
        />
      </div>

      <div>
        <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Description</label>
        <textarea 
          name="description" 
          rows={4} 
          defaultValue={initialProduct?.description || ""} 
          className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Formats (comma separated)</label>
          <input 
            name="format" 
            defaultValue={initialProduct?.format?.join(", ") || ""} 
            placeholder="Account, License, Key" 
            className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Features (comma separated)</label>
          <input 
            name="features" 
            defaultValue={initialProduct?.features?.join(", ") || ""} 
            placeholder="4K, No Ads, Instant" 
            className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" 
          />
        </div>
      </div>

      <div className="flex gap-10">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input 
            type="checkbox" 
            name="trending" 
            defaultChecked={initialProduct?.trending || false}
            className="w-6 h-6 rounded-lg bg-black/50 border border-white/10 accent-[#BAFF66]" 
          />
          <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest group-hover:text-white transition-colors">Trending Drop</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer group">
          <input 
            type="checkbox" 
            name="featured" 
            defaultChecked={initialProduct?.featured || false}
            className="w-6 h-6 rounded-lg bg-black/50 border border-white/10 accent-[#BAFF66]" 
          />
          <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest group-hover:text-white transition-colors">Featured Selection</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#BAFF66] text-black py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(186,255,102,0.2)]"
      >
        {loading ? "Manifesting..." : initialProduct ? "Update Product Manifest" : "Initialize Product"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Category } from "@/types";

export default function ProductForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [thumbnail, setThumbnail] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const productData = Object.fromEntries(formData.entries());

    let thumbnail_url = "";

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

    // 2. Insert Product into Database
    const { error: insertError } = await supabase.from("products").insert({
      name: productData.name,
      slug: productData.slug,
      tagline: productData.tagline,
      description: productData.description,
      price: Number(productData.price),
      category_id: Number(productData.category_id),
      stock_type: productData.stock_type,
      stock_quantity: productData.stock_type === 'limited' ? Number(productData.stock_quantity) : -1,
      trending: productData.trending === 'on',
      featured: productData.featured === 'on',
      thumbnail_url: thumbnail_url,
      format: (productData.format as string).split(',').map(s => s.trim()),
      features: (productData.features as string).split(',').map(s => s.trim()),
    });

    if (insertError) {
      alert(insertError.message);
    } else {
      router.push("/admin/products");
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white border-4 border-black rounded-[40px] p-10 brutalist-shadow max-w-4xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-black uppercase mb-2">Product Name</label>
            <input name="name" required className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-black uppercase mb-2">Slug (URL)</label>
            <input name="slug" required className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-black uppercase mb-2">Price ($)</label>
            <input name="price" type="number" required className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none" />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-black uppercase mb-2">Category</label>
            <select name="category_id" required className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none appearance-none">
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-black uppercase mb-2">Stock Type</label>
            <select name="stock_type" className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none appearance-none">
              <option value="unlimited">Unlimited</option>
              <option value="limited">Limited</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-black uppercase mb-2">Stock Quantity (if limited)</label>
            <input name="stock_quantity" type="number" defaultValue={-1} className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none" />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-black uppercase mb-2">Thumbnail Image</label>
        <div className="flex items-center justify-center w-full">
          <label className="flex flex-col items-center justify-center w-full h-32 border-4 border-black border-dashed rounded-2xl cursor-pointer bg-[#f3f4f6] hover:bg-[#B9FF66]/10 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Icon icon="solar:upload-bold" className="text-3xl mb-2" />
              <p className="text-xs font-black uppercase">{thumbnail ? thumbnail.name : 'Click to upload thumbnail'}</p>
            </div>
            <input type="file" className="hidden" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-black uppercase mb-2">Tagline</label>
        <input name="tagline" className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none" />
      </div>

      <div>
        <label className="block text-xs font-black uppercase mb-2">Description</label>
        <textarea name="description" rows={4} className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-xs font-black uppercase mb-2">Formats (comma separated)</label>
          <input name="format" placeholder="Account, License, Key" className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none" />
        </div>
        <div>
          <label className="block text-xs font-black uppercase mb-2">Features (comma separated)</label>
          <input name="features" placeholder="4K, No Ads, Instant" className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black focus:outline-none" />
        </div>
      </div>

      <div className="flex gap-10">
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" name="trending" className="w-6 h-6 border-4 border-black rounded-lg accent-[#B9FF66]" />
          <span className="text-xs font-black uppercase">Trending Drop</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" name="featured" className="w-6 h-6 border-4 border-black rounded-lg accent-[#B9FF66]" />
          <span className="text-xs font-black uppercase">Featured Selection</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#B9FF66] border-4 border-black py-6 rounded-2xl font-black text-2xl uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50"
      >
        {loading ? "Creating Chaos..." : "Create Product"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function CategoryForm() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const categoryData = Object.fromEntries(formData.entries());

    const { error: insertError } = await supabase.from("categories").insert({
      name: categoryData.name,
      slug: categoryData.slug,
      icon: categoryData.icon || "solar:folder-bold",
      color: categoryData.color || "#ffffff",
      is_active: true
    });

    if (insertError) {
      alert(insertError.message);
    } else {
      router.push("/admin/categories");
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 premium-glass bg-white/5 border border-white/10 rounded-[40px] p-10 max-w-4xl text-white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Category Name</label>
            <input name="name" required className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Slug (URL)</label>
            <input name="slug" required className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Iconify Icon (e.g. solar:box-bold)</label>
            <input name="icon" defaultValue="solar:folder-bold" className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Brand Color (Hex)</label>
            <div className="flex gap-4">
              <input name="color" type="color" defaultValue="#BAFF66" className="w-16 h-14 bg-black/50 border border-white/10 rounded-2xl cursor-pointer p-1" />
              <input type="text" placeholder="#BAFF66" defaultValue="#BAFF66" className="flex-1 bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors" disabled />
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#BAFF66] text-black py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(186,255,102,0.2)]"
      >
        {loading ? "Manifesting..." : "Initialize Sector"}
      </button>
    </form>
  );
}

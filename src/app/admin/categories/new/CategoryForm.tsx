"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";

interface CategoryFormProps {
  initialCategory?: {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
  };
}

export default function CategoryForm({ initialCategory }: CategoryFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [color, setColor] = useState(initialCategory?.color || "#BAFF66");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const categoryData = Object.fromEntries(formData.entries());

    const fieldsToSave = {
      name: categoryData.name as string,
      slug: (categoryData.slug as string).trim().toLowerCase().replace(/\s+/g, "-"),
      icon: categoryData.icon as string || "solar:folder-bold",
      color: color,
      is_active: true
    };

    const response = await fetch(
      initialCategory ? `/api/admin/categories/${initialCategory.id}` : "/api/admin/categories",
      {
        method: initialCategory ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fieldsToSave),
      }
    );
    const result = await response.json();

    if (!response.ok) {
      setError(result.error || "Failed to save category.");
      setLoading(false);
    } else {
      router.push("/admin/categories");
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 premium-glass bg-white/5 border border-white/10 rounded-[40px] p-10 max-w-4xl text-white">
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400">
          <Icon icon="solar:danger-bold" className="text-lg shrink-0" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Category Name</label>
            <input
              name="name"
              required
              defaultValue={initialCategory?.name || ""}
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Slug (URL)</label>
            <input
              name="slug"
              required
              defaultValue={initialCategory?.slug || ""}
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Iconify Icon (e.g. solar:box-bold)</label>
            <input
              name="icon"
              defaultValue={initialCategory?.icon || "solar:folder-bold"}
              className="w-full bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-2">Brand Color (Hex)</label>
            <div className="flex gap-4">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-16 h-14 bg-black/50 border border-white/10 rounded-2xl cursor-pointer p-1"
              />
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="#BAFF66"
                className="flex-1 bg-black/50 border border-white/10 px-6 py-4 rounded-2xl font-black focus:outline-none focus:border-[#BAFF66]/50 transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => router.push("/admin/categories")}
          className="px-8 py-4 rounded-xl border border-white/10 text-zinc-400 font-black text-xs uppercase tracking-widest hover:bg-white/5 transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-[#BAFF66] text-black py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(186,255,102,0.2)]"
        >
          {loading ? "Manifesting..." : initialCategory ? "Update Sector" : "Initialize Sector"}
        </button>
      </div>
    </form>
  );
}

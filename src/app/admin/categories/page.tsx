import { createAdminClient } from "@/lib/supabase/admin";
import { Icon } from "@iconify/react";
import Link from "next/link";
import DeleteCategoryButton from "./DeleteCategoryButton";

export default async function AdminCategoriesList() {
  const supabase = createAdminClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*, products(id)")
    .order("name", { ascending: true });

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1.5">
            Sector <span className="text-[#BAFF66]">Matrix</span>
          </h1>
          <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">
            {categories?.length || 0} categories configured
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className="bg-[#BAFF66] text-black px-6 py-3 rounded-xl font-black uppercase text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-[0_0_25px_rgba(186,255,102,0.25)]"
        >
          <Icon icon="solar:add-circle-bold" className="text-base" /> New Category
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories?.map((c) => {
          const productCount = (c.products as any[])?.length || 0;
          return (
            <div
              key={c.id}
              className="bg-white/3 border border-white/8 rounded-3xl p-6 group hover:border-white/15 transition-all duration-200"
            >
              <div className="flex justify-between items-start mb-5">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center border"
                  style={{
                    backgroundColor: c.color ? `${c.color}15` : "rgba(255,255,255,0.04)",
                    borderColor: c.color ? `${c.color}35` : "rgba(255,255,255,0.1)",
                  }}
                >
                  <Icon
                    icon={c.icon || "solar:folder-bold"}
                    className="text-2xl"
                    style={{ color: c.color || "#fff" }}
                  />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Link
                    href={`/admin/categories/edit/${c.id}`}
                    className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-[#BAFF66] hover:border-[#BAFF66]/30 hover:bg-[#BAFF66]/8 transition-all text-xs"
                  >
                    <Icon icon="solar:pen-bold" />
                  </Link>
                  <DeleteCategoryButton categoryId={c.id} categoryName={c.name} />
                </div>
              </div>

              <h3 className="text-xl font-black uppercase tracking-tight text-white mb-1">{c.name}</h3>
              <p className="text-[9px] font-black uppercase text-zinc-600 tracking-widest mb-3">/{c.slug}</p>
              <div className="flex items-center gap-2">
                <Icon icon="solar:box-bold" className="text-zinc-700 text-xs" />
                <span className="text-[10px] font-black text-zinc-600">{productCount} product{productCount !== 1 ? "s" : ""}</span>
              </div>
            </div>
          );
        })}

        {/* Add new card */}
        <Link
          href="/admin/categories/new"
          className="border border-dashed border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center gap-3 text-zinc-700 hover:text-zinc-400 hover:border-white/20 hover:bg-white/2 transition-all group min-h-[160px]"
        >
          <Icon icon="solar:add-circle-bold" className="text-3xl group-hover:scale-110 transition-transform" />
          <span className="text-[9px] font-black uppercase tracking-widest">New Category</span>
        </Link>
      </div>

      {(!categories || categories.length === 0) && (
        <div className="py-24 text-center bg-white/2 border border-white/6 rounded-3xl">
          <Icon icon="solar:ghost-bold" className="text-6xl text-zinc-800 mx-auto mb-4" />
          <p className="text-zinc-500 font-bold">No categories yet.</p>
        </div>
      )}
    </div>
  );
}

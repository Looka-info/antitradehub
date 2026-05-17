import { createClient } from "@/lib/supabase/server";
import { Icon } from "@iconify/react";
import Link from "next/link";

export default async function AdminCategoriesList() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  return (
    <div className="animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
        <div>
           <h1 className="text-5xl font-black uppercase tracking-tighter text-white mb-2 leading-none">Sector <span className="text-gradient-accent">Matrix</span></h1>
           <p className="text-zinc-500 font-bold text-sm tracking-[0.2em] uppercase">Category Management</p>
        </div>
        <Link 
          href="/admin/categories/new" 
          className="premium-glass bg-[#BAFF66] text-black px-8 py-4 rounded-2xl font-black uppercase text-sm flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(186,255,102,0.3)]"
        >
          <Icon icon="solar:folder-with-files-bold" className="text-xl" /> Initialize Sector
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories?.map((c) => (
          <div key={c.id} className="premium-glass bg-white/5 border border-white/10 rounded-[30px] p-8 group hover:border-[#BAFF66]/30 transition-all">
            <div className="flex justify-between items-start mb-6">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center border border-white/10"
                style={{ backgroundColor: c.color ? `${c.color}20` : 'rgba(255,255,255,0.05)', borderColor: c.color ? `${c.color}40` : 'rgba(255,255,255,0.1)' }}
              >
                <Icon icon={c.icon || "solar:folder-bold"} className="text-3xl" style={{ color: c.color || '#fff' }} />
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Link href={`/admin/categories/edit/${c.id}`} className="w-8 h-8 rounded-lg premium-glass bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-[#BAFF66] transition-colors">
                  <Icon icon="solar:pen-bold" />
                </Link>
                <button className="w-8 h-8 rounded-lg premium-glass bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-red-500 transition-colors">
                  <Icon icon="solar:trash-bin-trash-bold" />
                </button>
              </div>
            </div>
            
            <h3 className="text-2xl font-black uppercase tracking-tighter text-white mb-2">{c.name}</h3>
            <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Slug: {c.slug}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

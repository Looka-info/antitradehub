import { createClient } from "@/lib/supabase/server";
import { Icon } from "@iconify/react";
import Link from "next/link";

export default async function AdminProductsList() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });

  return (
    <div className="animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
        <div>
           <h1 className="text-5xl font-black uppercase tracking-tighter text-white mb-2 leading-none">Asset <span className="text-gradient-accent">Manifest</span></h1>
           <p className="text-zinc-500 font-bold text-sm tracking-[0.2em] uppercase">Inventory Management</p>
        </div>
        <Link 
          href="/admin/products/new" 
          className="premium-glass bg-[#BAFF66] text-black px-8 py-4 rounded-2xl font-black uppercase text-sm flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(186,255,102,0.3)]"
        >
          <Icon icon="solar:add-circle-bold" className="text-xl" /> Register New Drop
        </Link>
      </div>

      <div className="premium-glass bg-white/5 border border-white/10 rounded-[45px] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-zinc-500 uppercase text-[10px] font-black tracking-[0.2em]">
                <th className="px-8 py-6">Identity</th>
                <th className="px-8 py-6">Sector</th>
                <th className="px-8 py-6">Valuation</th>
                <th className="px-8 py-6">Manifest Status</th>
                <th className="px-8 py-6">Classification</th>
                <th className="px-8 py-6 text-right">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products?.map((p) => (
                <tr key={p.id} className="hover:bg-[#BAFF66]/5 transition-all group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 premium-glass bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden group-hover:border-[#BAFF66]/30 transition-all">
                        <img src={p.thumbnail_url} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div>
                         <span className="font-black uppercase text-sm text-white group-hover:text-[#BAFF66] transition-colors">{p.name}</span>
                         <p className="text-[10px] font-bold text-zinc-600 mt-0.5">UID: {p.id.substr(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
                      {p.categories?.name || "Uncategorized"}
                    </span>
                  </td>
                  <td className="px-8 py-6 font-black text-white text-lg">${p.price}</td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                       <span className={`w-2 h-2 rounded-full ${p.stock_type === 'unlimited' ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-[#BAFF66] shadow-[0_0_10px_rgba(186,255,102,0.5)]'}`} />
                       <span className="text-xs font-black text-white uppercase">
                        {p.stock_type === 'unlimited' ? 'UNLIMITED' : `${p.stock_quantity} IN STOCK`}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-wrap gap-2">
                      {p.trending && <span className="bg-[#BAFF66]/10 text-[#BAFF66] text-[8px] font-black px-2 py-1 rounded-md border border-[#BAFF66]/30 uppercase tracking-tighter neon-glow">Trending</span>}
                      {p.featured && <span className="bg-purple-500/10 text-purple-400 text-[8px] font-black px-2 py-1 rounded-md border border-purple-500/30 uppercase tracking-tighter">Featured</span>}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-3">
                      <Link href={`/admin/products/edit/${p.id}`} className="w-10 h-10 premium-glass bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-[#BAFF66] hover:border-[#BAFF66]/30 hover:bg-[#BAFF66]/10 transition-all">
                        <Icon icon="solar:pen-bold" className="text-lg" />
                      </Link>
                      <button className="w-10 h-10 premium-glass bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-red-500 hover:border-red-500/30 hover:bg-red-500/10 transition-all">
                        <Icon icon="solar:trash-bin-trash-bold" className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

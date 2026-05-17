import { createClient } from "@/lib/supabase/server";
import { Icon } from "@iconify/react";
import Link from "next/link";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch some stats
  const { count: productCount } = await supabase.from("products").select("*", { count: "exact", head: true });
  const { data: salesData } = await supabase.from("orders").select("total_amount");
  const { count: lowStockCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("stock_type", "limited")
    .lt("stock_quantity", 10);

  const totalRevenue = salesData?.reduce((acc, curr) => acc + (curr.total_amount ? Number(curr.total_amount) : 0), 0) || 0;

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-16">
         <div>
            <h1 className="text-5xl font-black uppercase tracking-tighter text-white mb-2 leading-none">Command <span className="text-gradient-accent">Center</span></h1>
            <p className="text-zinc-500 font-bold text-sm tracking-[0.2em] uppercase">System Overview & Analytics</p>
         </div>
         <div className="premium-glass bg-[#BAFF66]/10 border border-[#BAFF66]/30 px-6 py-3 rounded-2xl flex items-center gap-3 neon-glow">
            <span className="w-2 h-2 bg-[#BAFF66] rounded-full animate-pulse shadow-[0_0_10px_#BAFF66]" />
            <span className="text-[10px] font-black text-[#BAFF66] uppercase tracking-widest">Systems Online</span>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="premium-glass bg-white/5 border border-white/10 rounded-[35px] p-8 group hover:border-[#BAFF66]/30 transition-all duration-500">
          <div className="flex justify-between items-start mb-6">
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-[#BAFF66]/10 group-hover:border-[#BAFF66]/30 transition-all">
                <Icon icon="solar:dollar-bold" className="text-2xl text-zinc-400 group-hover:text-[#BAFF66] transition-colors" />
            </div>
            <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Total Revenue</span>
          </div>
          <div className="text-5xl font-black tracking-tighter text-white group-hover:text-[#BAFF66] transition-colors">${totalRevenue.toLocaleString()}</div>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-[#BAFF66]">
             <Icon icon="solar:graph-up-bold" /> +12.5% from last cycle
          </div>
        </div>

        <div className="premium-glass bg-white/5 border border-white/10 rounded-[35px] p-8 group hover:border-[#BAFF66]/30 transition-all duration-500">
          <div className="flex justify-between items-start mb-6">
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-[#BAFF66]/10 group-hover:border-[#BAFF66]/30 transition-all">
                <Icon icon="solar:box-bold" className="text-2xl text-zinc-400 group-hover:text-[#BAFF66] transition-colors" />
            </div>
            <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Active Assets</span>
          </div>
          <div className="text-5xl font-black tracking-tighter text-white group-hover:text-[#BAFF66] transition-colors">{productCount || 0}</div>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">
             Digital Manifestations
          </div>
        </div>

        <div className="premium-glass bg-white/5 border border-white/10 rounded-[35px] p-8 group hover:border-red-500/30 transition-all duration-500">
          <div className="flex justify-between items-start mb-6">
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-red-500/10 group-hover:border-red-500/30 transition-all">
                <Icon icon="solar:danger-bold" className="text-2xl text-zinc-400 group-hover:text-red-500 transition-colors" />
            </div>
            <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Inventory Alerts</span>
          </div>
          <div className="text-5xl font-black tracking-tighter text-white group-hover:text-red-500 transition-colors">{lowStockCount || 0}</div>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-red-500 uppercase tracking-tighter">
             Requires Manifestation
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Sales */}
          <div className="premium-glass bg-white/5 border border-white/10 rounded-[40px] p-10">
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-2xl font-black uppercase tracking-tighter text-white">Recent Sales</h3>
               <button className="text-[10px] font-black text-zinc-500 hover:text-[#BAFF66] uppercase tracking-widest transition-colors">View All →</button>
            </div>
            <div className="space-y-6">
               {salesData && salesData.length > 0 ? (
                  salesData.slice(0, 5).map((sale, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center">
                             <Icon icon="solar:user-bold" className="text-zinc-500" />
                          </div>
                          <div>
                             <p className="text-sm font-black text-white">Anonymous User</p>
                             <p className="text-[10px] font-bold text-zinc-600">ID: ...{Math.random().toString(36).substr(-8)}</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-sm font-black text-[#BAFF66]">+${sale.total_amount}</p>
                          <p className="text-[10px] font-bold text-zinc-600 uppercase">Manifested</p>
                       </div>
                    </div>
                  ))
               ) : (
                  <div className="py-12 text-center">
                     <Icon icon="solar:ghost-bold" className="text-5xl text-zinc-800 mx-auto mb-4" />
                     <p className="text-zinc-600 font-bold italic">No recent sales data available yet.</p>
                  </div>
               )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="premium-glass bg-white/5 border border-white/10 rounded-[40px] p-10">
            <h3 className="text-2xl font-black uppercase tracking-tighter text-white mb-8">Rapid Actions</h3>
            <div className="grid grid-cols-2 gap-4">
               {[
                 { label: "New Product", icon: "solar:add-circle-bold", color: "bg-[#BAFF66]/10 text-[#BAFF66] border-[#BAFF66]/30", href: "/admin/products/new" },
                 { label: "Manage Sectors", icon: "solar:folder-with-files-bold", color: "bg-blue-500/10 text-blue-500 border-blue-500/30", href: "/admin/categories" },
                 { label: "Manage Users", icon: "solar:users-group-rounded-bold", color: "bg-purple-500/10 text-purple-500 border-purple-500/30", href: "/admin/customers" },
                 { label: "Settings", icon: "solar:settings-bold", color: "bg-zinc-500/10 text-zinc-400 border-zinc-500/30", href: "/admin/settings" },
               ].map((action) => (
                 <Link 
                   key={action.label}
                   href={action.href}
                   className={`p-6 rounded-3xl border ${action.color} flex flex-col items-center justify-center gap-4 hover:scale-[1.02] transition-all group`}
                 >
                    <Icon icon={action.icon} className="text-3xl group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">{action.label}</span>
                 </Link>
               ))}
            </div>
          </div>
      </div>
    </div>
  );
}

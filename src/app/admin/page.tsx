import { createClient } from "@/lib/supabase/server";
import { Icon } from "@iconify/react";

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
    <div>
      <h1 className="text-4xl font-black uppercase tracking-tighter mb-10">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-black uppercase text-zinc-400">Total Revenue</span>
            <Icon icon="solar:dollar-bold" className="text-3xl text-[#B9FF66]" />
          </div>
          <div className="text-5xl font-black tracking-tighter">${totalRevenue.toLocaleString()}</div>
        </div>

        <div className="bg-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-black uppercase text-zinc-400">Total Products</span>
            <Icon icon="solar:box-bold" className="text-3xl text-[#B9FF66]" />
          </div>
          <div className="text-5xl font-black tracking-tighter">{productCount || 0}</div>
        </div>

        <div className="bg-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-black uppercase text-zinc-400">Low Stock Alerts</span>
            <Icon icon="solar:danger-bold" className="text-3xl text-red-500" />
          </div>
          <div className="text-5xl font-black tracking-tighter">{lowStockCount || 0}</div>
        </div>
      </div>

      {/* Recent Activity Section (Placeholder) */}
      <div className="bg-white border-4 border-black rounded-[40px] p-10 brutalist-shadow">
        <h3 className="text-2xl font-black uppercase mb-6">Recent Sales</h3>
        <p className="text-zinc-500 font-bold italic">No recent sales data available yet.</p>
      </div>
    </div>
  );
}

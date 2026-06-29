import { createAdminClient } from "@/lib/supabase/admin";
import { Icon } from "@iconify/react";
import Link from "next/link";

export default async function AdminDashboard() {
  const supabase = createAdminClient();

  // Parallel data fetching for performance
  const [
    { count: productCount },
    { count: orderCount },
    { count: userCount },
    { count: lowStockCount },
    { data: recentOrders },
    { data: salesData },
    { data: categoryData },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("tokens").select("*", { count: "exact", head: true }),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("stock_type", "limited").lt("stock_quantity", 10),
    supabase.from("orders").select("id, customer_email, total_amount, status, created_at, order_items(products(name))").order("created_at", { ascending: false }).limit(6),
    supabase.from("orders").select("total_amount, created_at"),
    supabase.from("categories").select("id, name, products(id)"),
  ]);

  const totalRevenue = salesData?.reduce((acc, o) => acc + (Number(o.total_amount) || 0), 0) || 0;
  const paidOrders = salesData?.filter(o => o.total_amount).length || 0;
  const avgOrderValue = paidOrders > 0 ? totalRevenue / paidOrders : 0;

  const statCards = [
    {
      label: "Total Revenue",
      value: `$${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: "solar:dollar-bold",
      sub: `${paidOrders} completed orders`,
      color: "#BAFF66",
      glow: "rgba(186,255,102,0.15)",
    },
    {
      label: "Active Products",
      value: String(productCount || 0),
      icon: "solar:box-bold",
      sub: `${lowStockCount || 0} low stock alerts`,
      color: "#60a5fa",
      glow: "rgba(96,165,250,0.15)",
    },
    {
      label: "Total Orders",
      value: String(orderCount || 0),
      icon: "solar:bill-list-bold",
      sub: `Avg $${avgOrderValue.toFixed(2)} per order`,
      color: "#a78bfa",
      glow: "rgba(167,139,250,0.15)",
    },
    {
      label: "Registered Users",
      value: String(userCount || 0),
      icon: "solar:users-group-rounded-bold",
      sub: "Discord connected",
      color: "#f472b6",
      glow: "rgba(244,114,182,0.15)",
    },
  ];

  const quickActions = [
    { label: "New Product", icon: "solar:add-circle-bold", href: "/admin/products/new", color: "#BAFF66", bg: "rgba(186,255,102,0.1)", border: "rgba(186,255,102,0.25)" },
    { label: "New Category", icon: "solar:folder-with-files-bold", href: "/admin/categories/new", color: "#60a5fa", bg: "rgba(96,165,250,0.1)", border: "rgba(96,165,250,0.25)" },
    { label: "View Orders", icon: "solar:bill-list-bold", href: "/admin/orders", color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.25)" },
    { label: "Manage Users", icon: "solar:users-group-rounded-bold", href: "/admin/customers", color: "#f472b6", bg: "rgba(244,114,182,0.1)", border: "rgba(244,114,182,0.25)" },
    { label: "Token Manager", icon: "solar:key-bold", href: "/admin/tokens", color: "#fb923c", bg: "rgba(251,146,60,0.1)", border: "rgba(251,146,60,0.25)" },
    { label: "Settings", icon: "solar:settings-bold", href: "/admin/settings", color: "#94a3b8", bg: "rgba(148,163,184,0.1)", border: "rgba(148,163,184,0.25)" },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1.5">
            Command <span className="text-[#BAFF66]">Center</span>
          </h1>
          <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">System Overview &amp; Analytics</p>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <p className="text-[9px] font-bold text-zinc-700 mt-0.5">Live Data</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="relative bg-white/3 border border-white/8 rounded-3xl p-6 hover:border-white/15 transition-all duration-300 group overflow-hidden"
          >
            <div
              className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-60 transition-opacity group-hover:opacity-100"
              style={{ background: stat.glow }}
            />
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border"
                  style={{ background: stat.glow, borderColor: stat.color + "40" }}
                >
                  <Icon icon={stat.icon} className="text-lg" style={{ color: stat.color }} />
                </div>
                <span className="text-[9px] font-black uppercase text-zinc-600 tracking-widest">{stat.label}</span>
              </div>
              <div className="text-3xl font-black text-white tracking-tight mb-1.5" style={{ textShadow: `0 0 30px ${stat.glow}` }}>
                {stat.value}
              </div>
              <p className="text-[10px] font-bold text-zinc-600">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Row */}
      <div className="grid xl:grid-cols-3 gap-6">
        {/* Recent Orders - 2/3 width */}
        <div className="xl:col-span-2 bg-white/3 border border-white/8 rounded-3xl overflow-hidden">
          <div className="px-7 py-5 border-b border-white/6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Icon icon="solar:bill-list-bold" className="text-zinc-500 text-base" />
              <h3 className="text-sm font-black uppercase tracking-widest text-white">Recent Orders</h3>
            </div>
            <Link
              href="/admin/orders"
              className="text-[9px] font-black text-zinc-600 hover:text-[#BAFF66] uppercase tracking-widest transition-colors flex items-center gap-1"
            >
              View All <Icon icon="solar:arrow-right-bold" className="text-xs" />
            </Link>
          </div>

          <div className="divide-y divide-white/4">
            {recentOrders && recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div key={order.id} className="px-7 py-4 flex items-center justify-between hover:bg-white/2 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-xl bg-zinc-900 border border-white/8 flex items-center justify-center shrink-0">
                      <Icon icon="solar:user-bold" className="text-zinc-600 text-sm" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-white group-hover:text-[#BAFF66] transition-colors">
                        {order.customer_email || "Anonymous"}
                      </p>
                      <p className="text-[9px] font-bold text-zinc-700 mt-0.5">
                        {(order.order_items as any)?.map((i: any) => i.products?.name).filter(Boolean).join(", ") || "No items"} &middot; {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                        order.status === "paid"
                          ? "bg-[#BAFF66]/10 text-[#BAFF66] border-[#BAFF66]/25"
                          : "bg-zinc-500/10 text-zinc-500 border-white/8"
                      }`}
                    >
                      <span className={`w-1 h-1 rounded-full ${order.status === "paid" ? "bg-[#BAFF66]" : "bg-zinc-500"}`} />
                      {order.status}
                    </span>
                    <span className="text-sm font-black text-white">${order.total_amount}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center">
                <Icon icon="solar:ghost-bold" className="text-5xl text-zinc-800 mx-auto mb-3" />
                <p className="text-zinc-600 font-bold text-sm">No orders yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Alerts + Categories */}
        <div className="space-y-5">
          {/* Low Stock Alert */}
          {(lowStockCount || 0) > 0 && (
            <div className="bg-red-500/8 border border-red-500/20 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-red-500/15 border border-red-500/30 rounded-xl flex items-center justify-center">
                  <Icon icon="solar:danger-bold" className="text-red-400 text-sm" />
                </div>
                <div>
                  <p className="text-xs font-black text-red-400 uppercase tracking-widest">Stock Alert</p>
                  <p className="text-[9px] font-bold text-red-500/70">{lowStockCount} products low</p>
                </div>
              </div>
              <Link
                href="/admin/products"
                className="text-[9px] font-black text-red-400 hover:text-red-300 uppercase tracking-widest flex items-center gap-1 transition-colors"
              >
                Manage Inventory <Icon icon="solar:arrow-right-bold" className="text-xs" />
              </Link>
            </div>
          )}

          {/* Category Breakdown */}
          <div className="bg-white/3 border border-white/8 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h4 className="text-xs font-black text-white uppercase tracking-widest">Categories</h4>
              <Link href="/admin/categories" className="text-[9px] font-black text-zinc-600 hover:text-[#BAFF66] uppercase tracking-widest transition-colors">
                Manage
              </Link>
            </div>
            <div className="space-y-3">
              {categoryData?.slice(0, 5).map((cat) => {
                const count = (cat.products as any[])?.length || 0;
                const max = Math.max(...(categoryData?.map(c => (c.products as any[])?.length || 0) || [1]));
                const pct = max > 0 ? (count / max) * 100 : 0;
                return (
                  <div key={cat.id}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider">{cat.name}</span>
                      <span className="text-[10px] font-black text-zinc-500">{count}</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#BAFF66]/70 transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {(!categoryData || categoryData.length === 0) && (
                <p className="text-[10px] text-zinc-700 font-bold">No categories found.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/3 border border-white/8 rounded-3xl p-7">
        <h3 className="text-sm font-black uppercase tracking-widest text-white mb-5">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-3 p-4 rounded-2xl border hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 group text-center"
              style={{ background: action.bg, borderColor: action.border }}
            >
              <Icon icon={action.icon} className="text-2xl group-hover:scale-110 transition-transform" style={{ color: action.color }} />
              <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: action.color }}>{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

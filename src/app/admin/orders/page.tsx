import { createClient } from "@/lib/supabase/server";
import { Icon } from "@iconify/react";
import OrderStatusBadge from "./OrderStatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const [
    { data: orders },
    { count: totalCount },
    { data: revenueData },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("*, order_items(quantity, price_at_purchase, products(name, thumbnail_url))")
      .order("created_at", { ascending: false }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("total_amount, status"),
  ]);

  const totalRevenue = revenueData?.filter(o => o.status === "paid").reduce((acc, o) => acc + (Number(o.total_amount) || 0), 0) || 0;
  const paidCount = revenueData?.filter(o => o.status === "paid").length || 0;
  const pendingCount = revenueData?.filter(o => o.status !== "paid").length || 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1.5">
          Order <span className="text-[#BAFF66]">Manifests</span>
        </h1>
        <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">Transaction History &amp; Fulfillment</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Revenue", value: `$${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: "solar:dollar-bold", color: "#BAFF66" },
          { label: "Paid Orders", value: paidCount, icon: "solar:check-circle-bold", color: "#4ade80" },
          { label: "Pending Orders", value: pendingCount, icon: "solar:clock-circle-bold", color: "#fb923c" },
        ].map(s => (
          <div key={s.label} className="bg-white/3 border border-white/8 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center border" style={{ background: s.color + "15", borderColor: s.color + "30" }}>
              <Icon icon={s.icon} className="text-base" style={{ color: s.color }} />
            </div>
            <div>
              <p className="text-2xl font-black text-white">{s.value}</p>
              <p className="text-[9px] font-black uppercase tracking-widest text-zinc-600">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Orders table */}
      <div className="bg-white/3 border border-white/8 rounded-3xl overflow-hidden">
        <div className="px-7 py-5 border-b border-white/6">
          <h3 className="text-sm font-black uppercase tracking-widest text-white">{totalCount || 0} Total Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/2">
                {["Order ID", "Customer", "Items", "Total", "Status", "Date"].map(h => (
                  <th key={h} className="px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {orders?.map((order) => (
                <tr key={order.id} className="hover:bg-white/2 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-black text-zinc-400 font-mono bg-white/4 px-2 py-1 rounded-lg border border-white/6">
                      #{order.id.slice(0, 8)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-xs font-black text-white group-hover:text-[#BAFF66] transition-colors">
                        {order.customer_email || "Anonymous"}
                      </p>
                      <p className="text-[9px] font-bold text-zinc-700">UID: {order.user_id?.slice(0, 8) || "—"}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex -space-x-2">
                      {order.order_items?.slice(0, 3).map((item: any, i: number) => (
                        <div
                          key={i}
                          className="w-8 h-8 rounded-lg border border-white/15 bg-zinc-900 overflow-hidden ring-1 ring-black flex items-center justify-center text-[9px] font-black text-zinc-400"
                          title={item.products?.name}
                        >
                          {item.products?.thumbnail_url
                            ? <img src={item.products.thumbnail_url} alt="" className="w-full h-full object-cover" />
                            : item.products?.name?.charAt(0)
                          }
                        </div>
                      ))}
                      {(order.order_items?.length || 0) > 3 && (
                        <div className="w-8 h-8 rounded-lg border border-white/15 bg-zinc-900 ring-1 ring-black flex items-center justify-center text-[8px] font-black text-zinc-500">
                          +{order.order_items.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-black text-white">${order.total_amount}</span>
                  </td>
                  <td className="px-6 py-4">
                    <OrderStatusBadge orderId={order.id} currentStatus={order.status} />
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-[10px] font-black text-zinc-400">{new Date(order.created_at).toLocaleDateString()}</p>
                      <p className="text-[9px] font-bold text-zinc-700">{new Date(order.created_at).toLocaleTimeString()}</p>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(!orders || orders.length === 0) && (
          <div className="py-24 text-center">
            <Icon icon="solar:ghost-bold" className="text-6xl text-zinc-800 mx-auto mb-3" />
            <p className="text-zinc-600 font-bold">No orders yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

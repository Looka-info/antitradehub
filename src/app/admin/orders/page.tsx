import { createClient } from "@/lib/supabase/server";
import { Icon } from "@iconify/react";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*, products(name))")
    .order("created_at", { ascending: false });

  return (
    <div className="animate-fadeIn">
      <div className="mb-16">
        <h1 className="text-5xl font-black uppercase tracking-tighter text-white mb-2 leading-none">Order <span className="text-gradient-accent">Manifests</span></h1>
        <p className="text-zinc-500 font-bold text-sm tracking-[0.2em] uppercase">Transaction History & Fulfillment</p>
      </div>

      <div className="premium-glass bg-white/5 border border-white/10 rounded-[45px] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-zinc-500 uppercase text-[10px] font-black tracking-[0.2em]">
                <th className="px-8 py-6">Transaction ID</th>
                <th className="px-8 py-6">Identity</th>
                <th className="px-8 py-6">Assets</th>
                <th className="px-8 py-6">Valuation</th>
                <th className="px-8 py-6">Protocol Status</th>
                <th className="px-8 py-6 text-right">Manifested At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {orders?.map((order) => (
                <tr key={order.id} className="hover:bg-[#BAFF66]/5 transition-all group">
                  <td className="px-8 py-6">
                    <span className="font-black text-xs text-white group-hover:text-[#BAFF66] transition-colors uppercase tracking-widest">
                       {order.id.substr(0, 12)}...
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center">
                          <Icon icon="solar:user-bold" className="text-zinc-600" />
                       </div>
                       <div>
                          <p className="text-xs font-black text-white">{order.customer_email}</p>
                          <p className="text-[10px] font-bold text-zinc-600">UID: {order.user_id?.substr(0, 8)}</p>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex -space-x-3 overflow-hidden">
                       {order.order_items?.map((item: any, i: number) => (
                          <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-black bg-zinc-900 flex items-center justify-center text-[8px] font-black text-white border border-white/10" title={item.products?.name}>
                             {item.products?.name?.charAt(0)}
                          </div>
                       ))}
                       {order.order_items?.length > 3 && (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-[8px] font-black text-zinc-500 border border-white/10 ring-2 ring-black">
                             +{order.order_items.length - 3}
                          </div>
                       )}
                    </div>
                  </td>
                  <td className="px-8 py-6 font-black text-white text-lg">${order.total_amount}</td>
                  <td className="px-8 py-6">
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                      order.status === 'paid' 
                        ? 'bg-[#BAFF66]/10 text-[#BAFF66] border-[#BAFF66]/30 shadow-[0_0_15px_rgba(186,255,102,0.2)]' 
                        : 'bg-zinc-500/10 text-zinc-500 border-white/10'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${order.status === 'paid' ? 'bg-[#BAFF66] animate-pulse' : 'bg-zinc-500'}`} />
                      {order.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <p className="text-[10px] font-black text-zinc-500 uppercase">
                       {new Date(order.created_at).toLocaleDateString()}
                    </p>
                    <p className="text-[10px] font-bold text-zinc-600">
                       {new Date(order.created_at).toLocaleTimeString()}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(!orders || orders.length === 0) && (
          <div className="py-32 text-center">
             <Icon icon="solar:ghost-bold" className="text-7xl text-zinc-800 mx-auto mb-6" />
             <p className="text-zinc-500 font-bold italic text-lg">No orders have been manifested in the matrix yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

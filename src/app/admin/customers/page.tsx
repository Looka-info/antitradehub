import { createAdminClient } from "@/lib/supabase/admin";
import { Icon } from "@iconify/react";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const supabase = createAdminClient();

  const { data: customers } = await supabase
    .from("tokens")
    .select("user_id, username, updated_at, access_token")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1.5">
            Customer <span className="text-[#BAFF66]">Directory</span>
          </h1>
          <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">
            {customers?.length || 0} registered Discord users
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Users", value: customers?.length || 0, icon: "solar:users-group-rounded-bold", color: "#BAFF66" },
          { label: "Active This Week", value: customers?.filter(c => {
            const d = new Date(c.updated_at);
            const now = new Date();
            return (now.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
          }).length || 0, icon: "solar:graph-up-bold", color: "#60a5fa" },
          { label: "Active Today", value: customers?.filter(c => {
            const d = new Date(c.updated_at);
            const now = new Date();
            return d.toDateString() === now.toDateString();
          }).length || 0, icon: "solar:bolt-bold", color: "#f472b6" },
        ].map(s => (
          <div key={s.label} className="bg-white/3 border border-white/8 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center border" style={{ background: s.color + "18", borderColor: s.color + "35" }}>
              <Icon icon={s.icon} className="text-base" style={{ color: s.color }} />
            </div>
            <div>
              <p className="text-2xl font-black text-white">{s.value}</p>
              <p className="text-[9px] font-black uppercase tracking-widest text-zinc-600">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white/3 border border-white/8 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/6 bg-white/2">
                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600">User</th>
                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600">Discord ID</th>
                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600">Token Status</th>
                <th className="px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600 text-right">Last Seen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {customers && customers.length > 0 ? (
                customers.map((customer) => (
                  <tr key={customer.user_id} className="hover:bg-white/2 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-zinc-900 border border-white/8 flex items-center justify-center shrink-0">
                          <Icon icon="solar:user-bold" className="text-zinc-600" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-white group-hover:text-[#BAFF66] transition-colors">
                            {customer.username || "Unknown"}
                          </p>
                          <p className="text-[9px] font-bold text-zinc-700">Discord Member</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-black text-zinc-500 font-mono bg-white/4 border border-white/6 px-2.5 py-1 rounded-lg">
                        {customer.user_id}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                        customer.access_token
                          ? "bg-[#BAFF66]/8 text-[#BAFF66] border-[#BAFF66]/20"
                          : "bg-red-500/8 text-red-400 border-red-500/20"
                      }`}>
                        <span className={`w-1 h-1 rounded-full ${customer.access_token ? "bg-[#BAFF66] animate-pulse" : "bg-red-400"}`} />
                        {customer.access_token ? "Active" : "Revoked"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div>
                        <p className="text-[10px] font-black text-zinc-400">{new Date(customer.updated_at).toLocaleDateString()}</p>
                        <p className="text-[9px] font-bold text-zinc-700">{new Date(customer.updated_at).toLocaleTimeString()}</p>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-24 text-center">
                    <Icon icon="solar:ghost-bold" className="text-6xl text-zinc-800 mx-auto mb-3" />
                    <p className="text-zinc-600 font-bold">No users registered yet.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";

const STATUSES = ["pending", "paid", "shipped", "delivered", "refunded", "cancelled"];

const STATUS_STYLES: Record<string, string> = {
  paid:       "bg-[#BAFF66]/10 text-[#BAFF66] border-[#BAFF66]/25",
  pending:    "bg-amber-500/10 text-amber-400 border-amber-500/25",
  shipped:    "bg-blue-500/10 text-blue-400 border-blue-500/25",
  delivered:  "bg-green-500/10 text-green-400 border-green-500/25",
  refunded:   "bg-orange-500/10 text-orange-400 border-orange-500/25",
  cancelled:  "bg-red-500/10 text-red-400 border-red-500/25",
};

const DOT_STYLES: Record<string, string> = {
  paid:       "bg-[#BAFF66] animate-pulse",
  pending:    "bg-amber-400 animate-pulse",
  shipped:    "bg-blue-400",
  delivered:  "bg-green-400",
  refunded:   "bg-orange-400",
  cancelled:  "bg-red-400",
};

export default function OrderStatusBadge({ orderId, currentStatus }: { orderId: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus || "pending");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const updateStatus = async (newStatus: string) => {
    if (newStatus === status) { setOpen(false); return; }
    setLoading(true);
    const response = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (response.ok) {
      setStatus(newStatus);
    }
    setLoading(false);
    setOpen(false);
  };

  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;
  const dotStyle = DOT_STYLES[status] || DOT_STYLES.pending;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all hover:scale-105 ${style}`}
      >
        {loading
          ? <Icon icon="solar:spinner-bold" className="animate-spin" />
          : <span className={`w-1 h-1 rounded-full ${dotStyle}`} />
        }
        {status}
        <Icon icon="solar:alt-arrow-down-bold" className="text-[8px] opacity-60" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 top-full mt-1.5 left-0 bg-zinc-900 border border-white/15 rounded-xl overflow-hidden shadow-2xl min-w-[130px]">
            {STATUSES.map(s => (
              <button
                key={s}
                onClick={() => updateStatus(s)}
                className={`w-full text-left px-3 py-2.5 text-[9px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white/8 transition-colors ${
                  s === status ? "text-[#BAFF66]" : "text-zinc-400"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${DOT_STYLES[s] || "bg-zinc-500"}`} />
                {s}
                {s === status && <Icon icon="solar:check-bold" className="ml-auto text-[#BAFF66]" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

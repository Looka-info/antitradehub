"use client";

import { useCart } from "../../lib/store";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";

export default function CartPage() {
  const { cart, removeFromCart, updateLicenseTier, getCartTotal, getItemCount, formatPrice } = useCart();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
  }, []);

  const handleCheckout = async () => {
    if (!user) { window.location.href = "/login?redirect=/cart"; return; }
    setLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart }),
      });
      const data = await response.json();
      if (data.url) window.location.href = data.url;
      else throw new Error(data.error || "Failed to initiate checkout");
    } catch (error: any) {
      alert(error.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  if (getItemCount() === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#0a0a0a] relative overflow-hidden pt-24">
        <div className="absolute inset-0 bg-grid-pattern pointer-events-none" />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(186,255,102,0.2) 0%, transparent 70%)" }}
        />
        <div className="w-36 h-36 bg-white/5 border-2 border-white/10 rounded-[40px] flex items-center justify-center mb-10 rotate-6 relative z-10">
          <Icon icon="solar:bag-cross-bold-duotone" className="text-6xl text-zinc-400" />
        </div>
        <h1 className="text-5xl md:text-7xl font-black uppercase mb-6 tracking-tighter text-white relative z-10">
          Cart is an <span className="text-gradient-accent">Empty Void</span>
        </h1>
        <p className="text-xl font-medium text-zinc-500 mb-12 max-w-md relative z-10">
          Nothing here yet. Fill it with premium digital subscriptions.
        </p>
        <Link
          href="/products"
          className="bg-white/5 border border-white/10 text-white px-12 py-5 rounded-2xl font-black text-xl uppercase hover:bg-[#BAFF66] hover:text-black transition-all relative z-10 shadow-md"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#0a0a0a] min-h-screen pt-28 pb-20 relative">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end gap-6 mb-14">
          <div>
            <div className="section-badge mb-4">
              <Icon icon="solar:bag-bold" /> Shopping Bag
            </div>
            <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-white leading-none">
              Your <span className="text-gradient-accent">Loot</span>
            </h1>
          </div>
          <div className="flex items-center gap-5 mt-2 md:mt-0 md:ml-auto">
            <div className="bg-white/5 border border-white/10 px-5 py-2.5 rounded-xl flex items-center gap-3">
              <span className="text-zinc-400 font-black text-xs uppercase tracking-widest">Items</span>
              <span className="text-2xl font-black text-white">{getItemCount()}</span>
            </div>
            <Link href="/products" className="text-xs font-black uppercase text-zinc-400 hover:text-white transition-colors flex items-center gap-2 group">
              <Icon icon="solar:alt-arrow-left-bold" className="group-hover:-translate-x-1 transition-transform" />
              Continue Shopping
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Items */}
          <div className="lg:col-span-8 space-y-5">
            {cart.map((item) => (
              <div key={item.product.id} className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 flex flex-col md:flex-row gap-6 group hover:border-[#BAFF66] hover:shadow-[0_4px_24px_rgba(186,255,102,0.15)] transition-all">
                <div className="w-full md:w-48 aspect-[4/3] bg-white/5 rounded-2xl overflow-hidden shrink-0">
                  <img src={item.product.thumbnail} alt={item.product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>

                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-black text-xl uppercase tracking-tighter text-white">{item.product.name}</h3>
                        <p className="font-black text-lg text-white">{formatPrice(item.product.price)}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-950/30 hover:border-red-500/50 transition-all"
                      >
                        <Icon icon="solar:trash-bin-trash-bold" className="text-lg" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-5">
                      {item.product.format?.map((f, i) => (
                        <span key={i} className="text-[9px] font-black bg-white/5 px-2.5 py-1 border border-white/10 rounded-lg text-zinc-500 uppercase">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4 border-t border-white/10">
                    <div className="relative">
                      <select
                        value={item.licenseTier}
                        onChange={(e) => updateLicenseTier(item.product.id, e.target.value as any)}
                        className="appearance-none bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl font-black text-xs uppercase text-white focus:outline-none focus:border-[#BAFF66] pr-10 cursor-pointer"
                      >
                        <option value="personal" className="bg-[#0a0a0a] text-white">Personal Use</option>
                        <option value="commercial" className="bg-[#0a0a0a] text-white">Commercial Use</option>
                        <option value="extended" className="bg-[#0a0a0a] text-white">Extended License</option>
                      </select>
                      <Icon icon="solar:alt-arrow-down-bold" className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none text-sm" />
                    </div>
                    <div className="ml-auto text-right">
                      <p className="text-[9px] font-black text-zinc-400 uppercase mb-0.5">Price</p>
                      <span className="text-2xl font-black text-white">
                        {formatPrice(item.product.price * (item.licenseTier === "personal" ? 1 : item.licenseTier === "commercial" ? 2 : 5))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 sticky top-28 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-[#BAFF66] rounded-xl flex items-center justify-center">
                  <Icon icon="solar:bill-list-bold" className="text-white text-xl" />
                </div>
                <h2 className="text-xl font-black uppercase tracking-tighter text-white">Order Summary</h2>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-lg">
                  <span className="font-bold text-zinc-500">Subtotal</span>
                  <span className="font-black text-zinc-400">{formatPrice(getCartTotal())}</span>
                </div>
                <div className="flex justify-between font-bold text-sm uppercase tracking-wide">
                  <span className="text-zinc-400">Delivery Fee</span>
                  <span className="text-[#BAFF66]">FREE</span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-4xl font-black text-white tracking-tighter">{formatPrice(getCartTotal())}</span>
                  </div>
                  <span className="text-[9px] font-black text-[#BAFF66] uppercase animate-pulse">Ready ✓</span>
                </div>
              </div>

              <div className="space-y-3">
                {/* Promo */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="PROMO CODE"
                    className="w-full bg-white/5 border border-white/10 px-4 py-3.5 rounded-xl font-black text-xs uppercase text-white placeholder:text-zinc-400 focus:border-[#BAFF66] focus:outline-none transition-all"
                  />
                  <button className="absolute right-2 top-2 bg-[#BAFF66] text-black px-4 py-1.5 rounded-lg font-black text-[10px] uppercase hover:bg-white hover:text-black transition-all">
                    Apply
                  </button>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full bg-white/5 border border-white/10 text-white py-5 rounded-2xl font-black text-lg uppercase hover:bg-[#BAFF66] hover:text-black transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-sm"
                >
                  {loading ? (
                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Checkout <Icon icon="solar:alt-arrow-right-bold" className="text-xl" /></>
                  )}
                </button>

                {!user && (
                  <p className="text-[10px] text-center font-black text-[#BAFF66] uppercase tracking-wider">
                    ↑ Login required to proceed
                  </p>
                )}

                <p className="text-[9px] text-center font-black text-zinc-400 uppercase tracking-wider leading-relaxed px-2">
                  Final Sale. Digital assets are non-refundable.
                </p>

                {/* Trust badges */}
                <div className="flex items-center justify-center gap-6 pt-4 mt-2 border-t border-white/10">
                  {[
                    { icon: "solar:shield-check-bold", label: "Secure" },
                    { icon: "solar:bolt-bold", label: "Instant" },
                    { icon: "solar:lock-bold", label: "Encrypted" },
                  ].map((b) => (
                    <div key={b.label} className="flex flex-col items-center gap-1.5">
                      <Icon icon={b.icon} className="text-[#BAFF66] text-xl" />
                      <span className="text-[8px] font-black text-zinc-400 uppercase">{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

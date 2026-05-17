"use client";

import { useCart } from "../../lib/store";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function CheckoutPage() {
  const { cart, getCartTotal, clearCart, formatPrice } = useCart();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
      }
      setLoadingAuth(false);
    });
  }, []);

  const handlePay = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    setIsProcessing(true);
    
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cart }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create checkout session");
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("There was a problem processing your checkout. Please try again.");
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-4xl font-black uppercase mb-8">Cart is empty</h1>
        <Link href="/products" className="bg-[#B9FF66] border-4 border-black px-10 py-5 rounded-2xl font-black text-xl uppercase brutalist-shadow transition-all">
          Back to Catalog
        </Link>
      </div>
    );
  }

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Icon icon="solar:refresh-linear" className="animate-spin text-4xl" />
      </div>
    );
  }

  return (
    <div className="bg-[#0a0a0a] min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-5xl font-black uppercase mb-12 tracking-tighter text-center">
          Checkout
        </h1>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Form */}
          <div className="space-y-8">
            {!user ? (
              <div className="bg-[#050505] border-4 border-black rounded-[30px] p-8 brutalist-shadow text-center">
                <h2 className="text-2xl font-black uppercase mb-4 text-white">Login Required</h2>
                <p className="text-zinc-500 font-bold mb-6 text-sm">
                  You must be logged in with Discord to checkout, so your assets can be added to your account.
                </p>
                <Link href="/login" className="inline-flex w-full bg-[#5865F2] text-white border-4 border-black p-4 rounded-2xl font-black text-xl brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all items-center justify-center gap-3">
                  <Icon icon="logos:discord-icon" className="text-2xl" />
                  Login with Discord
                </Link>
              </div>
            ) : (
              <div className="bg-[#050505] border-4 border-black rounded-[30px] p-8 brutalist-shadow">
                <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3 text-white">
                  <Icon icon="solar:user-bold-duotone" className="text-[#B9FF66] bg-white/5 rounded-full p-1" />
                  Account
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black uppercase mb-2 text-zinc-400">Connected Discord Email</label>
                    <input 
                      type="email" 
                      value={user.email || ""}
                      readOnly
                      disabled
                      className="w-full bg-white/5 border-2 border-white/10 text-white/50 px-4 py-3 rounded-xl font-bold opacity-50 cursor-not-allowed focus:outline-none"
                    />
                    <p className="text-[10px] font-bold text-zinc-500 mt-2">Assets will be tied to your Discord account.</p>
                  </div>
                </div>
              </div>
            )}

            <button 
              onClick={handlePay}
              disabled={isProcessing || !user}
              className="w-full bg-[#B9FF66] text-black border-4 border-black py-6 rounded-2xl font-black text-2xl uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none disabled:opacity-50 disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-none transition-all flex items-center justify-center gap-3"
            >
              {isProcessing ? (
                <>
                  <Icon icon="solar:refresh-linear" className="animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : !user ? (
                <>
                  <Icon icon="solar:lock-bold" />
                  Login to Pay
                </>
              ) : (
                <>
                  <Icon icon="solar:bag-heart-bold" />
                  Pay & Download
                </>
              )}
            </button>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <div className="bg-[#050505] text-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
              <h2 className="text-xl font-black uppercase mb-6 text-[#B9FF66]">Order Summary</h2>
              <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between items-center text-sm">
                    <div className="flex flex-col">
                      <span className="font-black uppercase tracking-tight text-white">{item.product.name}</span>
                      <span className="text-[10px] opacity-60 uppercase text-zinc-400">{item.licenseTier} License</span>
                    </div>
                    <span className="font-black text-white">
                      {formatPrice(item.product.price * (item.licenseTier === "personal" ? 1 : item.licenseTier === "commercial" ? 2 : 5))}
                    </span>
                  </div>
                ))}
              </div>
              <div className="h-px bg-white/10 w-full mb-6" />
              <div className="flex justify-between text-2xl font-black">
                <span>Total</span>
                <span className="text-[#B9FF66]">${getCartTotal()}</span>
              </div>
            </div>

            <div className="bg-[#050505] text-zinc-300 border-4 border-black rounded-[20px] p-6 italic font-bold text-center brutalist-shadow">
              "No shipping. No waiting. <br/> Just pure digital chaos."
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useCart } from "../../lib/store";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { calculateLicensePrice } from "@/lib/pricing";
import { toast } from "sonner";

export default function CheckoutPage() {
  const { cart, getCartTotal, formatPrice } = useCart();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "skrill">("stripe");
  const { user, loading: loadingAuth } = useAuth();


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
        body: JSON.stringify({ cart, paymentMethod }),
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
      toast.error(error instanceof Error ? error.message : "There was a problem processing your checkout. Please try again.");
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-4xl font-black uppercase mb-8">Cart is empty</h1>
        <Link href="/products" className="bg-[#BAFF66] text-black px-10 py-5 rounded-2xl font-black text-xl uppercase hover:bg-white transition-all shadow-[0_4px_25px_rgba(186,255,102,0.2)]">
          Back to Catalog
        </Link>
      </div>
    );
  }

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Icon icon="solar:refresh-linear" className="animate-spin text-4xl text-[#BAFF66]" />
      </div>
    );
  }

  return (
    <div className="bg-[#050505] min-h-screen py-20 text-white">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-5xl font-black uppercase mb-12 tracking-tighter text-center">
          Checkout
        </h1>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Form */}
          <div className="space-y-8">
            {!user ? (
              <div className="bg-[#0a0a0a] border border-white/10 rounded-[30px] p-8 shadow-xl text-center">
                <h2 className="text-2xl font-black uppercase mb-4 text-white">Login Required</h2>
                <p className="text-zinc-500 font-bold mb-6 text-sm">
                  You must be logged in to checkout, so your assets can be added to your account.
                </p>
                <Link href="/login" className="inline-flex w-full bg-[#5865F2] text-white p-4 rounded-2xl font-black text-xl hover:bg-[#4752C4] transition-all items-center justify-center gap-3">
                  <Icon icon="logos:discord-icon" className="text-2xl" />
                  Login
                </Link>
              </div>
            ) : (
              <div className="bg-[#0a0a0a] border border-white/10 rounded-[30px] p-8 shadow-xl">
                <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3 text-white">
                  <Icon icon="solar:user-bold-duotone" className="text-[#BAFF66] bg-white/5 rounded-full p-1" />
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
                      className="w-full bg-white/5 border border-white/10 text-white/50 px-4 py-3 rounded-xl font-bold opacity-50 cursor-not-allowed focus:outline-none"
                    />
                    <p className="text-[10px] font-bold text-zinc-500 mt-2">Assets will be tied to your account.</p>
                  </div>
                </div>
              </div>
            )}

            {user && (
              <div className="bg-[#0a0a0a] border border-white/10 rounded-[30px] p-8 shadow-xl">
                <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3 text-white">
                  <Icon icon="solar:card-2-bold-duotone" className="text-[#BAFF66] bg-white/5 rounded-full p-1" />
                  Payment Method
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("stripe")}
                    className={`p-6 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-3 cursor-pointer ${
                      paymentMethod === "stripe"
                        ? "border-[#BAFF66] bg-[#BAFF66]/5 text-white"
                        : "border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    <Icon icon="logos:stripe" className="text-3xl h-8" />
                    <span className="text-xs font-black uppercase tracking-wider">Credit / Debit Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("skrill")}
                    className={`p-6 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-3 cursor-pointer ${
                      paymentMethod === "skrill"
                        ? "border-[#BAFF66] bg-[#BAFF66]/5 text-white"
                        : "border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    <Icon icon="logos:skrill" className="text-3xl h-8" />
                    <span className="text-xs font-black uppercase tracking-wider">Skrill Wallet</span>
                  </button>
                </div>
              </div>
            )}

            <button 
              onClick={handlePay}
              disabled={isProcessing || !user}
              className="w-full bg-[#BAFF66] text-black py-6 rounded-2xl font-black text-2xl uppercase hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-[0_4px_25px_rgba(186,255,102,0.25)]"
            >
              {isProcessing ? (
                <>
                  <Icon icon="solar:refresh-linear" className="animate-spin text-black" />
                  {paymentMethod === "stripe" ? "Redirecting to Stripe..." : "Redirecting to Skrill..."}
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
            <div className="bg-[#0a0a0a] border border-white/10 rounded-[30px] p-8 shadow-xl">
              <h2 className="text-xl font-black uppercase mb-6 text-[#BAFF66]">Order Summary</h2>
              <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar text-white">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between items-center text-sm">
                    <div className="flex flex-col">
                      <span className="font-black uppercase tracking-tight text-white">{item.product.name}</span>
                      <span className="text-[10px] opacity-60 uppercase text-zinc-400">{item.licenseTier} License</span>
                    </div>
                    <span className="font-black text-white">
                      {formatPrice(calculateLicensePrice(item.product.price, item.licenseTier) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="h-px bg-white/10 w-full mb-6" />
              <div className="flex justify-between text-2xl font-black text-white">
                <span>Total</span>
                <span className="text-[#BAFF66]">{formatPrice(getCartTotal())}</span>
              </div>
            </div>

            <div className="bg-[#0a0a0a] text-zinc-300 border border-white/10 rounded-[20px] p-6 italic font-bold text-center">
              &quot;No shipping. No waiting. <br/> Just pure digital chaos.&quot;
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

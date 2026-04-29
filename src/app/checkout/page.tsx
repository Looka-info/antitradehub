"use client";

import { useCart } from "../../lib/store";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function CheckoutPage() {
  const { cart, getCartTotal, clearCart } = useCart();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = () => {
    setIsProcessing(true);
    // Mock payment processing
    setTimeout(() => {
      clearCart();
      router.push("/downloads?success=true");
    }, 2000);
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

  return (
    <div className="bg-[#f3f4f6] min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-5xl font-black uppercase mb-12 tracking-tighter text-center">
          Checkout
        </h1>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Form */}
          <div className="space-y-8">
            <div className="bg-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
              <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
                <Icon icon="solar:letter-bold-duotone" className="text-[#B9FF66] bg-black rounded-full p-1" />
                Delivery
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-black uppercase mb-2">Email Address</label>
                  <input 
                    type="email" 
                    placeholder="you@creator.com"
                    className="w-full bg-[#f3f4f6] border-2 border-black px-4 py-3 rounded-xl font-bold focus:outline-none focus:ring-4 focus:ring-[#B9FF66] transition-all"
                  />
                  <p className="text-[10px] font-bold text-zinc-400 mt-2">Assets will be sent here and added to your library.</p>
                </div>
              </div>
            </div>

            <div className="bg-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
              <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
                <Icon icon="solar:card-bold-duotone" className="text-[#B9FF66] bg-black rounded-full p-1" />
                Payment
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-black uppercase mb-2">Card Details</label>
                    <div className="w-full bg-[#f3f4f6] border-2 border-black px-4 py-3 rounded-xl font-bold flex items-center justify-between opacity-50">
                      <span>4242 4242 4242 4242</span>
                      <Icon icon="solar:lock-bold" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase mb-2">Expiry</label>
                    <div className="w-full bg-[#f3f4f6] border-2 border-black px-4 py-3 rounded-xl font-bold opacity-50">
                      MM / YY
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase mb-2">CVC</label>
                    <div className="w-full bg-[#f3f4f6] border-2 border-black px-4 py-3 rounded-xl font-bold opacity-50">
                      ***
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full bg-[#B9FF66] border-4 border-black py-6 rounded-2xl font-black text-2xl uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none disabled:opacity-50 disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-none transition-all flex items-center justify-center gap-3"
            >
              {isProcessing ? (
                <>
                  <Icon icon="solar:refresh-linear" className="animate-spin" />
                  Processing...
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
            <div className="bg-black text-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
              <h2 className="text-xl font-black uppercase mb-6 text-[#B9FF66]">Order Summary</h2>
              <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between items-center text-sm">
                    <div className="flex flex-col">
                      <span className="font-black uppercase tracking-tight">{item.product.name}</span>
                      <span className="text-[10px] opacity-60 uppercase">{item.licenseTier} License</span>
                    </div>
                    <span className="font-black">
                      ${item.product.price * (item.licenseTier === "personal" ? 1 : item.licenseTier === "commercial" ? 2 : 5)}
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

            <div className="bg-white border-4 border-black rounded-[20px] p-6 italic font-bold text-center">
              "No shipping. No waiting. <br/> Just pure digital chaos."
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

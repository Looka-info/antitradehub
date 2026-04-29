"use client";

import { useCart } from "../../lib/store";
import { Icon } from "@iconify/react";
import Link from "next/link";

export default function CartPage() {
  const { cart, removeFromCart, updateLicenseTier, getCartTotal, getItemCount } = useCart();

  if (getItemCount() === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-32 h-32 bg-[#B9FF66] border-4 border-black rounded-[30px] flex items-center justify-center mb-8 rotate-12 brutalist-shadow">
          <Icon icon="solar:bag-cross-bold-duotone" className="text-6xl text-black" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black uppercase mb-4 tracking-tighter">Your cart is an empty void.</h1>
        <p className="text-xl font-bold text-zinc-500 mb-12">Fill it with chaos and build something great.</p>
        <Link 
          href="/products" 
          className="bg-[#B9FF66] border-4 border-black px-10 py-5 rounded-2xl font-black text-xl uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
        >
          Go to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#f3f4f6] min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-6 mb-16">
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter">
            Your <span className="text-[#B9FF66]" style={{ ["WebkitTextStroke" as any]: "2px black" }}>Loot</span>
          </h1>
          <div className="bg-black text-[#B9FF66] w-10 h-10 rounded-full flex items-center justify-center font-black text-sm border-2 border-black">
            {getItemCount()}
          </div>
          <div className="flex-1" />
          <Link href="/products" className="text-sm font-black uppercase text-zinc-400 hover:text-black transition-colors flex items-center gap-2">
            <Icon icon="solar:alt-arrow-left-bold" /> Continue Shopping
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-6">
            {cart.map((item) => (
              <div key={item.product.id} className="bg-white border-4 border-black rounded-[30px] p-6 brutalist-shadow flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-40 aspect-video bg-zinc-100 border-2 border-black rounded-2xl overflow-hidden shrink-0">
                  <img src={item.product.thumbnail} alt={item.product.name} className="w-full h-full object-cover" />
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-2xl font-black tracking-tighter uppercase">{item.product.name}</h3>
                    <button 
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-2 hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-colors"
                    >
                      <Icon icon="solar:trash-bin-trash-bold" className="text-2xl" />
                    </button>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 mb-4">
                    <span className="text-xs font-bold bg-[#f3f4f6] px-3 py-1 border border-black/10 rounded-full">
                      {item.product.category}
                    </span>
                    <span className="text-xs font-bold text-zinc-400">
                      {item.product.format[0]}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <select 
                      value={item.licenseTier}
                      onChange={(e) => updateLicenseTier(item.product.id, e.target.value as any)}
                      className="bg-white border-2 border-black px-4 py-2 rounded-xl font-bold text-sm focus:outline-none"
                    >
                      <option value="personal">Personal License</option>
                      <option value="commercial">Commercial License</option>
                      <option value="extended">Extended License</option>
                    </select>
                    <span className="text-xl font-black ml-auto">
                      ${item.product.price * (item.licenseTier === "personal" ? 1 : item.licenseTier === "commercial" ? 2 : 5)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="bg-black text-white border-4 border-black rounded-[40px] p-8 brutalist-shadow sticky top-32">
              <h2 className="text-2xl font-black uppercase mb-8 text-[#B9FF66]">Summary</h2>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between font-bold text-lg">
                  <span className="opacity-60">Subtotal</span>
                  <span>${getCartTotal()}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span className="opacity-60">Tax</span>
                  <span>$0.00</span>
                </div>
                <div className="h-px bg-white/20 w-full my-4" />
                <div className="flex justify-between text-3xl font-black">
                  <span>Total</span>
                  <span className="text-[#B9FF66]">${getCartTotal()}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Discount code" 
                    className="w-full bg-zinc-900 border-2 border-white/20 px-4 py-4 rounded-xl font-bold text-sm focus:border-[#B9FF66] outline-none"
                  />
                  <button className="absolute right-2 top-2 bg-[#B9FF66] text-black px-4 py-2 rounded-lg font-black text-xs uppercase">
                    Apply
                  </button>
                </div>
                
                <Link 
                  href="/checkout"
                  className="block w-full bg-[#B9FF66] text-black text-center border-4 border-black py-6 rounded-2xl font-black text-xl uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                >
                  Checkout
                </Link>
                
                <p className="text-[10px] text-center font-bold opacity-40 uppercase tracking-widest">
                  No refunds on digital goods. Check the formats before buying.
                </p>

                {/* Trust badges */}
                <div className="flex items-center justify-center gap-4 pt-4 mt-4 border-t border-white/10">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-zinc-500">
                    <Icon icon="solar:shield-check-bold" className="text-[#B9FF66]" /> Secure
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-zinc-500">
                    <Icon icon="solar:bolt-bold" className="text-[#B9FF66]" /> Instant
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-zinc-500">
                    <Icon icon="solar:lock-bold" className="text-[#B9FF66]" /> Encrypted
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

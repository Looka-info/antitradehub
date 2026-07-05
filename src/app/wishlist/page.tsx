"use client";

import { useCart } from "@/lib/store";
import ProductGrid from "@/components/ProductGrid";
import { Icon } from "@iconify/react";
import Link from "next/link";

export default function WishlistPage() {
  const { wishlist, addToCart, clearWishlist } = useCart();

  return (
    <div className="bg-[#050505] min-h-screen pb-20 pt-20">
      {/* Header */}
      <section className="bg-transparent border-b border-white/10 pt-6 pb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern pointer-events-none" />
        <div
          className="absolute top-0 left-0 w-[500px] h-[500px] pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(186,255,102,0.2) 0%, transparent 70%)" }}
        />
        <div className="max-w-7xl mx-auto px-6 text-center md:text-left relative z-10">
          <div className="section-badge mb-5 inline-flex">
            <Icon icon="solar:heart-bold" /> FOR LATER
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase mb-6 text-white">
            Your <span className="text-red-500">Heart&apos;s</span> Desire
          </h1>
          <p className="text-xl font-medium max-w-2xl text-zinc-500">
            {wishlist.length === 0
              ? "Your wishlist is empty. Go find some premium assets to love."
              : `You have ${wishlist.length} assets saved for later.`}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-16">
        {wishlist.length === 0 ? (
          <div className="text-center py-24 bg-[#0a0a0a] border border-white/10 rounded-[40px] shadow-xl">
            <Icon icon="solar:ghost-bold-duotone" className="text-8xl text-zinc-600 mx-auto mb-8" />
            <h2 className="text-3xl font-black uppercase mb-4 text-white">Empty Echoes</h2>
            <p className="text-zinc-500 mb-8 font-medium">Nothing to see here... yet.</p>
            <Link
              href="/products"
              className="inline-flex items-center gap-3 bg-[#BAFF66] text-black px-8 py-4 rounded-2xl font-black text-lg uppercase hover:bg-white hover:text-black transition-all shadow-sm"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Wishlist Actions */}
            <div className="flex items-center justify-between">
              <span className="font-black text-sm uppercase text-zinc-400">
                {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    wishlist.forEach((p) => addToCart(p, "personal"));
                  }}
                  className="bg-[#BAFF66] text-black px-6 py-3 rounded-xl font-black text-sm uppercase hover:bg-white hover:text-black transition-all flex items-center gap-2"
                >
                  <Icon icon="solar:bag-plus-bold" /> Add All to Cart
                </button>
                <button
                  onClick={() => clearWishlist()}
                  className="bg-white/5 border border-white/10 text-zinc-400 px-6 py-3 rounded-xl font-black text-sm uppercase hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 transition-colors flex items-center gap-2"
                >
                  <Icon icon="solar:trash-bin-trash-bold" /> Clear All
                </button>
              </div>
            </div>
            <ProductGrid products={wishlist} />
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useCart } from "@/lib/store";
import ProductGrid from "@/components/ProductGrid";
import { Icon } from "@iconify/react";
import Link from "next/link";

export default function WishlistPage() {
  const { wishlist, addToCart, clearWishlist } = useCart();

  return (
    <div className="bg-[#f3f4f6] min-h-screen">
      {/* Header */}
      <section className="bg-white border-b-4 border-black py-20">
        <div className="max-w-7xl mx-auto px-6 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-black text-[#B9FF66] px-4 py-2 rounded-full font-black text-xs uppercase mb-6">
            <Icon icon="solar:heart-bold" /> FOR LATER
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-6">
            Your <span className="text-red-500" style={{ ["WebkitTextStroke" as any]: "2px black" }}>Heart's</span> Desire
          </h1>
          <p className="text-2xl font-bold max-w-2xl text-zinc-600 uppercase">
            {wishlist.length === 0 
              ? "Your wishlist is empty. Go find some chaos to love." 
              : `You have ${wishlist.length} chaotic assets saved for later.`}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-20">
        {wishlist.length === 0 ? (
          <div className="text-center py-24 bg-white border-4 border-black rounded-[40px] brutalist-shadow">
            <Icon icon="solar:ghost-bold-duotone" className="text-9xl text-zinc-200 mx-auto mb-8" />
            <h2 className="text-4xl font-black uppercase mb-6">Empty Echoes</h2>
            <Link 
              href="/products"
              className="inline-flex items-center gap-3 bg-black text-[#B9FF66] px-10 py-5 rounded-3xl font-black text-xl uppercase border-4 border-black brutalist-shadow hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Wishlist Actions */}
            <div className="flex items-center justify-between">
              <span className="font-black text-sm uppercase text-zinc-500">
                {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    wishlist.forEach((p) => addToCart(p, "personal"));
                  }}
                  className="bg-[#B9FF66] border-2 border-black px-6 py-3 rounded-xl font-black text-sm uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-2"
                >
                  <Icon icon="solar:bag-plus-bold" /> Add All to Cart
                </button>
                <button
                  onClick={() => clearWishlist()}
                  className="bg-white border-2 border-black px-6 py-3 rounded-xl font-black text-sm uppercase hover:bg-red-50 hover:text-red-500 transition-colors flex items-center gap-2"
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

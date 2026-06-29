"use client";

import { useRef, useCallback } from "react";
import { DigitalProduct } from "../types";
import { Icon } from "@iconify/react";
import { useCart } from "../lib/store";
import Link from "next/link";
import gsap from "gsap";

interface ProductCardProps {
  product: DigitalProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, formatPrice } = useCart();
  const cardRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleMouseEnter = useCallback(() => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      y: -6,
      scale: 1.02,
      boxShadow: "0 12px 40px rgba(186,255,102,0.25), 0 0 0 1px #BAFF66",
      duration: 0.4,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      y: 0,
      scale: 1,
      boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
      duration: 0.3,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, []);

  const handleAddToCart = useCallback(() => {
    addToCart(product, "personal");
    if (btnRef.current) {
      gsap.fromTo(btnRef.current, { scale: 1 }, { scale: 1.08, duration: 0.15, yoyo: true, repeat: 1, ease: "elastic.out(1, 0.3)" });
    }
  }, [addToCart, product]);

  const wishlisted = isInWishlist(product.id);

  return (
    <div
      ref={cardRef}
      className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex flex-col gap-4 group"
      style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      role="article"
      tabIndex={0}
      aria-label={`${product.name} – ${formatPrice(product.price)}`}
    >
      {/* Thumbnail */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-video bg-white/5 rounded-xl overflow-hidden border border-white/10"
        aria-label={`View details for ${product.name}`}
      >
        <img
          src={product.thumbnail}
          alt={`${product.name} preview`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Quick View Hover Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300 backdrop-blur-[2px]">
          <span className="bg-[#BAFF66] text-black font-black text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 translate-y-3 group-hover:translate-y-0 transition-transform duration-300">
            <Icon icon="solar:eye-bold" className="text-sm" /> Quick View
          </span>
        </div>
        <div className="absolute top-2 left-2 flex items-center gap-1.5">
          <span className="bg-[#BAFF66] text-black px-2.5 py-0.5 text-[9px] font-black rounded-full uppercase tracking-wider">
            {product.category}
          </span>
          {product.trending && (
            <span className="bg-[#BAFF66]/10 text-[#BAFF66] border border-[#BAFF66]/30 px-2 py-0.5 text-[9px] font-black rounded-full flex items-center gap-0.5 uppercase tracking-wider">
              <Icon icon="solar:fire-bold" /> HOT
            </span>
          )}
          {product.stockType === "limited" && product.stockQuantity !== undefined && product.stockQuantity <= 10 && (
            <span className="bg-red-500 text-white px-2 py-0.5 text-[9px] font-black rounded-full uppercase tracking-wider animate-pulse">
              Low Stock
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product); }}
          className={`absolute bottom-2 right-2 p-1.5 rounded-lg border transition-all z-10 ${
            wishlisted
              ? "bg-red-50 text-red-500 border-red-200"
              : "bg-black/50 text-zinc-400 border-black/10 hover:text-red-400 hover:border-red-200"
          }`}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wishlisted}
        >
          <Icon icon={wishlisted ? "solar:heart-bold" : "solar:heart-linear"} className="text-base" />
        </button>
      </Link>

      {/* Info */}
      <div className="flex flex-col gap-1.5 flex-1">
        <div className="flex justify-between items-start gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="text-base font-black tracking-tight leading-snug text-white hover:text-[#BAFF66] transition-colors line-clamp-2 flex-1"
          >
            {product.name}
          </Link>
          <span className="bg-[#BAFF66] text-black font-black text-sm px-2.5 py-1 rounded-lg shrink-0">
            {formatPrice(product.price)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-zinc-400 font-medium">by {product.author?.name || "Anti Tradehub"}</p>
          <div className="flex items-center gap-2">
            {product.salesCount !== undefined && product.salesCount > 0 && (
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{product.salesCount} sold</span>
            )}
            <div className="flex items-center gap-0.5">
              <Icon icon="solar:star-bold" className="text-xs text-[#BAFF66]" />
              <span className="text-[10px] font-black text-zinc-500">{product.rating || "5.0"}</span>
            </div>
          </div>
        </div>
      </div>


      {/* Format tags */}
      <div className="flex flex-wrap gap-1.5">
        {product.format?.slice(0, 3).map((f) => (
          <span key={f} className="text-[9px] font-bold text-zinc-400 border border-white/10 bg-white/5 px-2 py-0.5 rounded">
            {f}
          </span>
        ))}
      </div>

      {/* Add to cart */}
      <button
        data-burst="love"
        ref={btnRef}
        onClick={handleAddToCart}
        className="w-full bg-white/10 text-white border-2 border-transparent py-2.5 rounded-xl font-black text-sm uppercase hover:bg-[#BAFF66] hover:text-black hover:border-[#BAFF66] transition-all duration-300 flex items-center justify-center gap-2"
        aria-label={`Add ${product.name} to cart`}
      >
        <Icon icon="solar:bag-plus-linear" className="text-lg" />
        Add to Loot
      </button>
    </div>
  );
}

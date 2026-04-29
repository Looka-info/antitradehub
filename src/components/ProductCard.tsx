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
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const cardRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  /* ---------- GSAP Micro-Interactions ---------- */
  const handleMouseEnter = useCallback(() => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      y: -8,
      scale: 1.02,
      borderColor: "#B9FF66",
      borderWidth: 6,
      boxShadow: "16px 16px 0px 0px #000000",
      duration: 0.5,
      ease: "elastic.out(1, 0.4)",
      overwrite: "auto",
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      y: 0,
      scale: 1,
      borderColor: "#000000",
      borderWidth: 4,
      boxShadow: "8px 8px 0px 0px #000000",
      duration: 0.3,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, []);

  const handleAddToCart = useCallback(() => {
    addToCart(product, "personal");
    // Elastic bounce feedback on the button
    if (btnRef.current) {
      gsap.fromTo(btnRef.current,
        { scale: 1 },
        { scale: 1.08, duration: 0.15, yoyo: true, repeat: 1, ease: "elastic.out(1, 0.3)" }
      );
      // Quick green flash on the card border
      if (cardRef.current) {
        gsap.to(cardRef.current, {
          borderColor: "#B9FF66",
          duration: 0.1,
          yoyo: true,
          repeat: 1,
          overwrite: "auto",
        });
      }
    }
  }, [addToCart, product]);

  const wishlisted = isInWishlist(product.id);

  return (
    <div
      ref={cardRef}
      className="card-grain bg-white border-4 border-black rounded-[20px] brutalist-shadow p-4 flex flex-col gap-4 transition-colors group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      role="article"
      tabIndex={0}
      aria-label={`${product.name} – $${product.price}`}
    >
      {/* Thumbnail Area */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-video bg-zinc-100 border-2 border-black rounded-xl overflow-hidden"
        aria-label={`View details for ${product.name}`}
      >
        <img
          src={product.thumbnail}
          alt={`${product.name} preview`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-2 left-2">
          <span className="bg-black text-[#B9FF66] px-3 py-1 text-[10px] font-black border-2 border-black rounded-full uppercase tracking-tighter">
            {product.category}
          </span>
        </div>
        {product.trending && (
          <div className="absolute top-2 right-2">
            <span className="bg-[#B9FF66] text-black px-2 py-1 text-[10px] font-black border-2 border-black rounded-full flex items-center gap-1">
              <Icon icon="solar:fire-bold" aria-hidden="true" /> TRENDING
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className={`absolute bottom-2 right-2 p-2 rounded-lg border-2 border-black transition-all ${
            wishlisted ? 'bg-red-500 text-white' : 'bg-white text-black hover:bg-zinc-100'
          }`}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wishlisted}
        >
          <Icon icon={wishlisted ? "solar:heart-bold" : "solar:heart-linear"} className="text-lg" aria-hidden="true" />
        </button>
      </Link>

      {/* Info */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-start">
          <Link
            href={`/products/${product.slug}`}
            className="text-xl font-black tracking-tighter leading-tight hover:text-[#B9FF66] transition-colors line-clamp-2 h-[56px] flex-1"
          >
            {product.name}
          </Link>
          <span
            className="text-2xl font-black transform rotate-2 bg-[#B9FF66] px-2 border-2 border-black rounded"
            aria-label={`Price: $${product.price}`}
          >
            ${product.price}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-zinc-500 font-bold">by {product.author?.name || "Anti Tradehub"}</p>
          <div className="flex items-center gap-1">
            <Icon icon="solar:star-bold" className="text-xs text-yellow-500" aria-hidden="true" />
            <span className="text-[10px] font-black text-zinc-400">{product.rating || "5.0"}</span>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2" aria-label="File formats included">
        {product.format.slice(0, 2).map((f) => (
          <span key={f} className="text-[10px] font-bold text-zinc-400 border border-zinc-200 px-2 py-0.5 rounded">
            {f}
          </span>
        ))}
      </div>

      {/* Action */}
      <button
        data-burst="love"
        ref={btnRef}
        onClick={handleAddToCart}
        className="w-full bg-[#B9FF66] border-2 border-black py-3 rounded-xl font-black text-sm uppercase brutalist-shadow active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 mt-auto"
        aria-label={`Add ${product.name} to cart for $${product.price}`}
      >
        <Icon icon="solar:bag-plus-linear" className="text-xl" aria-hidden="true" />
        Add to Loot
      </button>
    </div>
  );
}

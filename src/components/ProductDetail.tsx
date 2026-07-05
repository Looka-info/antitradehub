"use client";

import { DigitalProduct, LicenseTier } from "../types";
import { Icon } from "@iconify/react";
import { useState } from "react";
import { useCart } from "../lib/store";
import Link from "next/link";
import ProductGrid from "./ProductGrid";

interface ProductDetailProps {
  product: DigitalProduct;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const [selectedLicense, setSelectedLicense] = useState<LicenseTier>("personal");
  const { addToCart, formatPrice } = useCart();

  const getPrice = () => {
    let multiplier = 1;
    if (selectedLicense === "commercial") multiplier = 2;
    if (selectedLicense === "extended") multiplier = 5;
    return product.price * multiplier;
  };

  return (
    <div className="space-y-8 bg-[#050505] text-white min-h-screen pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-widest mb-10" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <Icon icon="solar:alt-arrow-right-linear" />
          <Link href="/products" className="hover:text-white transition-colors">Products</Link>
          <Icon icon="solar:alt-arrow-right-linear" />
          <Link href={`/products?category=${product.category}`} className="hover:text-white transition-colors">{product.category}</Link>
          <Icon icon="solar:alt-arrow-right-linear" />
          <span className="text-white truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Left Column */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* Main Image */}
            <div className="bg-[#0a0a0a] border border-white/10 p-4 md:p-6 rounded-[32px] overflow-hidden">
              <div className="aspect-video bg-white/5 rounded-2xl overflow-hidden relative border border-white/10">
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>

            {/* Header Info */}
            <div className="bg-[#0a0a0a] border border-white/10 p-8 md:p-10 rounded-[32px] shadow-xl">
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <span className="bg-[#BAFF66] text-black px-3.5 py-1 text-[10px] font-black rounded-full uppercase tracking-widest">
                  {product.category}
                </span>
                <div className="flex items-center gap-1 text-[#BAFF66] font-black text-sm">
                  <Icon icon="solar:star-bold" />
                  <span>{product.rating || "5.0"}</span>
                </div>
                <span className="text-zinc-400 font-bold text-sm">• {product.salesCount || "1k+"} sales</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase mb-4 leading-none text-white">
                {product.name}
              </h1>
              <p className="text-xl font-medium text-zinc-500 mb-8">{product.tagline}</p>

              {/* Share buttons */}
              <div className="flex items-center gap-4 mb-8">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Share:</span>
                <button
                  onClick={() => { navigator.clipboard.writeText(window.location.href); }}
                  className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center rounded-xl hover:bg-[#BAFF66] hover:border-[#BAFF66] hover:text-black transition-all group"
                  title="Copy link"
                >
                  <Icon icon="solar:link-bold" className="text-lg group-hover:scale-110 transition-transform" />
                </button>
                <button
                  onClick={() => {
                    const url = encodeURIComponent(window.location.href);
                    const text = encodeURIComponent(`Check out ${product.name} on Anti Tradehub!`);
                    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
                  }}
                  className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center rounded-xl hover:bg-[#BAFF66] hover:border-[#BAFF66] hover:text-black transition-all group"
                  title="Share on X"
                >
                  <Icon icon="ri:twitter-x-fill" className="text-lg group-hover:scale-110 transition-transform" />
                </button>
              </div>

              <div className="flex flex-wrap gap-3 mb-10">
                {product.format.map((f) => (
                  <div key={f} className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg font-bold text-xs text-zinc-400">
                    <Icon icon="solar:file-check-linear" className="text-[#BAFF66]" />
                    {f}
                  </div>
                ))}
              </div>

              <div className="h-px bg-white/10 w-full mb-10" />

              <h3 className="text-xl font-black uppercase mb-6 text-white">Description</h3>
              <div className="prose max-w-none text-zinc-400 font-medium leading-relaxed">
                {product.description}
              </div>
            </div>

            {/* What's Included */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-[32px] p-8 md:p-10">
              <h3 className="text-xl font-black uppercase mb-8 text-white">What&apos;s Inside</h3>
              <div className="grid sm:grid-cols-2 gap-5">
                {[
                  "High-resolution source files",
                  "Lifetime free updates",
                  "Commercial usage license",
                  "Priority support access",
                  "Full documentation included",
                  "Quick install guide",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center shrink-0">
                      <Icon icon="solar:check-read-bold" className="text-[#BAFF66] text-lg" />
                    </div>
                    <span className="font-bold text-sm text-zinc-400">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Purchase Sticky */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              <div className="bg-[#0a0a0a] border border-white/10 p-8 rounded-[32px] shadow-xl">
                <div className="flex justify-between items-baseline mb-8">
                  <span className="text-4xl font-black text-white">{formatPrice(getPrice())}</span>
                  {product.originalPrice && (
                    <span className="text-lg text-zinc-400 line-through font-bold">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>

                <div className="space-y-3 mb-8">
                  <h4 className="text-[10px] font-black uppercase tracking-widest mb-3 text-zinc-400">Choose License</h4>
                  {[
                    { id: "personal", title: "Personal", desc: "Single user, non-commercial" },
                    { id: "commercial", title: "Commercial", desc: "For business use, up to 10 users" },
                    { id: "extended", title: "Extended", desc: "Unlimited users, unlimited projects" },
                  ].map((tier) => (
                    <button
                      key={tier.id}
                      onClick={() => setSelectedLicense(tier.id as LicenseTier)}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        selectedLicense === tier.id
                          ? "bg-[#BAFF66]/10 border-[#BAFF66] shadow-[0_4px_12px_rgba(186,255,102,0.1)]"
                          : "bg-[#0a0a0a] border-white/10 hover:border-[#BAFF66]"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className={`font-black uppercase tracking-tight text-sm ${selectedLicense === tier.id ? "text-[#BAFF66]" : "text-white"}`}>
                          {tier.title}
                        </span>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          selectedLicense === tier.id ? "bg-[#BAFF66] border-[#BAFF66]" : "bg-transparent border-zinc-700"
                        }`}>
                          {selectedLicense === tier.id && <div className="w-1.5 h-1.5 bg-black rounded-full" />}
                        </div>
                      </div>
                      <p className={`text-[10px] font-bold ${selectedLicense === tier.id ? "text-zinc-400" : "text-zinc-400"}`}>
                        {tier.desc}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => addToCart(product, selectedLicense)}
                    className="w-full bg-[#BAFF66] text-black py-5 rounded-2xl font-black text-base uppercase hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Icon icon="solar:cart-large-minimalistic-bold" className="text-xl" />
                    Add to Cart
                  </button>
                  <button className="w-full bg-white/10 text-white border border-white/10 py-4 rounded-2xl font-black text-sm uppercase hover:bg-white/20 hover:text-white transition-all">
                    Buy Now
                  </button>
                </div>

                <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
                  <div className="flex items-center gap-3 font-bold text-xs text-zinc-500">
                    <Icon icon="solar:refresh-linear" className="text-lg text-[#BAFF66]" />
                    <span>Instant Download</span>
                  </div>
                  <div className="flex items-center gap-3 font-bold text-xs text-zinc-500">
                    <Icon icon="solar:shield-check-linear" className="text-lg text-[#BAFF66]" />
                    <span>Secure Checkout</span>
                  </div>
                </div>
              </div>

              {/* Author Card */}
              <div className="bg-[#0a0a0a] border border-white/10 p-6 rounded-[24px] flex items-center gap-4 shadow-xl">
                <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-xl font-black text-white">
                  {(product.author?.name || "Anti Tradehub").charAt(0)}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Published by</p>
                  <p className="text-base font-black text-white">{product.author?.name || "Anti Tradehub"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

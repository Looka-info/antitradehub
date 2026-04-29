"use client";

import { DigitalProduct, LicenseTier } from "../types";
import { Icon } from "@iconify/react";
import { useState } from "react";
import { useCart } from "../lib/store";
import Link from "next/link";

interface ProductDetailProps {
  product: DigitalProduct;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const [selectedLicense, setSelectedLicense] = useState<LicenseTier>("personal");
  const { addToCart } = useCart();

  const getPrice = () => {
    let multiplier = 1;
    if (selectedLicense === "commercial") multiplier = 2;
    if (selectedLicense === "extended") multiplier = 5;
    return product.price * multiplier;
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm font-bold text-zinc-400" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-black transition-colors">Home</Link>
        <Icon icon="solar:alt-arrow-right-linear" className="text-xs" />
        <Link href="/products" className="hover:text-black transition-colors">Products</Link>
        <Icon icon="solar:alt-arrow-right-linear" className="text-xs" />
        <Link href={`/products?category=${product.category}`} className="hover:text-black transition-colors capitalize">{product.category}</Link>
        <Icon icon="solar:alt-arrow-right-linear" className="text-xs" />
        <span className="text-black truncate max-w-[200px]">{product.name}</span>
      </nav>

    <div className="grid lg:grid-cols-12 gap-12">
      {/* Left Column: Gallery & Info */}
      <div className="lg:col-span-8 flex flex-col gap-8">
        {/* Main Image */}
        <div className="bg-white border-4 border-black rounded-[40px] p-6 brutalist-shadow">
          <div className="aspect-video bg-zinc-100 border-4 border-black rounded-[30px] overflow-hidden">
            <img 
              src={product.thumbnail} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Header Info */}
        <div className="bg-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <span className="bg-black text-[#B9FF66] px-4 py-2 text-sm font-black border-2 border-black rounded-full uppercase tracking-widest">
              {product.category}
            </span>
            <div className="flex items-center gap-1 text-yellow-500 font-black">
              <Icon icon="solar:star-bold" />
              <span>{product.rating || "5.0"}</span>
            </div>
            <span className="text-zinc-400 font-bold">• {product.salesCount || "1k+"} sales</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-black tracking-tighter uppercase mb-4 leading-tight">
            {product.name}
          </h1>
          <p className="text-2xl font-bold text-zinc-500 mb-6">{product.tagline}</p>

          {/* Share buttons */}
          <div className="flex items-center gap-3 mb-8">
            <span className="text-xs font-black uppercase tracking-widest text-zinc-400">Share:</span>
            <button
              onClick={() => { navigator.clipboard.writeText(window.location.href); }}
              className="p-2 border-2 border-black/10 rounded-lg hover:bg-[#B9FF66] hover:border-black transition-all group"
              title="Copy link"
            >
              <Icon icon="solar:link-bold" className="text-lg group-hover:scale-110 transition-transform" />
            </button>
            <button
              onClick={() => {
                const url = encodeURIComponent(window.location.href);
                const text = encodeURIComponent(`Check out ${product.name} on Anti Tradehub!`);
                window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
              }}
              className="p-2 border-2 border-black/10 rounded-lg hover:bg-black hover:text-white hover:border-black transition-all group"
              title="Share on X"
            >
              <Icon icon="ri:twitter-x-fill" className="text-lg group-hover:scale-110 transition-transform" />
            </button>
          </div>

          <div className="flex flex-wrap gap-4 mb-10">
            {product.format.map((f) => (
              <div key={f} className="flex items-center gap-2 bg-[#f3f4f6] border-2 border-black px-4 py-2 rounded-xl font-bold">
                <Icon icon="solar:file-check-linear" />
                {f}
              </div>
            ))}
          </div>

          <div className="h-1 bg-black w-full mb-10 rounded-full opacity-10" />

          <h3 className="text-2xl font-black uppercase mb-6">Description</h3>
          <div className="prose prose-xl max-w-none font-medium text-zinc-700 leading-relaxed">
            {product.description}
          </div>
        </div>

        {/* What's Included */}
        <div className="bg-black text-white border-4 border-black rounded-[30px] p-8 brutalist-shadow">
          <h3 className="text-2xl font-black uppercase mb-8 text-[#B9FF66]">What's Inside</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              "High-resolution source files",
              "Lifetime free updates",
              "Commercial usage license",
              "Priority support access",
              "Full documentation included",
              "Quick install guide"
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-8 h-8 bg-[#B9FF66] rounded-lg flex items-center justify-center border-2 border-[#B9FF66]">
                  <Icon icon="solar:check-read-linear" className="text-black text-xl" />
                </div>
                <span className="font-bold text-lg">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Purchase Sticky */}
      <div className="lg:col-span-4">
        <div className="sticky top-32 space-y-8">
          <div className="bg-white border-4 border-black rounded-[40px] p-8 brutalist-shadow">
            <div className="flex justify-between items-baseline mb-8">
              <span className="text-4xl font-black">${getPrice()}</span>
              {product.originalPrice && (
                <span className="text-xl text-zinc-400 line-through font-bold">
                  ${product.originalPrice}
                </span>
              )}
            </div>

            <div className="space-y-4 mb-10">
              <h4 className="text-sm font-black uppercase tracking-widest mb-4">Choose License</h4>
              {[
                { id: "personal", title: "Personal", desc: "Single user, non-commercial" },
                { id: "commercial", title: "Commercial", desc: "For business use, up to 10 users" },
                { id: "extended", title: "Extended", desc: "Unlimited users, unlimited projects" },
              ].map((tier) => (
                <button
                  key={tier.id}
                  onClick={() => setSelectedLicense(tier.id as LicenseTier)}
                  className={`w-full text-left p-4 rounded-2xl border-4 transition-all ${
                    selectedLicense === tier.id 
                      ? "bg-[#B9FF66] border-black brutalist-shadow" 
                      : "bg-[#f3f4f6] border-transparent hover:border-black/10"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-black uppercase tracking-tight">{tier.title}</span>
                    <div className={`w-5 h-5 rounded-full border-2 border-black flex items-center justify-center ${selectedLicense === tier.id ? "bg-white" : "bg-transparent"}`}>
                      {selectedLicense === tier.id && <div className="w-2 h-2 bg-black rounded-full" />}
                    </div>
                  </div>
                  <p className="text-xs font-bold opacity-60">{tier.desc}</p>
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => addToCart(product, selectedLicense)}
                className="w-full bg-[#B9FF66] border-4 border-black py-6 rounded-2xl font-black text-xl uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3"
              >
                <Icon icon="solar:cart-large-minimalistic-bold" />
                Add to Cart
              </button>
              <button className="w-full bg-black text-white border-4 border-black py-6 rounded-2xl font-black text-xl uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">
                Buy Now
              </button>
            </div>

            <div className="mt-8 pt-8 border-t-2 border-black/5 space-y-4">
              <div className="flex items-center gap-3 font-bold text-sm">
                <Icon icon="solar:refresh-linear" className="text-xl" />
                <span>Instant Download</span>
              </div>
              <div className="flex items-center gap-3 font-bold text-sm">
                <Icon icon="solar:shield-check-linear" className="text-xl" />
                <span>Secure Checkout</span>
              </div>
            </div>
          </div>

          {/* Author Card */}
          <div className="bg-white border-4 border-black rounded-[30px] p-6 brutalist-shadow flex items-center gap-4">
            <div className="w-16 h-16 bg-[#B9FF66] border-2 border-black rounded-2xl flex items-center justify-center text-2xl font-black">
              {(product.author?.name || "Anti Tradehub").charAt(0)}
            </div>
            <div>
              <p className="text-xs font-black uppercase text-zinc-400">Published by</p>
              <p className="text-xl font-black">{product.author?.name || "Anti Tradehub"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

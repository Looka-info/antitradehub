"use client";

import { useState, useMemo } from "react";
import { DigitalProduct, Category } from "@/types";
import ProductGrid from "@/components/ProductGrid";
import { Icon } from "@iconify/react";
import { useSearchParams, useRouter } from "next/navigation";

export default function ProductsClient({ products, categories }: { products: DigitalProduct[]; categories: Category[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const categoryFilter = searchParams.get("category") || "all";
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tagline.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, searchQuery, products]);

  const setCategory = (cat: string) => {
    const params = new URLSearchParams(searchParams);
    if (cat === "all") params.delete("category");
    else params.set("category", cat);
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="bg-transparent min-h-screen relative overflow-hidden">
      {/* Ambient background spot glows */}
      <div className="absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] bg-[#BAFF66]/15 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse-glow" style={{ animationDuration: '10s' }} />
      <div className="absolute top-[40%] right-[-10%] w-[45vw] h-[45vw] bg-purple-500/10 blur-[130px] rounded-full pointer-events-none -z-10 animate-pulse-glow" style={{ animationDuration: '14s' }} />
      <div className="absolute bottom-[10%] left-[20%] w-[40vw] h-[40vw] bg-[#BAFF66]/10 blur-[140px] rounded-full pointer-events-none -z-10 animate-pulse-glow" style={{ animationDuration: '12s' }} />

      {/* Header */}
      <section className="pt-20 pb-12 bg-transparent border-b border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern pointer-events-none opacity-100" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] pointer-events-none" style={{ background: "radial-gradient(circle, rgba(186,255,102,0.2) 0%, transparent 70%)" }} />

        <div className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6 relative z-10">
          <div className="section-badge mb-4">
            <Icon icon="solar:box-bold" /> The Catalog
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-10 text-white leading-none">
            All <span className="text-gradient-accent">Products</span>
          </h1>

          <div className="flex flex-col md:flex-row gap-4 items-end justify-between">
            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setCategory("all")}
                className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase transition-all border ${
                  categoryFilter === "all"
                    ? "bg-[#BAFF66] text-black border-[#BAFF66]"
                    : "bg-white/5 text-zinc-400 border-white/10 hover:border-[#BAFF66] hover:text-white"
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.slug)}
                  className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase transition-all border ${
                    categoryFilter === cat.slug
                      ? "bg-[#BAFF66] text-black border-[#BAFF66]"
                      : "bg-white/5 text-zinc-400 border-white/10 hover:border-[#BAFF66] hover:text-white"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="w-full md:w-80 relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 px-5 py-3 rounded-xl font-medium text-sm text-white focus:outline-none focus:border-[#BAFF66] focus:bg-[#0a0a0a] transition-all placeholder:text-zinc-400"
              />
              <Icon icon="solar:magnifer-linear" className="absolute right-4 top-1/2 -translate-y-1/2 text-lg text-zinc-400" />
            </div>
          </div>

          {/* Result count */}
          <div className="mt-8 flex items-center gap-3">
            <div className="bg-[#BAFF66] text-black px-3 py-1 rounded-lg font-black text-sm">
              {filteredProducts.length}
            </div>
            <span className="font-bold text-sm text-zinc-500 uppercase tracking-tight">
              {filteredProducts.length === 1 ? "product" : "products"} found
              {categoryFilter !== "all" && <span className="text-[#BAFF66] ml-1">in {categoryFilter}</span>}
              {searchQuery && <span className="text-[#BAFF66] ml-1">matching &ldquo;{searchQuery}&rdquo;</span>}
            </span>
            {(categoryFilter !== "all" || searchQuery) && (
              <button
                onClick={() => { setSearchQuery(""); setCategory("all"); }}
                className="ml-auto text-xs font-black uppercase text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
              >
                <Icon icon="solar:close-circle-linear" /> Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Grid */}
      <ProductGrid products={filteredProducts} />
    </div>
  );
}

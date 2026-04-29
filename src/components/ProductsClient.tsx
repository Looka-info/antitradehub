"use client";

import { useState, useMemo } from "react";
import { DigitalProduct, Category } from "@/types";
import ProductGrid from "@/components/ProductGrid";
import { Icon } from "@iconify/react";
import { useSearchParams, useRouter } from "next/navigation";

export default function ProductsClient({ products, categories }: { products: DigitalProduct[], categories: Category[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const categoryFilter = searchParams.get("category") || "all";
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.tagline.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, searchQuery, products]);

  const setCategory = (cat: string) => {
    const params = new URLSearchParams(searchParams);
    if (cat === "all") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="bg-[#f3f4f6] min-h-screen">
      {/* Header */}
      <section className="bg-white border-b-4 border-black py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-8">
            The <span className="text-[#B9FF66]" style={{ ["WebkitTextStroke" as any]: "2px black" }}>Catalog</span>
          </h1>
          
          <div className="flex flex-col md:flex-row gap-6 items-end justify-between">
            {/* Category Pills */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setCategory("all")}
                className={`px-6 py-3 rounded-xl font-black text-sm uppercase border-2 border-black transition-all ${
                  categoryFilter === "all" 
                    ? "bg-[#B9FF66] brutalist-shadow" 
                    : "bg-white hover:bg-zinc-100"
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.slug)}
                  className={`px-6 py-3 rounded-xl font-black text-sm uppercase border-2 border-black transition-all ${
                    categoryFilter === cat.slug 
                      ? "bg-[#B9FF66] brutalist-shadow" 
                      : "bg-white hover:bg-zinc-100"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="w-full md:w-96 relative">
              <input
                type="text"
                placeholder="Find your asset..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black text-lg focus:outline-none focus:ring-4 focus:ring-[#B9FF66] transition-all"
              />
              <Icon icon="solar:magnifer-linear" className="absolute right-6 top-1/2 -translate-y-1/2 text-2xl" />
            </div>
          </div>

          {/* Result Count */}
          <div className="mt-8 flex items-center gap-3">
            <div className="bg-[#B9FF66] border-2 border-black px-4 py-1.5 rounded-full font-black text-sm">
              {filteredProducts.length}
            </div>
            <span className="font-bold text-sm text-zinc-500 uppercase tracking-tight">
              {filteredProducts.length === 1 ? "product found" : "products found"}
              {categoryFilter !== "all" && <span className="text-black"> in {categoryFilter}</span>}
              {searchQuery && <span className="text-black"> matching "{searchQuery}"</span>}
            </span>
            {(categoryFilter !== "all" || searchQuery) && (
              <button
                onClick={() => { setSearchQuery(""); setCategory("all"); }}
                className="ml-auto text-xs font-black uppercase text-zinc-400 hover:text-black transition-colors flex items-center gap-1"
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

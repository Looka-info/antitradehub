"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";
import { DigitalProduct, Category } from "../types";
import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

const getCategoryIcon = (slug: string) => {
  const icons: Record<string, string> = {
    'streaming': 'solar:video-library-bold-duotone',
    'ai-tools': 'solar:magic-stick-3-bold-duotone',
    'design': 'solar:palet-bold-duotone',
    'vpn': 'solar:shield-check-bold-duotone',
    'gaming': 'solar:gamepad-bold-duotone',
    'discord': 'solar:chat-round-dots-bold-duotone',
  };
  return icons[slug] || 'solar:box-bold-duotone';
};

const getCategoryColor = (slug: string) => {
  const colors: Record<string, string> = {
    'streaming': '#B9FF66',
    'vpn': '#B9FF66',
    'discord': '#B9FF66'
  };
  return colors[slug] || '#ffffff';
};

export default function BrowseCategoriesWithTrending({ initialProducts, initialCategories }: { initialProducts: DigitalProduct[], initialCategories: Category[] }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    const ctx = gsap.context(() => {
      // Ensure visibility immediately to avoid "tiles not loading" issue
      gsap.set(".category-card", { opacity: 1, y: 0 });

      gsap.from(".category-card", {
        scrollTrigger: { 
          trigger: sectionRef.current, 
          start: "top 85%",
          once: true
        },
        y: 40,
        opacity: 0,
        stagger: 0.1,
        duration: 0.6,
        ease: "power2.out",
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 bg-transparent">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="inline-flex items-center gap-2 bg-black text-[#B9FF66] px-4 py-2 rounded-full font-black text-xs uppercase mb-4">
              <Icon icon="solar:folder-bold" /> EXPLORE BY CATEGORY
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase">
              Browse <span className="text-[#B9FF66]">Trending</span> Picks
            </h2>
          </div>
          <Link href="/products" className="font-black uppercase text-sm border-2 border-black px-6 py-3 rounded-xl bg-white brutalist-shadow hover:translate-x-1 transition-all">
            View All Products →
          </Link>
        </div>

        {/* Categories with trending products */}
        <div className="space-y-16">
          {initialCategories.map((cat) => {
            const trendingInCat = (initialProducts || []).filter(
              (p) => p.category === cat.slug && p.trending
            ).slice(0, 4); // show max 4 trending per category

            if (trendingInCat.length === 0) return null;

            return (
              <div key={cat.slug} className="category-card opacity-100">
                {/* Category header */}
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className="w-12 h-12 rounded-2xl border-2 border-black flex items-center justify-center shrink-0"
                    style={{ backgroundColor: getCategoryColor(cat.slug) }}
                  >
                    <Icon icon={getCategoryIcon(cat.slug)} className="text-2xl text-black" />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tighter truncate">{cat.name}</h3>
                  <div className="flex-1 h-0.5 bg-black/20 rounded-full" />
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="text-xs font-black uppercase text-zinc-500 hover:text-black transition-colors whitespace-nowrap"
                  >
                    See all
                  </Link>
                </div>

                {/* Horizontal scroll of trending products */}
                <div className="overflow-x-auto pb-6 -mx-2 px-2 custom-scrollbar">
                  <div className="flex gap-6 min-w-max">
                    {trendingInCat.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        className="group w-[280px] bg-white border-4 border-black rounded-2xl p-4 brutalist-shadow transition-colors flex-shrink-0 outline-none focus-visible:ring-4 focus-visible:ring-[#B9FF66]"
                        aria-label={`View trending product: ${product.name} for $${product.price}`}
                        onMouseEnter={(e) => {
                          gsap.to(e.currentTarget, {
                            scale: 1.05, y: -6, borderColor: "#B9FF66", borderWidth: 5,
                            boxShadow: "12px 12px 0px 0px #000000",
                            duration: 0.5, ease: "elastic.out(1, 0.4)", overwrite: "auto"
                          });
                        }}
                        onMouseLeave={(e) => {
                          gsap.to(e.currentTarget, {
                            scale: 1, y: 0, borderColor: "#000000", borderWidth: 4,
                            boxShadow: "8px 8px 0px 0px #000000",
                            duration: 0.3, ease: "power2.out", overwrite: "auto"
                          });
                        }}
                        onFocus={(e) => {
                          gsap.to(e.currentTarget, { scale: 1.05, y: -6, borderColor: "#B9FF66", duration: 0.3 });
                        }}
                        onBlur={(e) => {
                          gsap.to(e.currentTarget, { scale: 1, y: 0, borderColor: "#000000", duration: 0.3 });
                        }}
                      >
                        <div className="aspect-video bg-zinc-100 border-2 border-black rounded-xl overflow-hidden mb-3">
                          <img
                            src={product.thumbnail}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-black text-sm uppercase tracking-tight truncate group-hover:text-[#B9FF66] transition-colors">{product.name}</h4>
                            <div className="flex items-center gap-2">
                              <p className="text-[10px] font-bold text-zinc-400">{product.format[0] || "Digital Asset"}</p>
                              <div className="flex items-center gap-0.5">
                                <Icon icon="solar:star-bold" className="text-[10px] text-yellow-500" />
                                <span className="text-[10px] font-black text-zinc-400">{product.rating || "5.0"}</span>
                              </div>
                            </div>
                          </div>
                          <span className="bg-[#B9FF66] px-2 py-1 rounded-lg text-sm font-black border border-black shrink-0">
                            ${product.price}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

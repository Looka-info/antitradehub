"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";
import { DigitalProduct, Category } from "../types";
import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { useCart } from "../lib/store";

const getCategoryIcon = (slug: string) => {
  const icons: Record<string, string> = {
    streaming: "solar:video-library-bold-duotone",
    "ai-tools": "solar:magic-stick-3-bold-duotone",
    design: "solar:palet-bold-duotone",
    vpn: "solar:shield-check-bold-duotone",
    gaming: "solar:gamepad-bold-duotone",
    discord: "solar:chat-round-dots-bold-duotone",
    writing: "solar:pen-bold-duotone",
  };
  return icons[slug] || "solar:box-bold-duotone";
};

export default function BrowseCategoriesWithTrending({
  initialProducts,
  initialCategories,
}: {
  initialProducts: DigitalProduct[];
  initialCategories: Category[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { formatPrice } = useCart();

  useEffect(() => {
    if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const cards = document.querySelectorAll(".category-card");
      if (cards.length > 0) {
        gsap.set(".category-card", { opacity: 1, y: 0 });

        gsap.from(".category-card", {
          scrollTrigger: { trigger: sectionRef.current, start: "top 85%", once: true },
          y: 40, opacity: 0, stagger: 0.1, duration: 0.6, ease: "power2.out",
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 bg-transparent relative">
      {/* Subtle lime stripe top */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#BAFF66] to-transparent" />

      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="section-badge mb-4">
              <Icon icon="solar:folder-bold" /> Explore by Category
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-white">
              Browse <span className="text-gradient-accent">Trending</span> Picks
            </h2>
          </div>
          <Link
            href="/products"
            className="font-black uppercase text-sm bg-white/10 border border-white/10 px-6 py-3 rounded-xl text-white hover:bg-[#BAFF66] hover:text-black hover:border-[#BAFF66] transition-all whitespace-nowrap self-start md:self-auto"
          >
            View All Products →
          </Link>
        </div>

        {/* Categories */}
        <div className="space-y-16">
          {initialCategories.map((cat) => {
            const trendingInCat = (initialProducts || [])
              .filter((p) => p.category === cat.slug && p.trending)
              .slice(0, 4);
            if (trendingInCat.length === 0) return null;

            return (
              <div key={cat.slug} className="category-card relative">
                {/* Category header */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-11 h-11 bg-[#BAFF66] rounded-2xl flex items-center justify-center shrink-0">
                    <Icon icon={getCategoryIcon(cat.slug)} className="text-2xl text-[#0a0a0a]" />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tighter text-white">{cat.name}</h3>
                  <div className="flex-1 h-px bg-white/10" />
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="text-xs font-black uppercase text-zinc-400 hover:text-[#BAFF66] transition-colors whitespace-nowrap"
                  >
                    See all →
                  </Link>
                </div>

                {/* Horizontal scroll */}
                <div className="overflow-x-auto pb-4 -mx-2 px-2 custom-scrollbar">
                  <div className="flex gap-5 min-w-max">
                    {trendingInCat.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        className="group w-[272px] bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 transition-all flex-shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#BAFF66] hover:border-[#BAFF66] hover:shadow-[0_8px_30px_rgba(186,255,102,0.2)]"
                        aria-label={`View ${product.name} for ${formatPrice(product.price)}`}
                        onMouseEnter={(e) => gsap.to(e.currentTarget, { scale: 1.02, y: -4, duration: 0.3, ease: "power2.out", overwrite: "auto" })}
                        onMouseLeave={(e) => gsap.to(e.currentTarget, { scale: 1, y: 0, duration: 0.25, ease: "power2.inOut", overwrite: "auto" })}
                      >
                        <div className="aspect-video bg-black/5 rounded-xl overflow-hidden mb-3 relative">
                          <img
                            src={product.thumbnail}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          {product.trending && (
                            <div className="absolute top-2 left-2 bg-[#BAFF66] text-black text-[9px] font-black uppercase px-2 py-0.5 rounded-full">Hot</div>
                          )}
                        </div>
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-black text-sm uppercase tracking-tight truncate text-white group-hover:text-[#BAFF66] transition-colors">
                              {product.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5">
                              <p className="text-[10px] font-bold text-zinc-400">{product.format?.[0] || "Digital"}</p>
                              <div className="flex items-center gap-0.5">
                                <Icon icon="solar:star-bold" className="text-[10px] text-[#BAFF66]" />
                                <span className="text-[10px] font-black text-zinc-500">{product.rating || "5.0"}</span>
                              </div>
                            </div>
                          </div>
                          <span className="bg-[#BAFF66] text-black px-2.5 py-1 rounded-lg text-sm font-black shrink-0">
                            {formatPrice(product.price)}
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

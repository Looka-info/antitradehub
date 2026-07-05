"use client";

import { DigitalProduct } from "../types";
import ProductCard from "./ProductCard";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

export default function ProductGrid({ products, title }: { products: DigitalProduct[]; title?: string }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }
    
    if (!gridRef.current || products.length === 0) return;

    const ctx = gsap.context(() => {
      // Reset visibility in case it was stuck at 0
      gsap.set(".product-card-anim", { opacity: 1, y: 0 });

      const cards = gsap.utils.toArray(".product-card-anim");
      if (cards.length > 0) {
        gsap.from(cards, {
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 90%",
            once: true,
          },
          y: 30,
          opacity: 0,
          duration: 0.5,
          stagger: 0.05,
          ease: "power2.out"
        });
      }
    }, gridRef);

    return () => ctx.revert();
  }, [products]);

  return (
    <section className="py-20 max-w-[95%] xl:max-w-[1536px] mx-auto px-6">
      {title && (
        <div className="flex items-center gap-4 mb-12 relative z-10">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-[#0a0a0a]">{title}</h2>
          <div className="flex-1 h-px bg-black/5 rounded-full" />
        </div>
      )}
      
      <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 min-h-[200px]">
        {products && products.length > 0 ? (
          products.map((product) => (
            <div key={product.id} className="product-card-anim opacity-100">
              <ProductCard product={product} />
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-20 premium-glass border border-black/10 border-dashed rounded-[40px]">
            <h3 className="text-3xl font-black mb-4 uppercase text-[#0a0a0a]">Nothing but dust here.</h3>
            <p className="text-xl font-bold text-zinc-500 italic">Try another filter or check back later.</p>
          </div>
        )}
      </div>
    </section>
  );
}

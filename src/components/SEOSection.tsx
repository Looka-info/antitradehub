"use client";

import { Icon } from "@iconify/react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function SEOSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ctx = gsap.context(() => {
      gsap.to(".fade-up-element", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true
        },
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power3.out"
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="seo" className="max-w-7xl mx-auto px-6 py-24 border-t-4 border-black border-dashed">
      <div className="grid lg:grid-cols-2 gap-16 items-center fade-up-element translate-y-[40px] opacity-0">
        <div className="order-2 lg:order-1 relative h-[400px]">
          <div className="card-grain absolute inset-0 bg-white border-4 border-black rounded-[30px] brutalist-shadow p-8 flex flex-col justify-between z-10">
            <div className="w-full h-1/2 bg-zinc-100 border-4 border-black rounded-xl p-4 flex gap-4">
              <div className="w-12 h-12 bg-zinc-300 rounded-full border-2 border-black shrink-0"></div>
              <div className="flex-1 space-y-3">
                <div className="w-3/4 h-4 bg-zinc-300 rounded"></div>
                <div className="w-1/2 h-4 bg-zinc-300 rounded"></div>
              </div>
            </div>
            <div className="w-full h-[40%] bg-[#B9FF66] border-4 border-black rounded-xl p-4 flex items-center justify-between">
              <span className="text-2xl font-black uppercase tracking-tighter">Rank #1</span>
              <Icon icon="solar:medal-star-linear" className="text-4xl" />
            </div>
          </div>
          <div className="absolute inset-0 bg-black border-4 border-black rounded-[30px] translate-x-4 translate-y-4"></div>
        </div>
        <div className="order-1 lg:order-2">
          <div className="inline-flex items-center gap-2 bg-black text-[#B9FF66] font-bold px-4 py-2 border-2 border-black rounded-full mb-6">
            <Icon icon="solar:magnifer-zoom-in-linear" /> SEO Services
          </div>
          <h2 className="text-4xl lg:text-5xl font-black tracking-tighter leading-tight mb-6">
            Dominate search results and capture high-intent traffic.
          </h2>
          <p className="text-xl text-zinc-700 font-medium mb-8">
            We use data-driven strategies, technical audits, and high-quality link building to push your website to the top of Google. Stop hiding on page two.
          </p>
          <ul className="space-y-4 mb-10 font-bold text-lg">
            <li className="flex items-center gap-3"><Icon icon="solar:check-circle-linear" className="text-2xl text-[#B9FF66] bg-black rounded-full" /> Technical SEO Audits</li>
            <li className="flex items-center gap-3"><Icon icon="solar:check-circle-linear" className="text-2xl text-[#B9FF66] bg-black rounded-full" /> On-Page Optimization</li>
            <li className="flex items-center gap-3"><Icon icon="solar:check-circle-linear" className="text-2xl text-[#B9FF66] bg-black rounded-full" /> Authority Link Building</li>
          </ul>
          <button 
            className="bg-[#B9FF66] text-black text-xl font-bold px-8 py-4 rounded-xl brutalist-shadow border-2 border-black transition-colors"
            aria-label="Get SEO Services to rank number 1"
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, { scale: 1.05, y: -4, boxShadow: "12px 12px 0px 0px #000000", duration: 0.4, ease: "elastic.out(1, 0.4)" });
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, { scale: 1, y: 0, boxShadow: "8px 8px 0px 0px #000000", duration: 0.3, ease: "power2.out" });
            }}
            onFocus={(e) => {
              gsap.to(e.currentTarget, { scale: 1.05, y: -4, boxShadow: "12px 12px 0px 0px #000000", duration: 0.3 });
            }}
            onBlur={(e) => {
              gsap.to(e.currentTarget, { scale: 1, y: 0, boxShadow: "8px 8px 0px 0px #000000", duration: 0.3 });
            }}
          >
            Rank Number 1
          </button>
        </div>
      </div>
    </section>
  );
}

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
    <section ref={sectionRef} id="seo" className="max-w-7xl mx-auto px-6 py-24 border-t border-white/5">
      <div className="grid lg:grid-cols-2 gap-16 items-center fade-up-element translate-y-[40px] opacity-0">
        <div className="order-2 lg:order-1 relative h-[400px] flex items-center justify-center">
          <div className="absolute inset-0 bg-[#BAFF66]/5 rounded-[40px] blur-3xl" />
          <div className="premium-glass absolute inset-0 border border-white/10 rounded-[30px] p-8 flex flex-col justify-between z-10 neon-glow">
            <div className="w-full h-1/2 premium-glass bg-[#0a0a0a]/5/40 border border-white/10 rounded-xl p-4 flex gap-4">
              <div className="w-12 h-12 bg-[#0a0a0a]/5 rounded-full border border-white/10 shrink-0"></div>
              <div className="flex-1 space-y-3">
                <div className="w-3/4 h-3 bg-[#0a0a0a]/10 rounded-full"></div>
                <div className="w-1/2 h-3 bg-[#0a0a0a]/10 rounded-full"></div>
              </div>
            </div>
            <div className="w-full h-[40%] premium-glass bg-[#BAFF66]/10 border border-[#BAFF66]/30 rounded-xl p-6 flex items-center justify-between">
              <span className="text-3xl font-black uppercase tracking-tighter text-[#BAFF66] neon-glow">Rank #1</span>
              <Icon icon="solar:medal-star-bold" className="text-5xl text-[#BAFF66] neon-glow" />
            </div>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <div className="inline-flex items-center gap-2 premium-glass text-[#BAFF66] font-bold px-5 py-2 border border-[#BAFF66]/30 rounded-full mb-6 neon-glow uppercase text-xs tracking-widest">
            <Icon icon="solar:magnifer-zoom-in-linear" /> SEO Services
          </div>
          <h2 className="text-4xl lg:text-5xl font-black tracking-tighter leading-tight mb-6 text-white uppercase">
            Dominate search results and capture <span className="text-gradient-accent">high-intent traffic.</span>
          </h2>
          <p className="text-xl text-zinc-300 font-medium mb-8 leading-relaxed">
            We use data-driven strategies, technical audits, and high-quality link building to push your website to the top of Google. Stop hiding on page two.
          </p>
          <ul className="space-y-4 mb-10 font-bold text-lg text-zinc-300">
            <li className="flex items-center gap-3"><Icon icon="solar:check-circle-bold" className="text-2xl text-[#BAFF66] neon-glow" /> Technical SEO Audits</li>
            <li className="flex items-center gap-3"><Icon icon="solar:check-circle-bold" className="text-2xl text-[#BAFF66] neon-glow" /> On-Page Optimization</li>
            <li className="flex items-center gap-3"><Icon icon="solar:check-circle-bold" className="text-2xl text-[#BAFF66] neon-glow" /> Authority Link Building</li>
          </ul>
          <button 
            className="premium-glass bg-[#BAFF66]/10 text-[#BAFF66] text-xl font-black px-10 py-5 rounded-2xl border border-[#BAFF66]/50 transition-all neon-glow hover:bg-[#BAFF66] hover:text-white uppercase"
            aria-label="Get SEO Services to rank number 1"
          >
            Rank Number 1
          </button>
        </div>
      </div>
    </section>
  );
}

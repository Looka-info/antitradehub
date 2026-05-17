"use client";

import { Icon } from "@iconify/react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { Testimonial } from "@/types";

interface WallOfLoveProps {
  initialTestimonials: Testimonial[];
}

export default function WallOfLove({ initialTestimonials }: WallOfLoveProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.set(".testimonial-card", { opacity: 1, y: 0 });
      gsap.from(".testimonial-card", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true },
        y: 40, opacity: 0, stagger: 0.08, duration: 0.6, ease: "power2.out",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-28 bg-[#050505] relative overflow-hidden">
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(186,255,102,0.12) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-14 relative z-10">
          <div className="section-badge mb-5 inline-flex mx-auto">
            <Icon icon="solar:heart-bold" /> Wall of Love
          </div>
          <h2 className="text-5xl md:text-6xl font-black tracking-tighter uppercase text-white">
            Creators <span className="text-gradient-accent">❤️</span> This Chaos
          </h2>
          <p className="text-lg font-medium text-zinc-500 max-w-xl mx-auto mt-3">
            Real people. Real downloads. Zero gatekeeping.
          </p>
        </div>

        {/* Testimonial Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 relative z-10">
          {initialTestimonials.map((t) => (
            <div
              key={t.id}
              className={`testimonial-card bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 group hover:border-[#BAFF66] hover:shadow-[0_8px_30px_rgba(186,255,102,0.18)] transition-all duration-400 flex flex-col`}
            >
              {/* Avatar + Name */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-full overflow-hidden border border-white/10 bg-white/5 shrink-0">
                  <img src={t.avatarUrl} alt={t.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-sm uppercase tracking-tight truncate text-white">{t.name}</div>
                  <div className="text-[11px] font-medium text-zinc-400">{t.handle}</div>
                </div>
                <Icon icon="ri:twitter-x-fill" className="text-zinc-300 text-lg shrink-0" />
              </div>

              {/* Quote */}
              <p className="text-sm font-medium leading-relaxed mb-5 flex-1 text-zinc-400">
                &ldquo;{t.quote}&rdquo;
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div className="flex gap-0.5">
                  {[...Array(Math.floor(t.rating || 5))].map((_, i) => (
                    <Icon key={i} icon="solar:star-bold" className="text-sm text-[#BAFF66]" />
                  ))}
                </div>
                <div className="bg-[#BAFF66] text-black text-[10px] font-black uppercase px-3 py-1 rounded-full">
                  {t.productName}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-14 relative z-10">
          <button className="bg-white/5 text-white border-2 border-white/10 px-8 py-4 rounded-2xl font-black text-lg uppercase hover:bg-[#BAFF66] hover:text-black hover:border-[#BAFF66] transition-all inline-flex items-center gap-3">
            <Icon icon="solar:message-text-bold" />
            Join 12,400+ Creators
          </button>
        </div>
      </div>
    </section>
  );
}

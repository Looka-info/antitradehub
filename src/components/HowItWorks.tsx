"use client";

import { Icon } from "@iconify/react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

const steps = [
  {
    icon: "solar:hand-stars-bold-duotone",
    title: "Pick Your Loot",
    desc: "Browse or drag a card from the stack. Choose any digital asset you need.",
    step: "01",
  },
  {
    icon: "solar:file-check-bold-duotone",
    title: "Choose License",
    desc: "Personal, Commercial, or Extended. Pay once, own forever – no subscriptions.",
    step: "02",
  },
  {
    icon: "solar:cloud-download-bold-duotone",
    title: "Instant Access",
    desc: "Download immediately after purchase. No waiting, no gatekeeping.",
    step: "03",
  },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.set(".step-card", { opacity: 1, y: 0 });
      gsap.from(".step-card", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true },
        y: 50, opacity: 0, stagger: 0.18, duration: 0.8, ease: "power3.out",
      });
      gsap.from(".step-line", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%", once: true },
        scaleX: 0, transformOrigin: "left center", duration: 1.2, delay: 0.5, ease: "power2.inOut",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="how-it-works" ref={sectionRef} className="py-28 bg-transparent relative overflow-hidden">
      {/* Decorative lime blob */}
      <div
        className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(186,255,102,0.15) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20 relative z-10">
          <div className="section-badge mb-6 mx-auto inline-flex">
            <Icon icon="solar:compass-bold" /> Simple as Chaos
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter uppercase text-white">
            How to <span className="text-gradient-accent">Unlock</span> Your Assets
          </h2>
          <p className="text-lg font-medium text-zinc-500 mt-4 max-w-xl mx-auto">
            Three steps. Zero friction. Pure results.
          </p>
        </div>

        <div className="relative">
          {/* Connecting line with sliding progress dot */}
          <div className="hidden md:block absolute top-[52px] left-[calc(16.66%+28px)] right-[calc(16.66%+28px)] h-0.5 bg-white/10 z-0">
            <div className="step-line h-full bg-[#BAFF66] relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#BAFF66] rounded-full shadow-[0_0_12px_#BAFF66] z-10" />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-10 relative z-10">
            {steps.map((step, i) => (
              <div
                key={i}
                className="step-card bg-[#0a0a0a] border border-white/10 rounded-[28px] p-8 text-center group hover:border-[#BAFF66] hover:shadow-[0_12px_40px_rgba(186,255,102,0.2)] transition-all duration-500 relative"
              >
                {/* Step number badge */}
                <div className="absolute -top-4 left-8 bg-[#BAFF66] text-black w-10 h-10 rounded-xl border-2 border-[#0a0a0a] flex items-center justify-center font-black text-sm shadow-sm -rotate-3 group-hover:rotate-0 transition-transform">
                  {step.step}
                </div>

                {/* Animated Ring & Glowing Icon */}
                <div className="w-20 h-20 relative flex items-center justify-center mx-auto mb-6">
                  <div className="absolute inset-0 rounded-2xl border border-white/5 group-hover:border-[#BAFF66]/30 group-hover:scale-110 group-hover:rotate-45 transition-all duration-500" />
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center relative z-10 border border-white/10 group-hover:bg-[#BAFF66] group-hover:border-[#BAFF66] group-hover:shadow-[0_0_20px_rgba(186,255,102,0.3)] transition-all duration-300">
                    <Icon icon={step.icon} className="text-3xl text-zinc-400 group-hover:text-black transition-colors" />
                  </div>
                </div>

                <h3 className="text-xl font-black uppercase mb-3 tracking-tight text-white">{step.title}</h3>
                <p className="text-zinc-500 font-medium text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

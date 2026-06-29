"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@iconify/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Link from "next/link";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const features = [
  {
    id: 1,
    icon: "solar:bolt-bold-duotone",
    title: "Instant Downloads",
    description: "Get your assets instantly. No waiting, no BS. Download and start creating immediately.",
    cta: "Browse Products",
    link: "/products"
  },
  {
    id: 2,
    icon: "solar:infinity-bold-duotone",
    title: "Lifetime Access",
    description: "Buy once, own forever. All future updates included. No subscriptions, no recurring fees.",
    cta: "See Plans",
    link: "/products"
  },
  {
    id: 3,
    icon: "solar:briefcase-bold-duotone",
    title: "Commercial Licenses",
    description: "Get full rights for client projects. Modify, remix, resell with absolute confidence.",
    cta: "License Info",
    link: "/products"
  },
  {
    id: 4,
    icon: "solar:lock-unlocked-bold-duotone",
    title: "No Gatekeeping",
    description: "We don't believe in artificial scarcity. All assets available to all creators, always.",
    cta: "Join Now",
    link: "/products"
  },
  {
    id: 5,
    icon: "solar:user-bold-duotone",
    title: "Creator Friendly",
    description: "Built by creators, for creators. Designed to fit perfectly into your daily workflow.",
    cta: "Learn More",
    link: "/products"
  },
  {
    id: 6,
    icon: "solar:star-bold-duotone",
    title: "Premium Quality",
    description: "Every asset is hand-picked and tested. Only the absolute best make it to Anti Tradehub.",
    cta: "View Catalog",
    link: "/products"
  }
];

export default function Features() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check if we are on client
    if (typeof window === "undefined") return;

    const ctx = gsap.context(() => {
      // Ensure elements exist before animating
      const cards = gsap.utils.toArray(".feature-card");
      if (cards.length > 0) {
        gsap.from(cards, {
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 85%",
            toggleActions: "play none none none"
          },
          y: 40,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.out"
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 bg-transparent relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center gap-8 mb-20 relative z-10">
          <div className="space-y-4">
            <div className="inline-block premium-glass text-[#BAFF66] px-4 py-1 rounded-full font-black text-xs uppercase tracking-widest neon-glow">
              Core Benefits
            </div>
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter uppercase leading-none text-[#0a0a0a]">
              Built for the <br/> <span className="text-gradient-accent">Creative Chaos</span>
            </h2>
          </div>
          <div className="max-w-md ml-auto">
            <p className="text-xl font-medium text-zinc-300 leading-tight">
              No gatekeeping. No friction. Just the high-quality assets you need to dominate the marketplace.
            </p>
          </div>
        </div>

        {/* Feature Grid */}
        <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
          {features.map((feature, i) => (
            <div 
              key={feature.id}
              className="feature-card group premium-glass p-10 rounded-[30px] flex flex-col items-start gap-6 transition-all duration-300 relative overflow-hidden"
              onMouseEnter={(e) => {
                const target = e.currentTarget;
                gsap.to(target, { 
                  scale: 1.03, y: -8, 
                  duration: 0.5, ease: "elastic.out(1, 0.4)", overwrite: "auto"
                });
                const icon = target.querySelector('.feature-icon');
                if (icon) gsap.to(icon, { rotate: 10, scale: 1.15, duration: 0.4, ease: "back.out(2)" });
              }}
              onMouseLeave={(e) => {
                const target = e.currentTarget;
                gsap.to(target, { 
                  scale: 1, y: 0,
                  duration: 0.3, ease: "power2.out", overwrite: "auto"
                });
                const icon = target.querySelector('.feature-icon');
                if (icon) gsap.to(icon, { rotate: 0, scale: 1, duration: 0.3, ease: "power2.out" });
              }}
              onFocus={(e) => {
                const target = e.currentTarget;
                gsap.to(target, { scale: 1.03, y: -8, duration: 0.3, ease: "power2.out" });
              }}
              onBlur={(e) => {
                const target = e.currentTarget;
                gsap.to(target, { scale: 1, y: 0, duration: 0.3, ease: "power2.out" });
              }}
              tabIndex={0}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#BAFF66]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="feature-icon w-20 h-20 premium-glass rounded-2xl flex items-center justify-center text-[#BAFF66] neon-glow">
                <Icon icon={feature.icon} className="text-4xl" />
              </div>

              {/* Text Content */}
              <div className="space-y-4 relative z-10">
                <h3 className="text-2xl font-black uppercase tracking-tighter group-hover:text-[#BAFF66] transition-colors text-[#0a0a0a]">
                  {feature.title}
                </h3>
                <p className="text-zinc-300 font-medium leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* CTA */}
              <Link 
                href={feature.link}
                className="mt-auto flex items-center gap-2 font-black uppercase text-xs tracking-widest group/link outline-none focus-visible:ring-4 focus-visible:ring-[#BAFF66] rounded text-[#BAFF66] relative z-10"
                aria-label={`${feature.cta} for ${feature.title}`}
              >
                <span className="relative">
                  {feature.cta}
                  <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#BAFF66] group-hover/link:w-full transition-all duration-300 neon-glow" />
                </span>
                <Icon 
                  icon="solar:arrow-right-up-linear" 
                  className="text-lg group-hover/link:translate-x-1 group-hover/link:-translate-y-1 transition-transform" 
                />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Decorative Grid Accent */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-grid-pattern opacity-5 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-grid-pattern opacity-5 pointer-events-none" />
    </section>
  );
}

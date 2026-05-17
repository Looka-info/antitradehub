"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { Icon } from "@iconify/react";

export default function NewsletterCTA() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Safe initial set — use refs not class selectors for container
      gsap.set(containerRef.current, { scale: 0.96, opacity: 0 });
      gsap.set(".nl-text-el", { y: 40, opacity: 0 });
      gsap.set(".nl-form", { y: 24, opacity: 0 });
      gsap.set(".nl-icon-left, .nl-icon-right", { scale: 0.5, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });

      tl.to(containerRef.current, { scale: 1, opacity: 1, duration: 0.7, ease: "power3.out" })
        .to(".nl-text-el", { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "back.out(1.7)" }, "-=0.4")
        .to(".nl-form", { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" }, "-=0.2")
        .to(".nl-icon-left, .nl-icon-right", { scale: 1, opacity: 1, duration: 0.8, stagger: 0.2, ease: "elastic.out(1, 0.5)" }, "-=0.4");

      // Parallax
      gsap.to(".nl-icon-left", {
        y: -30,
        scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "bottom top", scrub: 1 },
      });
      gsap.to(".nl-icon-right", {
        y: 40,
        scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "bottom top", scrub: 1.5 },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-28 bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-6">
        <div
          ref={containerRef}
          className="bg-white/5 border border-white/10 rounded-[40px] p-12 md:p-20 text-center relative overflow-hidden"
        >
          {/* Background lime glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(186,255,102,0.15) 0%, transparent 70%)" }}
          />

          <div className="relative z-10">
            <div className="nl-text-el section-badge mb-6 inline-flex mx-auto bg-[#BAFF66] text-black">
              <Icon icon="solar:letter-bold" /> Stay in the Loop
            </div>

            <h2 className="nl-text-el text-5xl md:text-7xl font-black tracking-tighter uppercase mb-6 text-white">
              Join the <br />
              <span className="text-[#BAFF66]">Chaotic Empire</span>
            </h2>

            <p className="nl-text-el text-lg font-medium mb-10 max-w-xl mx-auto text-zinc-400">
              Get the latest drops, exclusive assets, and no-BS tips delivered straight to your inbox.
            </p>

            <div className="nl-form flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="you@chaos.com"
                className="flex-1 bg-white/5 border border-white/10 px-5 py-3.5 rounded-2xl font-medium text-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#BAFF66] focus:bg-white/10 transition-all"
              />
              <button className="bg-[#BAFF66] text-black px-8 py-3.5 rounded-2xl font-black text-lg hover:bg-white hover:text-black transition-all whitespace-nowrap">
                Subscribe
              </button>
            </div>

            <p className="nl-text-el mt-4 text-xs text-zinc-400 font-medium">
              No spam. Unsubscribe anytime. Join 12,400+ creators.
            </p>
          </div>

          {/* Decorative icons */}
          <div className="nl-icon-right absolute -bottom-8 -right-8 text-[180px] text-[#BAFF66]/10 -rotate-12 pointer-events-none">
            <Icon icon="solar:crown-minimalistic-bold-duotone" width="1em" height="1em" />
          </div>
          <div className="nl-icon-left absolute -top-8 -left-8 text-[180px] text-[#BAFF66]/10 rotate-12 pointer-events-none">
            <Icon icon="solar:bolt-bold-duotone" width="1em" height="1em" />
          </div>
        </div>
      </div>
    </section>
  );
}

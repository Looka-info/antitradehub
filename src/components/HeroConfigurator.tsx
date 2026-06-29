"use client";

import { useRef, useEffect, useCallback } from "react";
import { DigitalProduct } from "../types";
import { useCart } from "../lib/store";
import { Icon } from "@iconify/react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Link from "next/link";

if (typeof window !== "undefined") {
  gsap.registerPlugin(Draggable, ScrollTrigger);
}

export default function HeroConfigurator({ initialProducts }: { initialProducts: DigitalProduct[] }) {
  const { addToCart } = useCart();
  const containerRef = useRef<HTMLDivElement>(null);
  const cardStackRef = useRef<HTMLDivElement>(null);

  const hoveredRef = useRef<string | null>(null);
  const draggingRef = useRef(false);
  const isThrowingRef = useRef(false);
  const floatTweensRef = useRef<gsap.core.Tween[]>([]);
  const draggablesRef = useRef<Draggable[]>([]);
  const mouseThrottleRef = useRef(0);

  const stackProducts = (initialProducts || []).filter((p) => p.featured).slice(0, 3);
  if (stackProducts.length < 3) {
    stackProducts.push(...(initialProducts || []).filter((p) => !p.featured).slice(0, 3 - stackProducts.length));
  }

  const floatingObjects = [
    { emoji: "⚡", label: "Instant", x: "6%", y: "20%", size: "lg" as const, speed: 0.8, rotate: -6 },
    { emoji: "🔒", label: "Secure", x: "86%", y: "16%", size: "md" as const, speed: 1.2, rotate: 8 },
    { emoji: "🎮", label: "Gaming", x: "4%", y: "58%", size: "md" as const, speed: 1.0, rotate: -4 },
    { emoji: "🎨", label: "Design", x: "90%", y: "46%", size: "sm" as const, speed: 0.6, rotate: 12 },
    { emoji: "🤖", label: "AI Tools", x: "14%", y: "84%", size: "sm" as const, speed: 1.4, rotate: -10 },
    { emoji: "🌐", label: "VPN", x: "87%", y: "76%", size: "md" as const, speed: 0.9, rotate: 6 },
    { emoji: "🎵", label: "Music", x: "46%", y: "6%", size: "sm" as const, speed: 1.1, rotate: -8 },
    { emoji: "🎬", label: "Stream", x: "52%", y: "90%", size: "sm" as const, speed: 0.7, rotate: 14 },
  ];

  const applyHoverEffect = useCallback((productId: string) => {
    document.querySelectorAll<HTMLElement>(".stack-layer").forEach((card) => {
      const id = card.getAttribute("data-product-id");
      const inner = card.querySelector<HTMLElement>(".card-inner");
      if (!inner) return;
      if (id === productId) {
        card.style.zIndex = "200";
        gsap.to(inner, {
          scale: 1.05, boxShadow: "0 20px 60px rgba(186,255,102,0.35), 0 0 0 2px #BAFF66",
          opacity: 1, filter: "blur(0px)", duration: 0.4, ease: "power2.out", overwrite: "auto",
        });
        const btn = inner.querySelector<HTMLElement>(".card-btn-container");
        if (btn) gsap.to(btn, { maxHeight: 200, opacity: 1, duration: 0.35, ease: "power2.out" });
      } else {
        card.style.zIndex = "";
        gsap.to(inner, {
          scale: 0.97, boxShadow: "0 2px 16px rgba(0,0,0,0.06)", opacity: 0.45, filter: "blur(2px)",
          duration: 0.3, ease: "power2.out", overwrite: "auto",
        });
        const btn = inner.querySelector<HTMLElement>(".card-btn-container");
        if (btn) gsap.to(btn, { maxHeight: 0, opacity: 0, duration: 0.25, ease: "power2.in" });
      }
    });
  }, []);

  const clearHoverEffect = useCallback(() => {
    document.querySelectorAll<HTMLElement>(".stack-layer").forEach((card) => {
      const inner = card.querySelector<HTMLElement>(".card-inner");
      card.style.zIndex = "";
      if (!inner) return;
      gsap.to(inner, {
        scale: 1, boxShadow: "0 2px 16px rgba(0,0,0,0.06)", opacity: 1, filter: "blur(0px)",
        duration: 0.35, ease: "power2.out", overwrite: "auto",
      });
      const btn = inner.querySelector<HTMLElement>(".card-btn-container");
      if (btn) gsap.to(btn, { maxHeight: 0, opacity: 0, duration: 0.25, ease: "power2.in" });
    });
  }, []);

  const applyDragEffect = useCallback((productId: string) => {
    document.querySelectorAll<HTMLElement>(".stack-layer").forEach((card) => {
      const id = card.getAttribute("data-product-id");
      const inner = card.querySelector<HTMLElement>(".card-inner");
      if (!inner) return;
      if (id === productId) {
        card.style.zIndex = "1000";
        gsap.to(inner, {
          scale: 1.06, boxShadow: "0 30px 80px rgba(186,255,102,0.45), 0 0 0 2px #BAFF66",
          opacity: 1, duration: 0.2, overwrite: "auto",
        });
      } else {
        card.style.zIndex = "";
        gsap.to(inner, { scale: 0.96, opacity: 0.3, filter: "blur(2px)", duration: 0.2, overwrite: "auto" });
      }
    });
  }, []);

  const handleAddToCart = useCallback((product: DigitalProduct) => {
    addToCart(product, "personal");
    gsap.fromTo(`.card-btn-${product.id}`, { scale: 1 }, { scale: 1.15, duration: 0.15, yoyo: true, repeat: 1, ease: "elastic.out(1, 0.3)" });
  }, [addToCart]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, product: DigitalProduct) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleAddToCart(product); }
  }, [handleAddToCart]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Text entrance
      const textEls = containerRef.current?.querySelectorAll(".hero-text-element");
      if (textEls?.length) gsap.from(textEls, { y: 60, opacity: 0, stagger: 0.15, duration: 1, ease: "power4.out" });

      // Cards entrance
      const layers = containerRef.current?.querySelectorAll(".stack-layer");
      if (layers?.length) {
        gsap.from(layers, {
          scale: 0.6, opacity: 0, y: 80,
          rotation: (i) => (i === 0 ? 0 : i === 1 ? -8 : 8),
          stagger: 0.12, duration: 1.2, ease: "back.out(1.7)", delay: 0.4,
        });
      }

      // Badges entrance
      const floatObjs = containerRef.current?.querySelectorAll(".hero-float-obj");
      if (floatObjs?.length) {
        gsap.from(floatObjs, {
          scale: 0, opacity: 0, rotation: (i) => (i % 2 === 0 ? -20 : 20),
          stagger: 0.07, duration: 0.7, ease: "back.out(2.5)", delay: 0.7,
        });
      }

      // Idle floats
      const floaters: gsap.core.Tween[] = [];
      ([".layer-3", ".layer-2", ".layer-1"] as const).forEach((sel, i) => {
        const el = containerRef.current?.querySelector(sel);
        if (!el) return;
        floaters.push(gsap.to(el, {
          y: i === 0 ? "-=14" : i === 1 ? "+=18" : "-=22",
          rotation: i === 0 ? "+=1.5" : i === 1 ? "-=2.5" : "+=3.5",
          duration: 3.5 + i, repeat: -1, yoyo: true, ease: "sine.inOut", delay: i * 0.5,
        }));
      });
      floatTweensRef.current = floaters;

      // Badge floats
      containerRef.current?.querySelectorAll<HTMLElement>(".hero-float-obj").forEach((el, i) => {
        gsap.to(el, {
          y: `+=${8 + i * 4}`, rotation: `+=${i % 2 === 0 ? 2.5 : -2.5}`,
          duration: 2.5 + i * 0.4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: i * 0.2,
        });
      });

      // Glow
      const glowEl = containerRef.current?.querySelector(".hero-glow");
      if (glowEl) gsap.to(glowEl, { opacity: 0.35, scale: 1.2, duration: 4, repeat: -1, yoyo: true, ease: "sine.inOut" });

      // Draggable — cards
      let vX = 0, vY = 0, lastX = 0, lastY = 0;
      const cardDraggables = Draggable.create(".stack-layer", {
        type: "x,y", edgeResistance: 0.85, bounds: containerRef.current,
        onDragStart: function () {
          const target = this.target as HTMLElement;
          const productId = target.getAttribute("data-product-id")!;
          draggingRef.current = true; hoveredRef.current = productId;
          const idx = target.classList.contains("layer-1") ? 0 : target.classList.contains("layer-2") ? 1 : 2;
          floaters[idx]?.pause();
          applyDragEffect(productId);
          lastX = this.x; lastY = this.y;
        },
        onDrag: function () { vX = this.x - lastX; vY = this.y - lastY; lastX = this.x; lastY = this.y; },
        onDragEnd: function () {
          draggingRef.current = false;
          const target = this.target as HTMLElement;
          const idx = target.classList.contains("layer-1") ? 0 : target.classList.contains("layer-2") ? 1 : 2;
          const throwX = gsap.utils.clamp(-300, 300, vX * 15);
          const throwY = gsap.utils.clamp(-200, 200, vY * 15);
          isThrowingRef.current = true;
          gsap.timeline({
            onComplete: () => { floaters[idx]?.resume(); isThrowingRef.current = false; clearHoverEffect(); hoveredRef.current = null; },
          })
            .to(target, { x: `+=${throwX}`, y: `+=${throwY}`, rotation: `+=${vX * 1.2}`, duration: 0.45, ease: "power2.out" })
            .to(target, { y: gsap.utils.random(40, 120), duration: 0.65, ease: "bounce.out" })
            .to(target, { rotation: gsap.utils.random(-2, 2), duration: 0.5, ease: "power2.inOut" });
          gsap.to(target, { scale: 1, duration: 0.3, overwrite: "auto" });
        },
      });

      // Draggable — badges
      const badgeDraggables = Draggable.create(".hero-float-obj", {
        type: "x,y", edgeResistance: 0.65, bounds: containerRef.current,
        onDragStart: function () {
          const inner = (this.target as HTMLElement).querySelector<HTMLElement>("div");
          if (inner) gsap.to(inner, { scale: 1.15, backgroundColor: "#BAFF66", color: "#000", duration: 0.2 });
        },
        onDragEnd: function () {
          const target = this.target as HTMLElement;
          const inner = target.querySelector<HTMLElement>("div");
          if (inner) gsap.to(inner, { scale: 1, backgroundColor: "#ffffff", color: "#0a0a0a", duration: 0.4, ease: "elastic.out(1, 0.4)" });
          gsap.to(target, { x: 0, y: 0, duration: 1.2, ease: "elastic.out(1, 0.3)", delay: 0.1 });
        },
      });

      draggablesRef.current = [...cardDraggables, ...badgeDraggables];
    }, containerRef);

    return () => { draggablesRef.current.forEach((d) => d.kill()); draggablesRef.current = []; ctx.revert(); };
  }, [applyDragEffect, clearHoverEffect]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current || draggingRef.current || isThrowingRef.current) return;
    const topCard = document.elementsFromPoint(e.clientX, e.clientY)
      .find((el) => el.classList.contains("stack-layer") && el.getAttribute("data-product-id")) as HTMLElement | undefined;

    if (topCard) {
      const pid = topCard.getAttribute("data-product-id")!;
      if (hoveredRef.current !== pid) { hoveredRef.current = pid; applyHoverEffect(pid); }
    } else if (hoveredRef.current !== null) {
      hoveredRef.current = null; clearHoverEffect();
    }

    const now = performance.now();
    if (now - mouseThrottleRef.current < 16) return;
    mouseThrottleRef.current = now;

    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5;
    const y = (e.clientY - top) / height - 0.5;

    gsap.to(cardStackRef.current, { rotateY: x * 16, rotateX: -y * 16, duration: 0.5, ease: "power2.out", overwrite: "auto" });
    const l3 = containerRef.current.querySelector(".layer-3 .card-parallax-wrapper");
    const l2 = containerRef.current.querySelector(".layer-2 .card-parallax-wrapper");
    const l1 = containerRef.current.querySelector(".layer-1 .card-parallax-wrapper");
    if (l3) gsap.to(l3, { x: -x * 12, y: -y * 12, duration: 0.6, overwrite: "auto" });
    if (l2) gsap.to(l2, { x: -x * 8, y: -y * 8, duration: 0.6, overwrite: "auto" });
    if (l1) gsap.to(l1, { x: -x * 4, y: -y * 4, duration: 0.6, overwrite: "auto" });
    containerRef.current.querySelectorAll<HTMLElement>(".hero-float-obj").forEach((el) => {
      const speed = parseFloat(el.dataset.speed || "1");
      gsap.to(el, { x: -x * 25 * speed, y: -y * 16 * speed, duration: 0.8, ease: "power2.out", overwrite: "auto" });
    });
  }, [applyHoverEffect, clearHoverEffect]);

  const handleMouseLeave = useCallback(() => {
    if (draggingRef.current || isThrowingRef.current) return;
    hoveredRef.current = null; clearHoverEffect();
  }, [clearHoverEffect]);

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen pt-32 pb-20 overflow-hidden bg-transparent perspective-[1500px]"
      aria-label="Hero section"
    >
      {/* Subtle grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-100" aria-hidden="true" />
      
      {/* Lime glow accent */}
      <div
        className="hero-glow absolute top-1/2 right-0 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none -z-10"
        style={{ background: "radial-gradient(circle, rgba(186,255,102,0.25) 0%, transparent 70%)", opacity: 0.2 }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10 w-full grid lg:grid-cols-2 gap-16 items-center">
        {/* ─── LEFT ─── */}
        <div className="flex flex-col items-start text-left">
          <div className="hero-text-element section-badge mb-8 -rotate-1">
            SUBSCRIPTION HUB
          </div>

          <div className="hero-text-element cursor-default mb-6">
            <h1 className="text-7xl md:text-8xl font-black tracking-tighter leading-[0.85] uppercase select-none text-white">
              <span className="inline-block hover:text-[#8ecc33] transition-colors duration-300 cursor-default hover-glitch">
                Subscribe.
              </span>{" "}
              <br />
              <span className="text-gradient-accent inline-block">Access.</span>{" "}
              <br />
              <span className="relative inline-block group/custom overflow-hidden">
                <span className="relative z-10 group-hover/custom:text-black transition-colors duration-300">Dominate.</span>
                <span className="absolute inset-0 bg-[#BAFF66] -z-10 translate-y-full group-hover/custom:translate-y-0 transition-transform duration-500 ease-expo" />
              </span>
            </h1>
          </div>

          <p className="hero-text-element text-lg md:text-xl font-medium text-zinc-500 max-w-lg leading-relaxed mb-10">
            Premium subscriptions for streaming, AI tools, design, VPN, gaming, and more. Instant delivery. No gatekeeping.
          </p>

          <div className="hero-text-element flex flex-wrap gap-4">
            <Link
              href="/products"
              className="bg-[#BAFF66] text-black px-8 py-4 rounded-2xl font-black text-lg uppercase hover:bg-white hover:text-black transition-all duration-300 flex items-center gap-3 shadow-md hover:shadow-[0_8px_30px_rgba(186,255,102,0.4)]"
            >
              Explore Drops <Icon icon="solar:arrow-right-up-bold" />
            </Link>
            <Link
              href="#how-it-works"
              className="border-2 border-white/10 text-zinc-300 px-8 py-4 rounded-2xl font-black text-lg uppercase hover:border-[#BAFF66] hover:text-white transition-all duration-300"
            >
              How it works
            </Link>
          </div>

          <div className="hero-text-element mt-12 flex items-center gap-4">
            <div className="flex -space-x-3" aria-label="Trusted users">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-zinc-800 bg-[#0a0a0a] flex items-center justify-center overflow-hidden shadow-sm">
                  <img src={`https://i.pravatar.cc/100?u=${i + 10}`} alt={`User ${i}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <p className="text-sm font-black uppercase tracking-tight text-zinc-400">
              Trusted by <span className="bg-[#BAFF66] text-black px-1.5 rounded-sm">12,400+</span> creators
            </p>
          </div>
        </div>

        {/* ─── RIGHT: card stack ─── */}
        <div
          ref={cardStackRef}
          className="relative h-[560px] w-full flex items-center justify-center"
          style={{ transformStyle: "preserve-3d", willChange: "transform" }}
          role="group"
          aria-label="Interactive product card stack – drag cards to explore"
        >
          {stackProducts.map((product, index) => {
            const layer = stackProducts.length - index;
            const rotation = index === 0 ? 0 : index === 1 ? -3 : 5;
            const offset = index * 28;
            return (
              <div
                key={product.id}
                data-product-id={product.id}
                className={`stack-layer layer-${layer} absolute w-[320px] md:w-[380px] cursor-grab active:cursor-grabbing`}
                style={{ zIndex: layer * 10, transform: `translate(${offset}px, ${-offset}px) rotate(${rotation}deg)`, transformStyle: "preserve-3d", willChange: "transform" }}
                role="button"
                aria-label={`${product.name} – $${product.price}`}
                tabIndex={0}
                onFocus={() => { if (!draggingRef.current && !isThrowingRef.current) { hoveredRef.current = product.id; applyHoverEffect(product.id); } }}
                onBlur={() => { if (!draggingRef.current && !isThrowingRef.current) { hoveredRef.current = null; clearHoverEffect(); } }}
                onKeyDown={(e) => handleKeyDown(e, product)}
              >
                <div className="card-parallax-wrapper pointer-events-none" style={{ willChange: "transform" }}>
                  <div className="card-inner bg-[#0a0a0a] border border-white/10 relative p-5 rounded-[36px] pointer-events-auto shadow-lg" style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.4)" }}>
                    <div className="aspect-[4/3] rounded-[24px] overflow-hidden mb-5 relative select-none">
                      <img
                        src={product.thumbnail}
                        alt={`${product.name} preview`}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110"
                        draggable={false}
                      />
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent -translate-x-full group-hover/card:animate-scanner pointer-events-none" />
                      <div className="absolute top-3 left-3 bg-[#BAFF66] text-black px-3 py-1 rounded-full text-[10px] font-black uppercase z-20">
                        {product.category}
                      </div>
                    </div>

                    <div className="flex justify-between items-start mb-4 pointer-events-none">
                      <div>
                        <h3 className="font-black text-xl uppercase tracking-tighter leading-none mb-1 line-clamp-1 text-white">
                          {product.name}
                        </h3>
                        <p className="text-xs font-bold text-zinc-400 uppercase">{product.tagline}</p>
                      </div>
                      <div className="bg-[#BAFF66] px-3 py-1 rounded-xl font-black text-base text-black border border-[#BAFF66]">
                        ${product.price}
                      </div>
                    </div>

                    <div className="overflow-hidden opacity-0 max-h-0 card-btn-container">
                      <button
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={() => handleAddToCart(product)}
                        className={`card-btn-${product.id} w-full bg-white/10 text-white py-3.5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#BAFF66] hover:text-black transition-all duration-300`}
                        aria-label={`Add ${product.name} to cart`}
                        tabIndex={0}
                      >
                        <Icon icon="solar:cart-large-minimalistic-bold" className="text-xl" />
                        Add to Stack
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Floating badges ─── */}
      {floatingObjects.map((obj, i) => {
        const sizeClass = { sm: "px-3 py-1.5 text-xs gap-1.5", md: "px-4 py-2 text-sm gap-2", lg: "px-5 py-2.5 text-base gap-2" }[obj.size];
        return (
          <div
            key={i}
            className="hero-float-obj absolute z-[5] pointer-events-auto cursor-grab active:cursor-grabbing select-none"
            style={{ left: obj.x, top: obj.y, transform: `rotate(${obj.rotate}deg)` }}
            data-speed={obj.speed}
            aria-hidden="true"
          >
            <div className={`flex items-center ${sizeClass} bg-[#0a0a0a] border border-white/10 rounded-full font-black uppercase tracking-tight text-white hover:bg-[#BAFF66] hover:border-[#BAFF66] hover:text-black hover:scale-110 transition-all duration-300 shadow-sm`}>
              <span>{obj.emoji}</span>
              <span>{obj.label}</span>
            </div>
          </div>
        );
      })}

      {/* Decorative */}
      <div className="absolute top-1/4 right-10 pointer-events-none opacity-10 text-white" aria-hidden="true">
        <Icon icon="solar:star-fall-bold" className="text-8xl animate-spin-slow" />
      </div>
      <div className="absolute bottom-1/4 left-10 pointer-events-none opacity-10 text-white" aria-hidden="true">
        <Icon icon="solar:planet-bold" className="text-7xl animate-pulse" />
      </div>
    </section>
  );
}

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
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

/* ─────────────────────────────────────────────
   Text Scramble Utility
───────────────────────────────────────────── */
class TextScramble {
  el: HTMLElement;
  chars = "!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  queue: { from: string; to: string; start: number; end: number; char?: string }[] = [];
  frame = 0;
  frameRequest = 0;
  resolve!: () => void;

  constructor(el: HTMLElement) {
    this.el = el;
    this.update = this.update.bind(this);
  }

  setText(newText: string) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise<void>((res) => (this.resolve = res));
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || "";
      const to = newText[i] || "";
      const start = Math.floor(Math.random() * 20);
      const end = start + Math.floor(Math.random() * 20);
      this.queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }

  update() {
    let output = "";
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      const { from, to, start, end } = this.queue[i];
      let { char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.chars[Math.floor(Math.random() * this.chars.length)];
          this.queue[i].char = char;
        }
        output += `<span class="scramble-char">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
}

/* ─────────────────────────────────────────────
   Noise SVG filter id
───────────────────────────────────────────── */
const NOISE_ID = "hero-noise-filter";

export default function HeroConfigurator({
  initialProducts,
}: {
  initialProducts: DigitalProduct[];
}) {
  const { addToCart } = useCart();
  const containerRef = useRef<HTMLDivElement>(null);
  const cardStackRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);

  const hoveredRef = useRef<string | null>(null);
  const draggingRef = useRef(false);
  const isThrowingRef = useRef(false);
  const floatTweensRef = useRef<gsap.core.Tween[]>([]);
  const draggablesRef = useRef<Draggable[]>([]);
  const mouseThrottleRef = useRef(0);
  const cursorXRef = useRef(0);
  const cursorYRef = useRef(0);
  const scramblerRefs = useRef<TextScramble[]>([]);

  const stackProducts = (initialProducts || []).filter((p) => p.featured).slice(0, 3);
  if (stackProducts.length < 3) {
    stackProducts.push(
      ...(initialProducts || [])
        .filter((p) => !p.featured)
        .slice(0, 3 - stackProducts.length)
    );
  }

  /* ── Stat counters for social proof ── */
  const stats = [
    { value: "12.4K", label: "Elite Members" },
    { value: "99%", label: "Uptime" },
    { value: "4.9★", label: "Satisfaction" },
  ];

  /* ── Category tags ── */
  const categories = ["AI Tools", "Design", "VPN", "Gaming", "Streaming", "Security"];

  /* ─────────────────────────────────────────
     DOM helpers – hover / drag effects
  ───────────────────────────────────────────*/
  const applyHoverEffect = useCallback((productId: string) => {
    document.querySelectorAll<HTMLElement>(".stack-layer").forEach((card) => {
      const id = card.getAttribute("data-product-id");
      const inner = card.querySelector<HTMLElement>(".card-inner");
      if (!inner) return;
      if (id === productId) {
        card.style.zIndex = "200";
        gsap.to(inner, {
          scale: 1.04,
          duration: 0.6,
          ease: "elastic.out(1, 0.5)",
          overwrite: "auto",
        });
        gsap.to(inner.querySelector(".card-glow"), {
          opacity: 1,
          duration: 0.4,
          overwrite: "auto",
        });
        const btn = inner.querySelector<HTMLElement>(".card-btn-container");
        if (btn) gsap.to(btn, { maxHeight: 200, opacity: 1, duration: 0.4, ease: "power3.out" });
      } else {
        card.style.zIndex = "";
        gsap.to(inner, {
          scale: 0.96,
          duration: 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(inner.querySelector(".card-glow"), { opacity: 0, duration: 0.3, overwrite: "auto" });
        const btn = inner.querySelector<HTMLElement>(".card-btn-container");
        if (btn) gsap.to(btn, { maxHeight: 0, opacity: 0, duration: 0.3, ease: "power3.in" });
      }
    });
  }, []);

  const clearHoverEffect = useCallback(() => {
    document.querySelectorAll<HTMLElement>(".stack-layer").forEach((card) => {
      const inner = card.querySelector<HTMLElement>(".card-inner");
      card.style.zIndex = "";
      if (inner) {
        gsap.to(inner, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)", overwrite: "auto" });
        gsap.to(inner.querySelector(".card-glow"), { opacity: 0, duration: 0.3, overwrite: "auto" });
        const btn = inner.querySelector<HTMLElement>(".card-btn-container");
        if (btn) gsap.to(btn, { maxHeight: 0, opacity: 0, duration: 0.3, ease: "power3.in" });
      }
    });
  }, []);

  const applyDragEffect = useCallback((productId: string) => {
    document.querySelectorAll<HTMLElement>(".stack-layer").forEach((card) => {
      const id = card.getAttribute("data-product-id");
      const inner = card.querySelector<HTMLElement>(".card-inner");
      if (!inner) return;
      if (id === productId) {
        card.style.zIndex = "1000";
        gsap.to(inner, { scale: 1.06, duration: 0.2, overwrite: "auto" });
        gsap.to(inner.querySelector(".card-glow"), { opacity: 1, duration: 0.2 });
      } else {
        card.style.zIndex = "";
        gsap.to(inner, { scale: 0.94, duration: 0.3, overwrite: "auto" });
      }
    });
  }, []);

  /* ─────────────────────────────────────────
     GSAP Init
  ───────────────────────────────────────────*/
  useEffect(() => {
    // Text scramble setup
    document.querySelectorAll<HTMLElement>(".scramble-target").forEach((el, i) => {
      const fx = new TextScramble(el);
      scramblerRefs.current[i] = fx;
      const originalText = el.dataset.text || el.innerText;
      el.dataset.text = originalText;
      setTimeout(() => fx.setText(originalText), 600 + i * 200);
    });

    // Custom magnetic cursor
    const cursor = cursorRef.current;
    const dot = cursorDotRef.current;
    let raf: number;
    const moveCursor = () => {
      if (cursor) {
        gsap.set(cursor, { x: cursorXRef.current - 20, y: cursorYRef.current - 20 });
      }
      if (dot) {
        gsap.set(dot, { x: cursorXRef.current - 3, y: cursorYRef.current - 3 });
      }
      raf = requestAnimationFrame(moveCursor);
    };
    raf = requestAnimationFrame(moveCursor);

    const ctx = gsap.context(() => {
      /* ── Entry: stagger the entire left col ── */
      const heroTl = gsap.timeline({ delay: 0.2 });
      heroTl
        .from(".hero-eyebrow", { y: 30, opacity: 0, duration: 0.8, ease: "power4.out" })
        .from(".hero-headline", { y: 80, opacity: 0, duration: 1, ease: "power4.out" }, "-=0.5")
        .from(".hero-sub", { y: 40, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.6")
        .from(".hero-cat-tag", { scale: 0, opacity: 0, stagger: 0.06, duration: 0.5, ease: "back.out(2)" }, "-=0.5")
        .from(".hero-cta-group", { y: 30, opacity: 0, duration: 0.7, ease: "power3.out" }, "-=0.3")
        .from(".hero-stats-row", { y: 20, opacity: 0, duration: 0.6, ease: "power3.out" }, "-=0.3");

      /* ── Cards entry ── */
      gsap.from(".stack-layer", {
        scale: 0.4,
        opacity: 0,
        y: 120,
        rotation: (i) => [0, -12, 14][i] || 0,
        stagger: 0.12,
        duration: 1.4,
        ease: "back.out(1.4)",
        delay: 0.8,
      });

      /* ── Decorative lines ── */
      gsap.from(".deco-line", { scaleX: 0, duration: 1.2, ease: "power4.inOut", stagger: 0.1, delay: 0.4 });
      gsap.from(".deco-dot", { scale: 0, opacity: 0, stagger: 0.05, duration: 0.5, ease: "back.out(3)", delay: 1 });

      /* ── Floating tweens ── */
      const ft = [
        gsap.to(".layer-3", { y: "-=18", rotation: "+=2", duration: 3.2, repeat: -1, yoyo: true, ease: "sine.inOut" }),
        gsap.to(".layer-2", { y: "+=22", rotation: "-=3", duration: 4.1, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 0.7 }),
        gsap.to(".layer-1", { y: "-=28", rotation: "+=4", duration: 5, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.4 }),
      ];
      floatTweensRef.current = ft;

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top bottom",
        end: "bottom top",
        onEnter: () => ft.forEach((f) => f.resume()),
        onLeave: () => ft.forEach((f) => f.pause()),
        onEnterBack: () => ft.forEach((f) => f.resume()),
        onLeaveBack: () => ft.forEach((f) => f.pause()),
      });

      /* ── Ambient orb pulse ── */
      gsap.to(".hero-orb-1", { scale: 1.3, opacity: 0.12, duration: 5, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".hero-orb-2", { scale: 1.2, opacity: 0.08, duration: 7, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2 });

      /* ── Draggable ── */
      let vX = 0, vY = 0, lX = 0, lY = 0;
      const draggableInstances = Draggable.create(".stack-layer", {
        type: "x,y",
        edgeResistance: 0.85,
        bounds: containerRef.current,
        onDragStart: function () {
          const target = this.target as HTMLElement;
          draggingRef.current = true;
          hoveredRef.current = target.getAttribute("data-product-id")!;
          const idx = target.classList.contains("layer-1") ? 0 : target.classList.contains("layer-2") ? 1 : 2;
          ft[idx]?.pause();
          applyDragEffect(hoveredRef.current);
          lX = this.x; lY = this.y;
          if (cursor) gsap.to(cursor, { scale: 1.8, duration: 0.3 });
        },
        onDrag: function () {
          vX = this.x - lX; vY = this.y - lY;
          lX = this.x; lY = this.y;
        },
        onDragEnd: function () {
          draggingRef.current = false;
          const target = this.target as HTMLElement;
          const idx = target.classList.contains("layer-1") ? 0 : target.classList.contains("layer-2") ? 1 : 2;
          const throwX = gsap.utils.clamp(-320, 320, vX * 14);
          const throwY = gsap.utils.clamp(-200, 200, vY * 14);
          isThrowingRef.current = true;
          if (cursor) gsap.to(cursor, { scale: 1, duration: 0.3 });

          gsap.timeline({
            onComplete: () => {
              ft[idx]?.resume();
              isThrowingRef.current = false;
              clearHoverEffect();
              hoveredRef.current = null;
            },
          })
            .to(target, { x: `+=${throwX}`, y: `+=${throwY}`, rotation: `+=${vX * 1.2}`, duration: 0.5, ease: "power2.out" })
            .to(target, { y: gsap.utils.random(40, 140), duration: 0.7, ease: "bounce.out" })
            .to(target, { rotation: gsap.utils.random(-3, 3), duration: 0.6, ease: "elastic.out(1, 0.4)" });
        },
      });
      draggablesRef.current = draggableInstances;
    }, containerRef);

    return () => {
      cancelAnimationFrame(raf);
      draggablesRef.current.forEach((d) => d.kill());
      ctx.revert();
    };
  }, [applyDragEffect, clearHoverEffect]);

  /* ─────────────────────────────────────────
     Mouse Events
  ───────────────────────────────────────────*/
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      cursorXRef.current = e.clientX;
      cursorYRef.current = e.clientY;

      if (draggingRef.current || isThrowingRef.current) return;

      const elements = document.elementsFromPoint(e.clientX, e.clientY);
      const topCard = elements.find(
        (el) => el.classList.contains("stack-layer") && el.getAttribute("data-product-id")
      ) as HTMLElement | undefined;

      if (topCard) {
        const pid = topCard.getAttribute("data-product-id")!;
        if (hoveredRef.current !== pid) {
          hoveredRef.current = pid;
          applyHoverEffect(pid);
        }
        if (cursorRef.current) gsap.to(cursorRef.current, { scale: 1.5, borderColor: "#B9FF66", duration: 0.3, overwrite: "auto" });
      } else {
        if (hoveredRef.current !== null) {
          hoveredRef.current = null;
          clearHoverEffect();
        }
        if (cursorRef.current) gsap.to(cursorRef.current, { scale: 1, borderColor: "rgba(255,255,255,0.5)", duration: 0.3, overwrite: "auto" });
      }

      const now = performance.now();
      if (now - mouseThrottleRef.current < 16) return;
      mouseThrottleRef.current = now;

      if (!containerRef.current) return;
      const { left, top, width, height } = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - left) / width - 0.5;
      const y = (e.clientY - top) / height - 0.5;

      gsap.to(cardStackRef.current, { rotateY: x * 16, rotateX: -y * 16, duration: 0.6, ease: "power2.out", overwrite: "auto" });
      gsap.to(".layer-3 .card-parallax-wrapper", { x: -x * 18, y: -y * 18, duration: 0.7, overwrite: "auto" });
      gsap.to(".layer-2 .card-parallax-wrapper", { x: -x * 12, y: -y * 12, duration: 0.7, overwrite: "auto" });
      gsap.to(".layer-1 .card-parallax-wrapper", { x: -x * 6, y: -y * 6, duration: 0.7, overwrite: "auto" });
    },
    [applyHoverEffect, clearHoverEffect]
  );

  const handleMouseLeave = useCallback(() => {
    if (draggingRef.current || isThrowingRef.current) return;
    hoveredRef.current = null;
    clearHoverEffect();
    gsap.to(cardStackRef.current, { rotateY: 0, rotateX: 0, duration: 1, ease: "elastic.out(1, 0.4)" });
  }, [clearHoverEffect]);

  const handleAddToCart = useCallback(
    (product: DigitalProduct) => {
      addToCart(product, "personal");
      gsap.timeline()
        .to(`.card-btn-${product.id}`, { scale: 0.92, duration: 0.08 })
        .to(`.card-btn-${product.id}`, { scale: 1.12, duration: 0.18, ease: "elastic.out(1.5, 0.3)" })
        .to(`.card-btn-${product.id}`, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.4)" });
    },
    [addToCart]
  );

  /* ─────────────────────────────────────────
     Card configs
  ───────────────────────────────────────────*/
  const cardLayerConfig = [
    { rotation: 6, offset: 60, zBase: 10, classLabel: "layer-1" },
    { rotation: -3, offset: 30, zBase: 20, classLabel: "layer-2" },
    { rotation: 0, offset: 0, zBase: 30, classLabel: "layer-3" },
  ];

  return (
    <>
      {/* SVG Noise Filter */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <filter id={NOISE_ID}>
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
            <feBlend in="SourceGraphic" mode="multiply" />
          </filter>
        </defs>
      </svg>

      {/* Magnetic Cursor */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 w-10 h-10 border-2 border-white/50 rounded-full pointer-events-none z-[9999] mix-blend-difference"
        style={{ transform: "translate(-50%,-50%)" }}
      />
      <div
        ref={cursorDotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-white rounded-full pointer-events-none z-[9999] mix-blend-difference"
        style={{ transform: "translate(-50%,-50%)" }}
      />

      <section
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative min-h-screen overflow-hidden bg-[#080808] border-b border-white/10"
        style={{ cursor: "none" }}
        aria-label="Hero – Browse featured digital subscriptions"
        role="region"
      >
        {/* ── Ambient Orbs ── */}
        <div className="hero-orb-1 absolute top-[-20%] left-[-10%] w-[700px] h-[700px] rounded-full bg-[#B9FF66] opacity-[0.07] blur-[140px] pointer-events-none" />
        <div className="hero-orb-2 absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[#6644FF] opacity-[0.06] blur-[140px] pointer-events-none" />

        {/* ── Fine Grid ── */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* ── Noise Grain ── */}
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none mix-blend-overlay"
          style={{ filter: `url(#${NOISE_ID})` }}
        />

        {/* ── Decorative deco dots ── */}
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className="deco-dot absolute w-1 h-1 rounded-full bg-white/20"
            style={{
              left: `${(i % 6) * 18 + 4}%`,
              top: `${Math.floor(i / 6) * 25 + 8}%`,
            }}
          />
        ))}

        {/* ── Horizontal deco lines ── */}
        <div className="deco-line absolute top-[38%] left-0 w-[18%] h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" style={{ transformOrigin: "left" }} />
        <div className="deco-line absolute top-[62%] right-0 w-[14%] h-px bg-gradient-to-l from-transparent via-white/15 to-transparent" style={{ transformOrigin: "right" }} />

        {/* ── Main Content ── */}
        <div className="max-w-[1400px] mx-auto px-8 lg:px-16 relative z-10 w-full min-h-screen grid lg:grid-cols-[1fr_1fr] gap-12 items-center pt-32 pb-24">

          {/* ─── LEFT ─── */}
          <div className="flex flex-col items-start text-left space-y-8">

            {/* Eyebrow */}
            <div className="hero-eyebrow flex items-center gap-3">
              <span className="inline-block w-6 h-px bg-[#B9FF66]" />
              <span className="font-mono text-[#B9FF66] text-xs tracking-[0.3em] uppercase">
                Digital Subscription Hub
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9FF66] animate-pulse" />
            </div>

            {/* Headline */}
            <div className="hero-headline leading-none">
              <h1 className="font-black uppercase tracking-[-0.04em] text-white" style={{ fontSize: "clamp(3.5rem, 8vw, 7.5rem)", lineHeight: 0.88 }}>
                <span className="block overflow-hidden">
                  <span className="block scramble-target" data-text="SUBSCRIBE">SUBSCRIBE</span>
                </span>
                <span
                  className="block scramble-target"
                  data-text="ACCESS."
                  style={{
                    WebkitTextStroke: "2px #B9FF66",
                    color: "transparent",
                  }}
                >
                  ACCESS.
                </span>
                <span className="block relative">
                  <span className="scramble-target text-white" data-text="DOMINATE">DOMINATE</span>
                  <span
                    className="absolute bottom-2 left-0 h-[28%] bg-[#B9FF66]/20"
                    style={{ width: "100%", zIndex: -1 }}
                  />
                </span>
              </h1>
            </div>

            {/* Sub */}
            <p className="hero-sub text-white/50 font-light leading-relaxed max-w-md" style={{ fontSize: "clamp(1rem, 1.4vw, 1.15rem)" }}>
              Premium digital subscriptions — streaming, AI, design tools, VPN, gaming &amp; more.{" "}
              <span className="text-white/80 font-medium">Instant delivery.</span> No gatekeeping.
            </p>

            {/* Category Tags */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="hero-cat-tag border border-white/10 text-white/60 text-xs font-mono px-3 py-1.5 rounded-full hover:border-[#B9FF66]/50 hover:text-[#B9FF66] transition-all duration-300 cursor-default"
                >
                  {cat}
                </span>
              ))}
            </div>

            {/* CTAs */}
            <div className="hero-cta-group flex items-center gap-4 pt-2">
              <Link
                href="/products"
                className="group relative overflow-hidden bg-[#B9FF66] text-black font-black uppercase tracking-widest text-sm px-8 py-4 rounded-full transition-all duration-300 hover:shadow-[0_0_40px_rgba(185,255,102,0.4)]"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Explore Drops
                  <Icon icon="solar:arrow-right-up-bold" className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
                <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 rounded-full" />
              </Link>

              <Link
                href="#how-it-works"
                className="group flex items-center gap-2 text-white/60 font-mono text-sm uppercase tracking-widest hover:text-white transition-colors duration-300"
              >
                <span className="w-8 h-8 border border-white/20 rounded-full flex items-center justify-center group-hover:border-white/50 transition-colors">
                  <Icon icon="solar:arrow-down-bold" className="text-xs" />
                </span>
                How It Works
              </Link>
            </div>

            {/* Stats */}
            <div className="hero-stats-row flex items-center gap-10 pt-4 border-t border-white/10 w-full">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <span className="text-white font-black text-2xl tracking-tighter">{s.value}</span>
                  <span className="text-white/40 text-xs font-mono uppercase tracking-widest">{s.label}</span>
                </div>
              ))}
              {/* Avatar row */}
              <div className="ml-auto flex -space-x-2" aria-label="Active members">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full border-2 border-[#080808] overflow-hidden ring-1 ring-white/10 hover:scale-110 hover:z-10 transition-transform"
                  >
                    <img src={`https://i.pravatar.cc/80?u=${i + 20}`} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ─── RIGHT: Card Stack ─── */}
          <div
            ref={cardStackRef}
            className="relative h-[580px] w-full flex items-center justify-center"
            style={{ transformStyle: "preserve-3d", perspective: "1200px", willChange: "transform" }}
            role="group"
            aria-label="Drag the product cards to explore"
          >
            {/* Corner decorations */}
            <div className="absolute top-4 right-4 flex items-center gap-1.5 z-50">
              <span className="w-2 h-2 rounded-full bg-red-400 opacity-60" />
              <span className="w-2 h-2 rounded-full bg-yellow-400 opacity-60" />
              <span className="w-2 h-2 rounded-full bg-[#B9FF66] opacity-80" />
            </div>
            <div className="absolute bottom-4 left-4 font-mono text-[10px] text-white/20 z-50 tracking-widest uppercase">
              Drag to explore ↗
            </div>

            {stackProducts.map((product, index) => {
              const cfg = cardLayerConfig[index] || cardLayerConfig[0];
              return (
                <div
                  key={product.id}
                  data-product-id={product.id}
                  className={`stack-layer ${cfg.classLabel} absolute w-[320px] md:w-[380px] cursor-grab active:cursor-grabbing`}
                  style={{
                    zIndex: cfg.zBase,
                    transform: `translate(${cfg.offset}px, ${-cfg.offset * 0.6}px) rotate(${cfg.rotation}deg)`,
                    transformStyle: "preserve-3d",
                    willChange: "transform",
                  }}
                  role="button"
                  aria-label={`${product.name} – $${product.price}`}
                  tabIndex={0}
                  onFocus={() => applyHoverEffect(product.id)}
                  onBlur={clearHoverEffect}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleAddToCart(product);
                    }
                  }}
                >
                  <div className="card-parallax-wrapper" style={{ willChange: "transform" }}>
                    <div className="card-inner relative rounded-[28px] overflow-hidden bg-[#111111] border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.8)] transition-shadow">
                      {/* Card Glow */}
                      <div
                        className="card-glow absolute inset-0 rounded-[28px] opacity-0 pointer-events-none z-20"
                        style={{ boxShadow: "inset 0 0 0 1.5px rgba(185,255,102,0.6), 0 0 60px rgba(185,255,102,0.12)" }}
                      />

                      {/* Thumbnail */}
                      <div className="relative aspect-[16/9] overflow-hidden">
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          draggable={false}
                          style={{ userSelect: "none" }}
                        />
                        {/* Gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#111111]" />
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#080808]/40 to-transparent" />

                        {/* Category badge */}
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="bg-[#B9FF66] text-black text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                            {product.category}
                          </span>
                          {product.featured && (
                            <span className="border border-white/30 text-white/70 text-[9px] font-mono uppercase tracking-widest px-2 py-1 rounded-full">
                              Featured
                            </span>
                          )}
                        </div>

                        {/* Price badge top right */}
                        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-full">
                          <span className="font-black text-white text-sm">${product.price}</span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-black text-white text-xl uppercase tracking-tighter leading-none truncate">
                              {product.name}
                            </h3>
                            <p className="text-white/30 text-[10px] font-mono uppercase tracking-wider mt-0.5">
                              #{product.id} / Subscription
                            </p>
                          </div>
                        </div>

                        {/* Add to Cart – revealed on hover */}
                        <div className="overflow-hidden opacity-0 max-h-0 card-btn-container">
                          <button
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={() => handleAddToCart(product)}
                            className={`card-btn-${product.id} mt-3 w-full bg-[#B9FF66] text-black py-3.5 rounded-2xl font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-white transition-colors`}
                            aria-label={`Add ${product.name} to cart`}
                            tabIndex={0}
                          >
                            <Icon icon="solar:cart-large-minimalistic-bold" className="text-base" />
                            Add to Stack
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Scroll indicator ── */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none z-20">
          <span className="font-mono text-[9px] text-white/20 tracking-[0.4em] uppercase">Scroll</span>
          <div className="w-px h-10 bg-gradient-to-b from-white/20 to-transparent animate-pulse" />
        </div>

        <style>{`
          .scramble-char {
            color: #B9FF66;
            opacity: 0.7;
          }
          @keyframes scroll-hint {
            0%, 100% { opacity: 0.3; transform: translateY(0); }
            50% { opacity: 1; transform: translateY(4px); }
          }
        `}</style>
      </section>
    </>
  );
}
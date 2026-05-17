"use client";

import { useEffect, useRef } from "react";

const PARTICLE_COUNT = 150; // Optimized density
const CONNECT_DIST = 110;
const CONNECT_DIST_SQ = CONNECT_DIST ** 2;
const MOUSE_RADIUS = 250;
const MOUSE_RADIUS_SQ = MOUSE_RADIUS ** 2;
const REPULSE_RADIUS = 60;
const REPULSE_RADIUS_SQ = REPULSE_RADIUS ** 2;
const DAMPING = 0.95;
const GRAVITY = 0.01;
const TRAIL_LEN = 35;
const TRAIL_LIFETIME = 500;
const ACCENT = [186, 255, 102] as const;
const WALL_MARGIN = 5;

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  mass: number;
}

export default function ShawlTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = window.innerWidth;
    let H = window.innerHeight;
    let particles: Particle[] = [];

    function spawnParticles() {
      particles = Array.from({ length: PARTICLE_COUNT }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        mass: 0.6 + Math.random() * 0.8,
      }));
    }

    function resize() {
      if (!canvas || !ctx) return;
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!particles.length) spawnParticles();
    }
    resize();

    const mouse = { x: -9999, y: -9999, active: false, vx: 0, vy: 0 };
    const trail: Array<{ x: number; y: number; t: number }> = [];
    let lastX = 0, lastY = 0;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    function onMove(e: MouseEvent) {
      mouse.vx = e.clientX - lastX;
      mouse.vy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (trail.length > TRAIL_LEN) trail.shift();
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { mouse.active = false; }, 2200);
    }

    function onLeave() {
      mouse.active = false;
      trail.length = 0;
    }

    function update() {
      const now = performance.now();
      while (trail.length && now - trail[0].t > TRAIL_LIFETIME) trail.shift();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dsq = dx * dx + dy * dy;
          if (dsq < MOUSE_RADIUS_SQ && dsq > 1) {
            const d = Math.sqrt(dsq);
            const strength = (1 - d / MOUSE_RADIUS) ** 1.8 * 0.085 / p.mass;
            p.vx += (dx / d) * strength;
            p.vy += (dy / d) * strength;
          }
        }

        p.vx += (Math.random() - 0.5) * 0.012;
        p.vy += (Math.random() - 0.5) * 0.012;
        p.vy += GRAVITY * p.mass * 0.2;
        p.vx *= DAMPING;
        p.vy *= DAMPING;
        p.x += p.vx;
        p.y += p.vy;

        const ws = 0.08;
        if (p.x < WALL_MARGIN) {
          p.vx += (WALL_MARGIN - p.x) * ws;
          if (p.x < 0) p.x = 0;
        } else if (p.x > W - WALL_MARGIN) {
          p.vx -= (p.x - (W - WALL_MARGIN)) * ws;
          if (p.x > W) p.x = W;
        }
        if (p.y < WALL_MARGIN) {
          p.vy += (WALL_MARGIN - p.y) * ws;
          if (p.y < 0) p.y = 0;
        } else if (p.y > H - WALL_MARGIN) {
          p.vy -= (p.y - (H - WALL_MARGIN)) * ws;
          if (p.y > H) p.y = H;
        }
      }

      // Spatial repulsion optimization: Reduced particle count makes O(n^2) acceptable
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dsq = dx * dx + dy * dy;
          if (dsq < REPULSE_RADIUS_SQ && dsq > 0.1) {
            const d = Math.sqrt(dsq);
            const f = (REPULSE_RADIUS - d) / REPULSE_RADIUS * 0.055;
            const nx = dx / d, ny = dy / d;
            a.vx += nx * f; a.vy += ny * f;
            b.vx -= nx * f; b.vy -= ny * f;
          }
        }
      }
    }

    function drawConnections() {
      if (!ctx) return;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${ACCENT[0]},${ACCENT[1]},${ACCENT[2]},0.12)`;
      ctx.lineWidth = 0.8;
      ctx.lineCap = "round";

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dsq = dx * dx + dy * dy;
          if (dsq < CONNECT_DIST_SQ) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.stroke();
    }

    function drawTrail() {
      if (!ctx || trail.length < 2) return;
      const now = performance.now();
      ctx.lineCap = "round";
      for (let i = 1; i < trail.length; i++) {
        const prev = trail[i - 1];
        const curr = trail[i];
        const age = now - curr.t;
        const life = Math.max(0, 1 - age / TRAIL_LIFETIME);
        if (life <= 0) continue;
        const prog = i / (trail.length - 1);
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = `rgba(${ACCENT[0]},${ACCENT[1]},${ACCENT[2]},${life * prog * 0.92})`;
        ctx.lineWidth = life * prog * 5 + 0.6;
        ctx.stroke();
      }
      
      if (mouse.active && trail.length) {
        const tip = trail[trail.length - 1];
        ctx.fillStyle = `rgba(${ACCENT[0]},${ACCENT[1]},${ACCENT[2]},0.15)`;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawParticles() {
      if (!ctx) return;
      const mVel = Math.sqrt(mouse.vx * mouse.vx + mouse.vy * mouse.vy);
      const velFactor = Math.min(1, mVel / 40);

      // Pre-calculate color strings to avoid garbage collection pressure
      const rC = Math.round(ACCENT[0] + (255 - ACCENT[0]) * velFactor);
      const gC = Math.round(ACCENT[1] + (255 - ACCENT[1]) * velFactor);
      const bC = Math.round(ACCENT[2] + (255 - ACCENT[2]) * velFactor);
      const dotColor = `rgba(${rC},${gC},${bC},`;

      for (const p of particles) {
        const dist = mouse.active ? Math.hypot(mouse.x - p.x, mouse.y - p.y) : 9999;
        const glow = Math.max(0, 1 - dist / 220);
        const r = (1.8 + glow * 2.8) * (1 + velFactor * 0.5);
        const alpha = 0.42 + glow * 0.48;

        // Simplified drawing: No per-particle gradients
        ctx.fillStyle = dotColor + (alpha * 0.2) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = dotColor + alpha + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      
      mouse.vx *= 0.9;
      mouse.vy *= 0.9;
    }

    let raf: number;
    function loop() {
      if (!ctx) return;
      update();
      ctx.clearRect(0, 0, W, H);
      drawConnections();
      drawTrail();
      drawParticles();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
      style={{ zIndex: 50 }}
    />
  );
}
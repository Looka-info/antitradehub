"use client";

import { useEffect, useRef } from "react";

const PARTICLE_COUNT = 80;
const TRAIL_LENGTH = 20;
const MOUSE_RADIUS = 140;
const MOUSE_RADIUS_SQ = MOUSE_RADIUS ** 2;
const SPRING_STIFFNESS = 0.02;
const DAMPING = 0.94;
const GRAVITY = 0.04;
const FRICTION = 0.985;
const CONNECT_DIST = 75;
const CONNECT_DIST_SQ = CONNECT_DIST ** 2;
const ACCENT = "185, 255, 102";

interface Particle {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  pinned: boolean;
  pinX: number;
  pinY: number;
}

export default function ShawlTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  const trailRef = useRef<{ x: number; y: number }[]>([]);
  const isIdleRef = useRef(true);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = window.innerWidth;
    let H = window.innerHeight;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particlesRef.current.length === 0) {
        particlesRef.current = Array.from({ length: PARTICLE_COUNT }, () => {
          const x = Math.random() * W;
          const y = Math.random() * H;
          return { x, y, oldX: x, oldY: y, pinned: false, pinX: x, pinY: y };
        });
      }
    };
    resize();

    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY, active: true };
      trailRef.current.push({ x: e.clientX, y: e.clientY });
      if (trailRef.current.length > TRAIL_LENGTH) trailRef.current.shift();
      isIdleRef.current = false;
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        isIdleRef.current = true;
      }, 2000);
    };
    const onLeave = () => {
      mouseRef.current = { x: -1000, y: -1000, active: false };
      trailRef.current = [];
      isIdleRef.current = true;
    };

    const updateParticles = () => {
      const ms = mouseRef.current;
      const pts = particlesRef.current;

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (p.pinned) {
          p.x += (p.pinX - p.x) * 0.3;
          p.y += (p.pinY - p.y) * 0.3;
          p.oldX = p.x;
          p.oldY = p.y;
          continue;
        }

        const vx = (p.x - p.oldX) * DAMPING;
        const vy = (p.y - p.oldY) * DAMPING;
        p.oldX = p.x;
        p.oldY = p.y;
        p.x += vx;
        p.y += vy;

        if (ms.active) {
          const dx = ms.x - p.x;
          const dy = ms.y - p.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < MOUSE_RADIUS_SQ && distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / MOUSE_RADIUS) ** 2 * 0.12;
            p.x += (dx / dist) * force;
            p.y += (dy / dist) * force;
          }
        }

        p.y += GRAVITY;
        p.x *= FRICTION;
        p.y *= FRICTION;

        if (p.x < -50) p.x = -50;
        if (p.x > W + 50) p.x = W + 50;
        if (p.y < -50) p.y = -50;
        if (p.y > H + 50) p.y = H + 50;
      }
    };

    const applySprings = () => {
      const pts = particlesRef.current;
      for (let i = 0; i < pts.length; i++) {
        if (pts[i].pinned) continue;
        let count = 0;
        for (let j = i + 1; j < pts.length && count < 3; j++) {
          if (pts[j].pinned) continue;
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const distSq = dx * dx + dy * dy;
          if (distSq < CONNECT_DIST_SQ && distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            const force = (dist - CONNECT_DIST * 0.7) * SPRING_STIFFNESS;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            pts[i].x -= fx;
            pts[i].y -= fy;
            pts[j].x += fx;
            pts[j].y += fy;
            count++;
          }
        }
      }
    };

    const pinToTrail = () => {
      const trail = trailRef.current;
      const pts = particlesRef.current;
      for (const p of pts) p.pinned = false;
      if (trail.length === 0) return;

      const newest = trail[trail.length - 1];
      let nearest = -1;
      let best = Infinity;
      for (let i = 0; i < pts.length; i++) {
        const d = (pts[i].x - newest.x) ** 2 + (pts[i].y - newest.y) ** 2;
        if (d < best) {
          best = d;
          nearest = i;
        }
      }
      if (nearest >= 0) {
        const p = pts[nearest];
        p.pinX = newest.x;
        p.pinY = newest.y;
        p.pinned = true;
      }

      if (trail.length > 4) {
        const mid = trail[Math.floor(trail.length / 2)];
        nearest = -1;
        best = Infinity;
        for (let i = 0; i < pts.length; i++) {
          if (pts[i].pinned) continue;
          const d = (pts[i].x - mid.x) ** 2 + (pts[i].y - mid.y) ** 2;
          if (d < best) {
            best = d;
            nearest = i;
          }
        }
        if (nearest >= 0) {
          const p = pts[nearest];
          p.pinX = mid.x;
          p.pinY = mid.y;
          p.pinned = true;
        }
      }
    };

    const drawTrail = () => {
      const trail = trailRef.current;
      if (trail.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      for (let i = 1; i < trail.length - 1; i++) {
        const xc = (trail[i].x + trail[i + 1].x) / 2;
        const yc = (trail[i].y + trail[i + 1].y) / 2;
        ctx.quadraticCurveTo(trail[i].x, trail[i].y, xc, yc);
      }
      ctx.lineTo(trail[trail.length - 1].x, trail[trail.length - 1].y);
      ctx.strokeStyle = `rgba(${ACCENT}, 0.35)`;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.stroke();
    };

    const drawConnections = () => {
      const pts = particlesRef.current;
      ctx.lineWidth = 0.6;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const distSq = dx * dx + dy * dy;
          const maxSq = CONNECT_DIST_SQ * 1.69;
          if (distSq < maxSq && distSq > 0.1) {
            const alpha = (1 - Math.sqrt(distSq) / (CONNECT_DIST * 1.3)) * 0.18;
            ctx.strokeStyle = `rgba(${ACCENT}, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const drawParticles = () => {
      const pts = particlesRef.current;
      const ms = mouseRef.current;

      for (const p of pts) {
        const distToMouse = ms.active
          ? Math.hypot(p.x - ms.x, p.y - ms.y)
          : 1000;
        const glow = Math.max(0, 1 - distToMouse / 250);
        const alpha = 0.35 + glow * 0.5;
        const r = 1.5 + glow * 1.5;

        // Fake glow: cheap large faint circle (no shadowBlur)
        ctx.globalAlpha = alpha * 0.2;
        ctx.fillStyle = `rgb(${ACCENT})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      pinToTrail();
      applySprings();
      updateParticles();

      ctx.clearRect(0, 0, W, H);
      drawConnections();
      drawTrail();
      drawParticles();

      rafRef.current = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
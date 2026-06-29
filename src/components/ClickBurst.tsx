"use client";

import { useCallback, useEffect, useRef } from "react";

export default function ClickBurst() {
  const containerRef = useRef<HTMLDivElement>(null);

  const createBurst = useCallback((x: number, y: number, isLove: boolean) => {
    if (!containerRef.current) return;

    const emojis = isLove 
      ? ["❤️", "💚", "💛", "💖", "💕"] 
      : ["✨", "💥", "🎉", "⭐", "⚡"];

    const numEmojis = Math.floor(Math.random() * 4) + 5; // 5-8
    const numLines = Math.floor(Math.random() * 3) + 3; // 3-5

    const burstContainer = document.createElement("div");
    burstContainer.style.position = "absolute";
    burstContainer.style.left = `${x}px`;
    burstContainer.style.top = `${y}px`;
    burstContainer.style.pointerEvents = "none";
    
    // Create emojis
    for (let i = 0; i < numEmojis; i++) {
      const emoji = document.createElement("span");
      emoji.innerText = emojis[Math.floor(Math.random() * emojis.length)];
      emoji.style.position = "absolute";
      emoji.style.fontSize = "20px";
      emoji.style.left = "-10px";
      emoji.style.top = "-10px";
      emoji.style.userSelect = "none";
      
      // Random direction
      const angle = Math.random() * Math.PI * 2;
      const distance = 40 + Math.random() * 60; // 40-100px
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      
      const duration = 0.8 + Math.random() * 0.4;
      
      emoji.style.transition = `transform ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity ${duration}s ease-out`;
      emoji.style.transform = `translate(0px, 0px) scale(0)`;
      emoji.style.opacity = "1";
      
      burstContainer.appendChild(emoji);
      
      // Animate next frame
      requestAnimationFrame(() => {
        // Double rAF ensures the browser registers the initial state before animating
        requestAnimationFrame(() => {
          emoji.style.transform = `translate(${tx}px, ${ty}px) scale(1)`;
          emoji.style.opacity = "0";
        });
      });
    }

    // Create lines
    for (let i = 0; i < numLines; i++) {
      const line = document.createElement("div");
      line.style.position = "absolute";
      line.style.width = "2px";
      line.style.height = `${10 + Math.random() * 20}px`;
      
      if (isLove) {
        line.style.background = Math.random() > 0.5 ? "#FF66B2" : "#B9FF66";
      } else {
        line.style.background = "#B9FF66";
      }
      
      line.style.boxShadow = `0 0 8px ${line.style.background}`;
      line.style.left = "-1px";
      line.style.top = "-10px";
      
      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 60;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      const rotation = angle * (180 / Math.PI) + 90; // Point outwards
      
      const duration = 0.6 + Math.random() * 0.3;
      
      line.style.transition = `transform ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity ${duration}s ease-out`;
      line.style.transform = `translate(0px, 0px) rotate(${rotation}deg) scaleY(0.1)`;
      line.style.opacity = "1";
      line.style.transformOrigin = "bottom center";
      
      burstContainer.appendChild(line);
      
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          line.style.transform = `translate(${tx}px, ${ty}px) rotate(${rotation}deg) scaleY(1.5)`;
          line.style.opacity = "0";
        });
      });
    }

    containerRef.current.appendChild(burstContainer);

    // Cleanup
    setTimeout(() => {
      if (containerRef.current && burstContainer.parentNode === containerRef.current) {
        containerRef.current.removeChild(burstContainer);
      }
    }, 1200);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleClick = (e: MouseEvent) => {
      // Check if target or parent has data-burst="love"
      let isLove = false;
      let target = e.target as HTMLElement | null;
      while (target) {
        if (target.getAttribute && target.getAttribute("data-burst") === "love") {
          isLove = true;
          break;
        }
        target = target.parentElement;
      }

      createBurst(e.clientX, e.clientY, isLove);
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [createBurst]);

  return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-[9999]" />;
}

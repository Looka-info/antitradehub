"use client";

import { Icon } from "@iconify/react";

const marqueeItems = [
  "No Gatekeeping",
  "Instant Download",
  "Lifetime Access",
  "Free Updates",
  "UI Kits",
  "Code Plugins",
  "3D Assets",
  "Audio Samples",
  "No Shipping Fees",
  "Creator Friendly",
];

export default function Marquee() {
  return (
    <div className="w-full overflow-hidden bg-[#BAFF66] border-y-2 border-black py-5 relative z-20 group">
      <div className="flex whitespace-nowrap w-[200%]">
        {[0, 1].map((_, idx) => (
          <div
            key={idx}
            className="animate-marquee group-hover:[animation-play-state:paused] flex gap-10 text-xl md:text-2xl font-black tracking-tighter uppercase items-center text-white w-1/2 justify-around"
          >
            {marqueeItems.map((item, i) => (
              <div key={i} className="flex items-center gap-8">
                <span className="hover:underline underline-offset-4 transition-all cursor-default decoration-black">{item}</span>
                <Icon icon="solar:star-bold" className="text-base text-[#0a0a0a]/60" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";

const categories = [
  { id: "streaming", name: "Streaming", icon: "solar:video-library-bold-duotone", color: "bg-blue-500/20 text-blue-500 border-blue-500/30" },
  { id: "ai-tools", name: "AI Tools", icon: "solar:magic-stick-3-bold-duotone", color: "bg-[#BAFF66]/20 text-[#BAFF66] border-[#BAFF66]/30" },
  { id: "design", name: "Design", icon: "solar:palette-bold-duotone", color: "bg-pink-500/20 text-pink-500 border-pink-500/30" },
  { id: "vpn", name: "VPN", icon: "solar:shield-keyhole-bold-duotone", color: "bg-indigo-500/20 text-indigo-500 border-indigo-500/30" },
  { id: "gaming", name: "Gaming", icon: "solar:gamepad-bold-duotone", color: "bg-orange-500/20 text-orange-500 border-orange-500/30" },
  { id: "discord", name: "Discord", icon: "solar:dialog-bold-duotone", color: "bg-[#5865F2]/20 text-[#5865F2] border-[#5865F2]/30" },
  { id: "writing", name: "Writing", icon: "solar:pen-new-square-bold-duotone", color: "bg-emerald-500/20 text-emerald-500 border-emerald-500/30" },
];

export default function BrowseCategories() {
  return (
    <section className="py-24 max-w-7xl mx-auto px-6 relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 premium-glass text-[#BAFF66] px-4 py-2 rounded-full font-black text-xs uppercase mb-6 neon-glow border border-[#BAFF66]/30">
            <Icon icon="solar:star-bold" /> Curated Collections
          </div>
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-none text-white">
            Browse <br/> <span className="text-gradient-accent">Categories</span>
          </h2>
        </div>
        <Link href="/products" className="group flex items-center gap-3 premium-glass bg-[#0a0a0a]/5 border border-white/10 px-10 py-5 rounded-2xl font-black uppercase text-sm text-white hover:bg-[#0a0a0a] hover:text-white transition-all">
          View All Drops <Icon icon="solar:arrow-right-bold" className="text-xl group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 relative z-10">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.id}`}
            className="group flex flex-col items-center gap-4 premium-glass bg-[#0a0a0a]/5 border border-white/10 p-8 rounded-[30px] transition-all duration-500 hover:border-[#BAFF66]/30 hover:bg-[#0a0a0a]/10"
          >
            <div className={`w-16 h-16 ${cat.color} border rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 neon-glow`}>
              <Icon icon={cat.icon} className="text-3xl" />
            </div>
            <span className="font-black uppercase text-[10px] tracking-widest text-center text-zinc-500 group-hover:text-white transition-colors">{cat.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";

const categories = [
  { id: "streaming", name: "Streaming", icon: "solar:video-library-bold-duotone", color: "bg-blue-500" },
  { id: "ai-tools", name: "AI Tools", icon: "solar:magic-stick-3-bold-duotone", color: "bg-[#B9FF66]" },
  { id: "design", name: "Design", icon: "solar:palette-bold-duotone", color: "bg-pink-500" },
  { id: "vpn", name: "VPN", icon: "solar:shield-keyhole-bold-duotone", color: "bg-indigo-500" },
  { id: "gaming", name: "Gaming", icon: "solar:gamepad-bold-duotone", color: "bg-orange-500" },
  { id: "discord", name: "Discord", icon: "solar:dialog-bold-duotone", color: "bg-[#5865F2]" },
  { id: "writing", name: "Writing", icon: "solar:pen-new-square-bold-duotone", color: "bg-emerald-500" },
];

export default function BrowseCategories() {
  return (
    <section className="py-24 max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div>
          <div className="inline-block bg-black text-[#B9FF66] px-4 py-1 rounded-full font-black text-xs uppercase tracking-widest border-2 border-black mb-4">
            Curated Collections
          </div>
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-none">
            Browse <br/> <span className="text-[#B9FF66]" style={{ WebkitTextStroke: "2px black" }}>Categories</span>
          </h2>
        </div>
        <Link href="/products" className="group flex items-center gap-3 bg-white border-4 border-black px-8 py-4 rounded-2xl font-black uppercase text-sm brutalist-shadow transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none">
          View All Drops <Icon icon="solar:arrow-right-bold" className="text-xl group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.id}`}
            className="group flex flex-col items-center gap-4 bg-white border-4 border-black p-6 rounded-[30px] brutalist-shadow transition-all hover:-translate-y-2 hover:bg-[#B9FF66]"
          >
            <div className={`w-16 h-16 ${cat.color} border-4 border-black rounded-2xl flex items-center justify-center text-black transition-transform group-hover:rotate-12`}>
              <Icon icon={cat.icon} className="text-3xl" />
            </div>
            <span className="font-black uppercase text-xs tracking-tighter text-center">{cat.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { Icon } from "@iconify/react";
import { Category } from "@/types";
import { useState, useEffect } from "react";

interface FooterProps {
  initialCategories: Category[];
}

export default function Footer({ initialCategories }: FooterProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="bg-[#050505] text-white pt-20 pb-10 mt-0 relative border-t border-white/10">
      {/* Back to Top with Orbiting Ring */}
      <button
        onClick={scrollToTop}
        className={`absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-[#BAFF66] text-black rounded-full flex items-center justify-center transition-all duration-500 shadow-[0_0_20px_rgba(186,255,102,0.4)] group ${
          showBackToTop ? "scale-100 opacity-100 translate-y-0" : "scale-50 opacity-0 translate-y-6 pointer-events-none"
        }`}
        aria-label="Back to top"
      >
        <div className="absolute inset-0 rounded-full border-2 border-[#BAFF66] scale-100 group-hover:scale-125 group-hover:rotate-180 transition-all duration-700 pointer-events-none opacity-0 group-hover:opacity-100" />
        <Icon icon="solar:alt-arrow-up-bold" className="text-xl group-hover:-translate-y-0.5 transition-transform" />
      </button>


      <div className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-12 gap-x-8 mb-16">
          {/* Brand */}
          <div className="col-span-1 md:col-span-12 lg:col-span-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 bg-[#BAFF66] rounded-2xl flex items-center justify-center overflow-hidden">
                <img src="/logo.png" alt="Anti Tradehub Logo" className="w-full h-full object-cover" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none text-white">
                Anti Tradehub
              </h2>
            </div>
            <p className="text-base font-medium text-zinc-400 max-w-md leading-relaxed mb-7">
              Digital goods for chaotic creators. No gatekeeping. Just the assets you need to build your next digital empire.
            </p>
            <div className="flex gap-2">
              {[
                { icon: "mdi:instagram", href: "#", label: "Instagram", color: "hover:text-pink-400" },
                { icon: "ic:baseline-discord", href: "#", label: "Discord", color: "hover:text-indigo-400" },
                { icon: "ri:twitter-x-fill", href: "#", label: "Twitter/X", color: "hover:text-white" },
                { icon: "solar:letter-bold", href: "#", label: "Email", color: "hover:text-[#BAFF66]" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className={`w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-zinc-500 ${s.color} hover:border-white/15 hover:bg-white/5 transition-all`}
                  aria-label={s.label}
                >
                  <Icon icon={s.icon} className="text-xl" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="col-span-1 md:col-span-12 lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-10">
            <div className="flex flex-col gap-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#BAFF66] font-black">Catalog</span>
              <ul className="flex flex-col gap-2.5 font-medium text-sm">
                {initialCategories?.slice(0, 5).map((cat) => (
                  <li key={cat.id}>
                    <Link href={`/products?category=${cat.slug}`} className="text-zinc-500 hover:text-white transition-colors flex items-center gap-2">
                      <Icon icon="solar:alt-arrow-right-linear" className="text-xs text-zinc-300" />
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#BAFF66] font-black">Account</span>
              <ul className="flex flex-col gap-2.5 font-medium text-sm">
                {[
                  { label: "My Library", href: "/downloads" },
                  { label: "Hosting", href: "/hosting" },
                  { label: "Cart", href: "/cart" },
                  { label: "Wishlist", href: "/wishlist" },
                  { label: "Support", href: "/support" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-zinc-500 hover:text-white transition-colors flex items-center gap-2">
                      <Icon icon="solar:alt-arrow-right-linear" className="text-xs text-zinc-300" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#BAFF66] font-black">Legal</span>
              <ul className="flex flex-col gap-2.5 font-medium text-sm">
                {[
                  { label: "Privacy Policy", href: "/privacy" },
                  { label: "Terms & Conditions", href: "/terms" },
                  { label: "Cancellation & Refunds", href: "/refunds" },
                  { label: "Ownership Statement", href: "/ownership" }
                ].map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-zinc-500 hover:text-white transition-colors flex items-center gap-2">
                      <Icon icon="solar:alt-arrow-right-linear" className="text-xs text-zinc-300" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/8 pt-7 flex flex-col md:flex-row justify-between items-center gap-5">
          <p className="text-sm font-medium text-zinc-400">
            © {new Date().getFullYear()} Anti Tradehub. Built with chaos.
          </p>
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.15em] text-zinc-300">
            <span className="flex items-center gap-1.5">
              <Icon icon="solar:close-circle-bold" className="text-red-400/80" /> No NFTs
            </span>
            <div className="w-1 h-1 bg-white/20 rounded-full" />
            <span className="flex items-center gap-1.5">
              <Icon icon="solar:lock-unlocked-bold" className="text-[#BAFF66]/80" /> No Gatekeeping
            </span>
            <div className="w-1 h-1 bg-white/20 rounded-full" />
            <span className="flex items-center gap-1.5">
              <Icon icon="solar:file-bold" className="text-blue-400/80" /> Just Files
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

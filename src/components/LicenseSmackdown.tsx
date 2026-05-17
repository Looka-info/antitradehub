"use client";

import { Icon } from "@iconify/react";
import gsap from "gsap";

const tiers = [
    {
        name: "Personal",
        price: "1x",
        icon: "solar:user-bold",
        features: ["Single user", "Non‑commercial", "Basic support", "Lifetime access"],
        color: "premium-glass bg-[#0a0a0a]/5 border-white/10",
        buttonColor: "premium-glass bg-[#0a0a0a]/10 text-white border-white/20 hover:bg-[#0a0a0a] hover:text-white",
    },
    {
        name: "Commercial",
        price: "2x",
        icon: "solar:briefcase-bold",
        features: ["Up to 10 users", "Client projects", "Priority support", "Commercial use"],
        color: "premium-glass bg-[#BAFF66]/10 border-[#BAFF66]/50",
        buttonColor: "premium-glass bg-[#BAFF66]/10 text-[#BAFF66] border-[#BAFF66]/50 hover:bg-[#BAFF66] hover:text-white neon-glow",
        popular: true,
    },
    {
        name: "Extended",
        price: "5x",
        icon: "solar:crown-bold",
        features: ["Unlimited users", "Unlimited projects", "Resell rights", "24/7 support"],
        color: "premium-glass bg-zinc-900/40 border-white/10",
        buttonColor: "premium-glass bg-[#0a0a0a]/10 text-white border-white/20 hover:bg-[#0a0a0a] hover:text-white",
    },
];

export default function LicenseSmackdown() {
    return (
        <section className="py-24 bg-transparent relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16 relative z-10">
                    <div className="inline-flex items-center gap-2 premium-glass text-[#BAFF66] px-4 py-2 rounded-full font-black text-xs uppercase mb-6 neon-glow border border-[#BAFF66]/30">
                        <Icon icon="solar:tag-price-bold" /> CHOOSE YOUR POWER
                    </div>
                    <h2 className="text-5xl md:text-6xl font-black tracking-tighter uppercase text-white">
                        License <span className="text-gradient-accent">Smackdown</span>
                    </h2>
                    <p className="text-xl font-bold text-zinc-300 max-w-2xl mx-auto mt-4 leading-tight">
                        Pay once, own forever. Pick the tier that fits your chaos level.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {tiers.map((tier) => (
                        <div
                            key={tier.name}
                            className={`${tier.color} rounded-[40px] p-8 border transition-all duration-300 relative group outline-none focus-visible:ring-4 focus-visible:ring-[#BAFF66]`}
                            tabIndex={0}
                            onMouseEnter={(e) => {
                                gsap.to(e.currentTarget, {
                                    scale: 1.03, y: -8,
                                    duration: 0.5, ease: "elastic.out(1, 0.4)", overwrite: "auto"
                                });
                                const icon = e.currentTarget.querySelector('.tier-icon');
                                if (icon) gsap.to(icon, { rotate: 10, scale: 1.15, duration: 0.4, ease: "back.out(2)" });
                            }}
                            onMouseLeave={(e) => {
                                gsap.to(e.currentTarget, {
                                    scale: 1, y: 0,
                                    duration: 0.3, ease: "power2.out", overwrite: "auto"
                                });
                                const icon = e.currentTarget.querySelector('.tier-icon');
                                if (icon) gsap.to(icon, { rotate: 0, scale: 1, duration: 0.3, ease: "power2.out" });
                            }}
                            onFocus={(e) => {
                                gsap.to(e.currentTarget, { scale: 1.03, y: -8, duration: 0.3 });
                            }}
                            onBlur={(e) => {
                                gsap.to(e.currentTarget, { scale: 1, y: 0, duration: 0.3 });
                            }}
                        >
                            {tier.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#BAFF66] text-black px-4 py-1.5 rounded-full text-[10px] font-black uppercase z-10 neon-glow">
                                    🔥 MOST POPULAR
                                </div>
                            )}
                            <div className="flex flex-col items-center text-center gap-4 relative z-10">
                                <div className="tier-icon w-20 h-20 premium-glass rounded-2xl flex items-center justify-center mb-2 text-[#BAFF66] neon-glow">
                                    <Icon icon={tier.icon} className="text-4xl" />
                                </div>
                                <h3 className="text-3xl font-black uppercase text-white">{tier.name}</h3>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-black text-white">{tier.price}</span>
                                </div>
                                <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest text-[10px]">multiplier on base price</p>
                                <div className="w-full h-px bg-[#0a0a0a]/10 my-4" />
                                <ul className="w-full space-y-3 text-left">
                                    {tier.features.map((feat, i) => (
                                        <li key={i} className="flex items-center gap-2 text-sm font-bold text-zinc-300">
                                            <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] text-lg neon-glow" />
                                            {feat}
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    className={`w-full mt-6 py-5 rounded-2xl font-black uppercase text-sm transition-all ${tier.buttonColor}`}
                                >
                                    Select {tier.name}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

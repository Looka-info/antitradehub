"use client";

import { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";

/* ── Types ── */
type BillingPeriod = "monthly" | "quarterly" | "yearly";

interface Plan {
  id: string;
  name: string;
  badge?: string;
  badgeColor?: string;
  description: string;
  price: Record<BillingPeriod, number>;
  icon: string;
  color: string;
  specs: { icon: string; label: string; value: string }[];
  features: string[];
  cta: string;
  popular?: boolean;
}

/* ── Bot Hosting Plans ── */
const botPlans: Plan[] = [
  {
    id: "bot-starter",
    name: "Starter Bot",
    description: "Perfect for hobby bots with light traffic.",
    price: { monthly: 1.49, quarterly: 1.19, yearly: 0.99 },
    icon: "solar:cpu-bold-duotone",
    color: "#6366f1",
    specs: [
      { icon: "solar:cpu-bold-duotone", label: "CPU", value: "0.5 vCPU" },
      { icon: "solar:server-bold-duotone", label: "RAM", value: "256 MB" },
      { icon: "solar:database-bold-duotone", label: "Storage", value: "1 GB SSD" },
      { icon: "solar:transfer-horizontal-bold-duotone", label: "Bandwidth", value: "10 GB" },
    ],
    features: [
      "Discord / Telegram bot support",
      "Auto-restart on crash",
      "24/7 uptime monitoring",
      "Basic DDoS protection",
      "1-click deploy via dashboard",
    ],
    cta: "Deploy Bot",
  },
  {
    id: "bot-pro",
    name: "Pro Bot",
    badge: "MOST POPULAR",
    badgeColor: "#BAFF66",
    description: "For production bots running in large servers.",
    price: { monthly: 3.99, quarterly: 3.29, yearly: 2.79 },
    icon: "solar:bolt-bold-duotone",
    color: "#BAFF66",
    popular: true,
    specs: [
      { icon: "solar:cpu-bold-duotone", label: "CPU", value: "1 vCPU" },
      { icon: "solar:server-bold-duotone", label: "RAM", value: "512 MB" },
      { icon: "solar:database-bold-duotone", label: "Storage", value: "5 GB SSD" },
      { icon: "solar:transfer-horizontal-bold-duotone", label: "Bandwidth", value: "50 GB" },
    ],
    features: [
      "Everything in Starter",
      "Custom domain / webhook URL",
      "Priority DDoS protection",
      "Automatic daily backups",
      "Real-time resource monitor",
      "Instant scale-up option",
    ],
    cta: "Deploy Bot",
  },
  {
    id: "bot-elite",
    name: "Elite Bot",
    badge: "POWER",
    badgeColor: "#f59e0b",
    description: "Multi-bot setups & high-frequency commands.",
    price: { monthly: 7.99, quarterly: 6.49, yearly: 5.49 },
    icon: "solar:crown-minimalistic-bold-duotone",
    color: "#f59e0b",
    specs: [
      { icon: "solar:cpu-bold-duotone", label: "CPU", value: "2 vCPU" },
      { icon: "solar:server-bold-duotone", label: "RAM", value: "1 GB" },
      { icon: "solar:database-bold-duotone", label: "Storage", value: "20 GB SSD" },
      { icon: "solar:transfer-horizontal-bold-duotone", label: "Bandwidth", value: "Unlimited" },
    ],
    features: [
      "Everything in Pro",
      "Up to 3 bots on one plan",
      "Premium DDoS mitigation",
      "Advanced analytics panel",
      "Dedicated IPv4 address",
      "Priority support (24h SLA)",
    ],
    cta: "Deploy Bot",
  },
];

/* ── VPS Plans ── */
const vpsPlans: Plan[] = [
  {
    id: "vps-nano",
    name: "Nano VPS",
    description: "Lightweight tasks: proxies, scrapers, small APIs.",
    price: { monthly: 2.99, quarterly: 2.49, yearly: 1.99 },
    icon: "solar:server-minimalistic-bold-duotone",
    color: "#22d3ee",
    specs: [
      { icon: "solar:cpu-bold-duotone", label: "CPU", value: "1 vCPU" },
      { icon: "solar:server-bold-duotone", label: "RAM", value: "512 MB" },
      { icon: "solar:database-bold-duotone", label: "Storage", value: "10 GB NVMe" },
      { icon: "solar:transfer-horizontal-bold-duotone", label: "Bandwidth", value: "500 GB" },
    ],
    features: [
      "Full root access",
      "Ubuntu / Debian / CentOS",
      "KVM virtualization",
      "IPv4 + IPv6 included",
      "Basic DDoS protection",
    ],
    cta: "Launch VPS",
  },
  {
    id: "vps-standard",
    name: "Standard VPS",
    badge: "BEST VALUE",
    badgeColor: "#BAFF66",
    description: "Self-hosted apps, game servers, automation stacks.",
    price: { monthly: 5.99, quarterly: 4.99, yearly: 3.99 },
    icon: "solar:server-bold-duotone",
    color: "#BAFF66",
    popular: true,
    specs: [
      { icon: "solar:cpu-bold-duotone", label: "CPU", value: "2 vCPU" },
      { icon: "solar:server-bold-duotone", label: "RAM", value: "2 GB" },
      { icon: "solar:database-bold-duotone", label: "Storage", value: "40 GB NVMe" },
      { icon: "solar:transfer-horizontal-bold-duotone", label: "Bandwidth", value: "2 TB" },
    ],
    features: [
      "Everything in Nano",
      "Weekly automated backups",
      "1-click OS reinstall",
      "SSH key management",
      "Advanced DDoS protection",
      "99.9% uptime SLA",
    ],
    cta: "Launch VPS",
  },
  {
    id: "vps-pro",
    name: "Pro VPS",
    badge: "HIGH PERF",
    badgeColor: "#a855f7",
    description: "High-traffic apps, trading bots, heavy workloads.",
    price: { monthly: 11.99, quarterly: 9.99, yearly: 7.99 },
    icon: "solar:server-path-bold-duotone",
    color: "#a855f7",
    specs: [
      { icon: "solar:cpu-bold-duotone", label: "CPU", value: "4 vCPU" },
      { icon: "solar:server-bold-duotone", label: "RAM", value: "4 GB" },
      { icon: "solar:database-bold-duotone", label: "Storage", value: "80 GB NVMe" },
      { icon: "solar:transfer-horizontal-bold-duotone", label: "Bandwidth", value: "Unlimited" },
    ],
    features: [
      "Everything in Standard",
      "Daily automated backups",
      "Dedicated IPv4 & IPv6",
      "Private network support",
      "Premium DDoS mitigation",
      "Priority 12h support SLA",
    ],
    cta: "Launch VPS",
  },
  {
    id: "vps-beast",
    name: "Beast VPS",
    badge: "ENTERPRISE",
    badgeColor: "#f97316",
    description: "Maximum power for demanding enterprise workloads.",
    price: { monthly: 22.99, quarterly: 19.99, yearly: 15.99 },
    icon: "solar:star-bold-duotone",
    color: "#f97316",
    specs: [
      { icon: "solar:cpu-bold-duotone", label: "CPU", value: "8 vCPU" },
      { icon: "solar:server-bold-duotone", label: "RAM", value: "16 GB" },
      { icon: "solar:database-bold-duotone", label: "Storage", value: "200 GB NVMe" },
      { icon: "solar:transfer-horizontal-bold-duotone", label: "Bandwidth", value: "Unlimited" },
    ],
    features: [
      "Everything in Pro",
      "Hourly backup snapshots",
      "Load balancer ready",
      "Firewall management UI",
      "Dedicated account manager",
      "Priority 4h support SLA",
    ],
    cta: "Launch VPS",
  },
];

const BILLING_DISCOUNT: Record<BillingPeriod, number> = {
  monthly: 0,
  quarterly: 20,
  yearly: 33,
};

/* ── Custom Slider Config Configurator ── */
const SLIDER_COEFFS = {
  cpu: { min: 1, max: 16, step: 1, basePrice: 1.5 },
  ram: { min: 1, max: 64, step: 1, basePrice: 2.0 },
  storage: { min: 10, max: 1000, step: 10, basePrice: 0.05 },
  bandwidth: { min: 100, max: 10000, step: 100, basePrice: 0.002 },
};

/* ── FAQ ── */
const faqs = [
  {
    q: "Can I run multiple bots on one plan?",
    a: "The Elite Bot plan supports up to 3 bots. All other plans are single-bot. You can always upgrade or add more plans.",
  },
  {
    q: "What operating systems are available for VPS?",
    a: "We support Ubuntu 20.04/22.04, Debian 11/12, CentOS 7/8, and AlmaLinux 8/9. Custom ISOs are available on Pro and Beast plans.",
  },
  {
    q: "How is billing handled?",
    a: "We accept crypto (BTC, ETH, USDT) and card. Quarterly and yearly billing gives you a discount. No hidden fees.",
  },
  {
    q: "Can I upgrade or downgrade my plan?",
    a: "Yes! Upgrades take effect immediately. Downgrades apply at the next billing cycle.",
  },
  {
    q: "Do you offer refunds?",
    a: "We offer a 24-hour refund window for new orders if you experience a critical issue on our end. Contact support.",
  },
  {
    q: "What's the difference between Bot Hosting and VPS?",
    a: "Bot Hosting is a managed, simplified environment — just paste your bot token and go. VPS gives you full root access and control for any software you want to run.",
  },
];

/* ── Feature highlight row ── */
const highlights = [
  { icon: "solar:shield-bold-duotone", color: "#BAFF66", title: "DDoS Protected", desc: "Layer 4 & 7 mitigation automatically." },
  { icon: "solar:clock-circle-bold-duotone", color: "#22d3ee", title: "99.9% Uptime SLA", desc: "Redundant high-speed architecture." },
  { icon: "solar:rocket-bold-duotone", color: "#a855f7", title: "Instant Deploy", desc: "Up and running in under 60 seconds." },
  { icon: "solar:headphones-round-bold-duotone", color: "#f59e0b", title: "Human Support", desc: "No bot responders. Expert engineers." },
  { icon: "solar:global-bold-duotone", color: "#f97316", title: "Global Locations", desc: "NA, EU, and Asia low latency nodes." },
  { icon: "solar:lock-keyhole-bold-duotone", color: "#ec4899", title: "Full Root Access", desc: "Complete control and VPS customization." },
];

export default function HostingPage() {
  const [activeTab, setActiveTab] = useState<"bots" | "vps">("bots");
  const [billing, setBilling] = useState<BillingPeriod>("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  /* Configurator States */
  const [cpu, setCpu] = useState(2);
  const [ram, setRam] = useState(4);
  const [storage, setStorage] = useState(80);
  const [bandwidth, setBandwidth] = useState(2000);

  /* Calculated custom price */
  const customPrice = useMemo(() => {
    const rawPrice =
      cpu * SLIDER_COEFFS.cpu.basePrice +
      ram * SLIDER_COEFFS.ram.basePrice +
      storage * SLIDER_COEFFS.storage.basePrice +
      (bandwidth / 100) * (SLIDER_COEFFS.bandwidth.basePrice * 100);

    const discountMultiplier = 1 - BILLING_DISCOUNT[billing] / 100;
    return Math.max(rawPrice * discountMultiplier, 2.99);
  }, [cpu, ram, storage, bandwidth, billing]);

  /* Find closest plan name */
  const matchingPlanText = useMemo(() => {
    if (cpu <= 1 && ram <= 0.5) return "Nano VPS";
    if (cpu <= 2 && ram <= 2) return "Standard VPS";
    if (cpu <= 4 && ram <= 4) return "Pro VPS";
    if (cpu <= 8 && ram <= 16) return "Beast VPS";
    return "Enterprise Custom Plan";
  }, [cpu, ram]);

  return (
    <div className="min-h-screen bg-transparent text-white relative bg-grid-pattern pt-20">
      {/* Dynamic ambient backdrop glows */}
      <div className="absolute top-[5%] left-[5%] w-[45vw] h-[45vw] bg-[#BAFF66]/10 blur-[130px] rounded-full pointer-events-none -z-10 animate-pulse-glow" style={{ animationDuration: '10s' }} />
      <div className="absolute top-[40%] right-[-5%] w-[50vw] h-[50vw] bg-purple-500/8 blur-[150px] rounded-full pointer-events-none -z-10 animate-pulse-glow" style={{ animationDuration: '15s' }} />
      <div className="absolute bottom-[10%] left-[10%] w-[40vw] h-[40vw] bg-cyan-500/8 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse-glow" style={{ animationDuration: '12s' }} />

      {/* ── HERO SECTION ── */}
      <section className="relative pt-6 pb-12 overflow-hidden text-center max-w-[95%] xl:max-w-[1536px] mx-auto px-6">
        <div className="section-badge mb-6 hover-glitch cursor-pointer">
          <Icon icon="solar:server-2-bold-duotone" /> Cloud Infrastructure
        </div>

        <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tighter leading-none mb-6 text-gradient-primary uppercase">
          Elite hosting for <span className="text-gradient-accent">devs & bots</span>
        </h1>

        <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-10">
          Supercharged virtual private servers and low-latency bot hosting. Zero bloat, no artificial limits, instant deployment.
        </p>

        {/* Tab switcher */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-12">
          <div className="relative flex bg-[#0e0e0e]/80 border border-white/10 rounded-2xl p-1.5 w-full max-w-sm">
            <button
              onClick={() => setActiveTab("bots")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-xs uppercase tracking-wider z-10 transition-all ${
                activeTab === "bots" ? "text-black bg-[#BAFF66] shadow-lg" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon icon="solar:cpu-bold-duotone" className="text-lg" />
              Bot Hosting
            </button>
            <button
              onClick={() => setActiveTab("vps")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-xs uppercase tracking-wider z-10 transition-all ${
                activeTab === "vps" ? "text-black bg-[#BAFF66] shadow-lg" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon icon="solar:server-bold-duotone" className="text-lg" />
              VPS Servers
            </button>
          </div>

          {/* Billing selector with pill style */}
          <div className="flex bg-[#0e0e0e]/80 border border-white/10 rounded-2xl p-1.5 gap-1">
            {(["monthly", "quarterly", "yearly"] as BillingPeriod[]).map((period) => (
              <button
                key={period}
                onClick={() => setBilling(period)}
                className={`relative px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all ${
                  billing === period ? "bg-white/10 text-[#BAFF66] border border-white/10" : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {period}
                {BILLING_DISCOUNT[period] > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase">
                    -{BILLING_DISCOUNT[period]}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── CARDS SECTION (UNDER BLURRED WRAPPER) ── */}
      <div className="relative">
        <div className="filter blur-[6px] select-none pointer-events-none opacity-25">
          <section className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6 pb-20 relative">
        <div className={`grid gap-8 ${activeTab === "vps" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
          {(activeTab === "bots" ? botPlans : vpsPlans).map((plan) => {
            const price = plan.price[billing];
            const isPopular = plan.popular;
            return (
              <div
                key={plan.id}
                className={`relative rounded-[36px] p-8 flex flex-col justify-between border transition-all duration-500 premium-glass group ${
                  isPopular
                    ? "border-[#BAFF66]/30 bg-gradient-to-b from-[#0d1a00]/40 via-transparent to-transparent shadow-[0_15px_40px_rgba(186,255,102,0.06)]"
                    : "border-white/5 bg-[#0a0a0a]/60"
                }`}
              >
                {/* Popular floating badge */}
                {isPopular && (
                  <div className="absolute -top-3.5 right-8 bg-[#BAFF66] text-black font-black text-[10px] tracking-widest px-4 py-1.5 rounded-full uppercase shadow-md">
                    {plan.badge}
                  </div>
                )}

                <div>
                  {/* Plan Top */}
                  <div className="flex items-center gap-4 mb-6">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: `${plan.color}15`,
                        borderColor: `${plan.color}40`,
                      }}
                    >
                      <Icon icon={plan.icon} className="text-3xl" style={{ color: plan.color }} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-white">{plan.name}</h3>
                      <p className="text-xs text-zinc-500">{plan.description}</p>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="flex items-baseline gap-1.5 mb-6 pb-6 border-b border-white/5">
                    <span className="text-4xl md:text-5xl font-black text-white">${price.toFixed(2)}</span>
                    <span className="text-zinc-500 font-bold text-sm">/ month</span>
                  </div>

                  {/* Tech Specs */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {plan.specs.map((spec, index) => (
                      <div key={index} className="bg-white/[0.02] border border-white/5 rounded-2xl p-3 flex flex-col">
                        <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                          <Icon icon={spec.icon} /> {spec.label}
                        </span>
                        <span className="text-sm font-black text-white mt-1 leading-tight">{spec.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Included features */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feat, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-zinc-300 leading-snug">
                        <Icon icon="solar:check-circle-bold-duotone" className="text-[#BAFF66] text-lg flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Plan button */}
                <Link
                  href="/support"
                  className={`w-full py-4 rounded-2xl text-center font-black text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 ${
                    isPopular
                      ? "bg-[#BAFF66] text-black hover:bg-white shadow-[0_0_20px_rgba(186,255,102,0.3)]"
                      : "bg-white/5 border border-white/10 text-white hover:bg-white/10"
                  }`}
                >
                  <Icon icon="solar:rocket-bold-duotone" className="text-lg" />
                  {plan.cta}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── CUSTOM VPS CONFIGURATOR SECTION ── */}
      {activeTab === "vps" && (
        <section className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6 pb-24">
          <div className="relative rounded-[40px] border border-white/10 bg-[#0a0a0a]/50 backdrop-blur-md p-8 md:p-12 overflow-hidden">
            {/* Ambient indicator spots */}
            <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#BAFF66]/10 rounded-full blur-[80px] pointer-events-none" />

            <div className="text-center md:text-left mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <span className="section-badge mb-4">
                  <Icon icon="solar:settings-bold" /> Live Estimator
                </span>
                <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-white leading-none">
                  Configure Your <span className="text-gradient-accent">Custom VPS</span>
                </h2>
                <p className="text-zinc-500 mt-2 font-medium">Drag the sliders to allocate custom resources for your deployment.</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 text-center md:text-right md:min-w-[200px]">
                <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Recommended Plan</div>
                <div className="text-lg font-black text-[#BAFF66] uppercase mt-1">{matchingPlanText}</div>
                <div className="text-3xl font-black text-white mt-2">${customPrice.toFixed(2)}/mo</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-10">
              {/* Left sliders */}
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm font-black uppercase tracking-wider mb-2">
                    <span className="text-zinc-400">vCPU Cores</span>
                    <span className="text-[#BAFF66]">{cpu} Cores</span>
                  </div>
                  <input
                    type="range"
                    min={SLIDER_COEFFS.cpu.min}
                    max={SLIDER_COEFFS.cpu.max}
                    step={SLIDER_COEFFS.cpu.step}
                    value={cpu}
                    onChange={(e) => setCpu(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#BAFF66]"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-600 mt-1 font-bold">
                    <span>1 Core</span>
                    <span>16 Cores</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-black uppercase tracking-wider mb-2">
                    <span className="text-zinc-400">RAM Capacity</span>
                    <span className="text-[#BAFF66]">{ram} GB</span>
                  </div>
                  <input
                    type="range"
                    min={SLIDER_COEFFS.ram.min}
                    max={SLIDER_COEFFS.ram.max}
                    step={SLIDER_COEFFS.ram.step}
                    value={ram}
                    onChange={(e) => setRam(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#BAFF66]"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-600 mt-1 font-bold">
                    <span>1 GB</span>
                    <span>64 GB</span>
                  </div>
                </div>
              </div>

              {/* Right sliders */}
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm font-black uppercase tracking-wider mb-2">
                    <span className="text-zinc-400">NVMe SSD Storage</span>
                    <span className="text-[#BAFF66]">{storage} GB NVMe</span>
                  </div>
                  <input
                    type="range"
                    min={SLIDER_COEFFS.storage.min}
                    max={SLIDER_COEFFS.storage.max}
                    step={SLIDER_COEFFS.storage.step}
                    value={storage}
                    onChange={(e) => setStorage(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#BAFF66]"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-600 mt-1 font-bold">
                    <span>10 GB</span>
                    <span>1,000 GB</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-black uppercase tracking-wider mb-2">
                    <span className="text-zinc-400">Bandwidth</span>
                    <span className="text-[#BAFF66]">{bandwidth >= 10000 ? "10 TB" : `${(bandwidth / 1000).toFixed(1)} TB`}</span>
                  </div>
                  <input
                    type="range"
                    min={SLIDER_COEFFS.bandwidth.min}
                    max={SLIDER_COEFFS.bandwidth.max}
                    step={SLIDER_COEFFS.bandwidth.step}
                    value={bandwidth}
                    onChange={(e) => setBandwidth(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#BAFF66]"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-600 mt-1 font-bold">
                    <span>100 GB</span>
                    <span>10 TB</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-8 border-t border-white/5">
              <div className="text-center sm:text-left">
                <span className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest block">Deployment Speed</span>
                <span className="text-sm font-black text-white flex items-center gap-1.5 justify-center sm:justify-start mt-0.5">
                  <Icon icon="solar:rocket-bold-duotone" className="text-[#BAFF66]" /> Fully Configured in &lt; 90 Seconds
                </span>
              </div>
              <Link
                href="/support"
                className="bg-[#BAFF66] text-black font-black text-xs uppercase tracking-widest px-8 py-4 rounded-2xl hover:bg-white transition-all shadow-[0_0_20px_rgba(186,255,102,0.3)] flex items-center gap-2"
              >
                <Icon icon="solar:settings-bold" className="text-base" /> Get Custom VPS Quote
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── HIGHLIGHTS SECTION ── */}
      <section className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {highlights.map((h, i) => (
            <div
              key={i}
              className="bg-[#0a0a0a]/30 border border-white/5 rounded-3xl p-6 flex flex-col items-center text-center gap-4 hover:border-white/15 hover:-translate-y-1 transition-all duration-300 relative group"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center border"
                style={{
                  backgroundColor: `${h.color}15`,
                  borderColor: `${h.color}30`,
                }}
              >
                <Icon icon={h.icon} className="text-2xl" style={{ color: h.color }} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-wider mb-1">{h.title}</h4>
                <p className="text-[11px] text-zinc-500 leading-snug">{h.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── DETAILED VALUE COMPARISON BANNER ── */}
      <section className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6 pb-24">
        <div className="relative rounded-[40px] border border-white/10 bg-gradient-to-r from-[#0d1a00]/30 to-[#070707]/90 p-8 md:p-12 overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#BAFF66]/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <span className="text-[#BAFF66] text-xs font-black uppercase tracking-widest mb-3 block">High Performance infrastructure</span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-white mb-6 leading-none">
                Cheaper than big tech.<br />Designed for builders.
              </h2>
              <p className="text-zinc-400 text-sm md:text-base leading-relaxed max-w-xl mb-6">
                Why pay for standard platform overhead when you just need dedicated resources? We cut the corporate bloat to deliver pure, unthrottled computing power direct to developers.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                <div>
                  <span className="text-2xl md:text-3xl font-black text-white">99.99%</span>
                  <span className="text-xs text-zinc-500 block uppercase tracking-widest font-black mt-1">Uptime SLA</span>
                </div>
                <div>
                  <span className="text-2xl md:text-3xl font-black text-[#BAFF66]">10 Gbps</span>
                  <span className="text-xs text-zinc-500 block uppercase tracking-widest font-black mt-1">Port Speeds</span>
                </div>
                <div>
                  <span className="text-2xl md:text-3xl font-black text-white">AMD EPYC</span>
                  <span className="text-xs text-zinc-500 block uppercase tracking-widest font-black mt-1">Processors</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { label: "Bots from", value: "$1.49 / mo", icon: "solar:cpu-bold-duotone", color: "#BAFF66" },
                { label: "VPS from", value: "$2.99 / mo", icon: "solar:server-bold-duotone", color: "#22d3ee" },
                { label: "Deployment", value: "< 90 Seconds", icon: "solar:rocket-bold-duotone", color: "#f97316" },
                { label: "Mitigation", value: "Layer 7 DDoS", icon: "solar:shield-check-bold-duotone", color: "#a855f7" },
              ].map((stat, i) => (
                <div key={i} className="bg-white/[0.02] border border-white/5 rounded-3xl p-5 flex flex-col gap-2">
                  <Icon icon={stat.icon} className="text-2xl" style={{ color: stat.color }} />
                  <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest block">{stat.label}</span>
                  <span className="text-lg font-black text-white">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION ── */}
      <section className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <span className="section-badge mb-4">FAQ</span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-white">Hosting Knowledge Base</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className={`border rounded-3xl overflow-hidden transition-all duration-300 ${
                openFaq === idx ? "border-[#BAFF66]/30 bg-[#0d1a00]/30" : "border-white/5 bg-[#0a0a0a]/40"
              }`}
            >
              <button
                className="flex items-center justify-between w-full px-8 py-5 text-left"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              >
                <span className="font-black text-sm pr-6 text-white uppercase tracking-wider">{faq.q}</span>
                <Icon
                  icon="solar:alt-arrow-down-linear"
                  className={`text-xl text-zinc-500 transition-transform duration-300 ${
                    openFaq === idx ? "rotate-180 text-[#BAFF66]" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-8 pb-5 text-sm text-zinc-400 leading-relaxed border-t border-white/5 pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── REDESIGNED FINAL CTA SECTION ── */}
      <section className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6 pb-32">
        <div className="relative rounded-[40px] bg-[#BAFF66] text-black p-12 md:p-16 text-center overflow-hidden shadow-[0_15px_40px_rgba(186,255,102,0.2)]">
          <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
          <div className="absolute top-[-50px] left-[-50px] w-52 h-52 bg-white/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute bottom-[-50px] right-[-50px] w-64 h-64 bg-white/20 rounded-full blur-[80px] pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <Icon icon="solar:rocket-bold-duotone" className="text-6xl mb-6 mx-auto animate-float" />
            <h2 className="text-4xl sm:text-5xl font-black tracking-tighter uppercase mb-4 leading-none">Ready to deploy?</h2>
            <p className="text-black/75 font-medium text-base mb-8 max-w-md mx-auto">
              Get your custom server or automated bot node online instantly. Select a configuration and coordinate checkout via Support.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/support"
                className="bg-black text-[#BAFF66] px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-zinc-900 transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                <Icon icon="solar:chat-round-dots-bold" className="text-base" /> Order via Support
              </Link>
              <Link
                href="/products"
                className="bg-black/10 text-black border border-black/15 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black/25 transition-all duration-300 flex items-center gap-2"
              >
                <Icon icon="solar:box-bold" className="text-base" /> Browse Digital Catalog
              </Link>
            </div>
          </div>
        </div>
      </section>
        </div>

        {/* Coming Soon Glassmorphic Box */}
        <div className="absolute inset-0 flex items-center justify-center p-6 z-20">
          <div className="premium-glass rounded-[40px] p-12 text-center max-w-xl border border-[#BAFF66]/20 shadow-[0_12px_50px_rgba(186,255,102,0.15)] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#BAFF66]/5 to-transparent opacity-50 pointer-events-none" />
            <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mb-8 mx-auto animate-pulse">
              <Icon icon="solar:hourglass-bold-duotone" className="text-4xl text-[#BAFF66]" />
            </div>
            <span className="bg-[#BAFF66]/10 text-[#BAFF66] border border-[#BAFF66]/20 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 inline-block">
              Coming Soon
            </span>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter text-white mb-4">
              Infrastructure Launching
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed mb-8 font-bold text-center">
              Our unthrottled AMD EPYC servers are currently undergoing matrix stabilization. KVM VPS nodes and 1-click bot hosting deploy engines will manifest in the next iteration.
            </p>
            <Link
              href="/support"
              className="inline-flex bg-[#BAFF66] text-black px-8 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white transition-all gap-2 shadow-[0_4px_20px_rgba(186,255,102,0.25)]"
            >
              <Icon icon="solar:chat-round-dots-bold" /> Request Early Access / Custom Quote
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

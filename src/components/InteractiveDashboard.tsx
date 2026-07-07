"use client";

import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { DigitalProduct, LicenseStat, OrderSummary } from "@/types";

interface InteractiveDashboardProps {
  initialTopSellers: DigitalProduct[];
  initialLicenseStats: LicenseStat[];
  initialRecentOrders: OrderSummary[];
  initialSalesTotal?: number;
  initialLiveCreators?: number;
  initialTrendingName?: string;
}

export default function InteractiveDashboard({
  initialTopSellers,
  initialRecentOrders,
  initialLiveCreators = 0,
  initialTrendingName = "No sales yet"
}: InteractiveDashboardProps) {
  const [activeUsers] = useState(initialLiveCreators);
  const [trendingProduct] = useState(initialTrendingName);
  const [recentPurchases, setRecentPurchases] = useState<any[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

  const maxSales = initialTopSellers.length > 0
    ? Math.max(...initialTopSellers.map((s) => s.salesCount || 0)) || 1
    : 1;

  useEffect(() => {
    if (initialRecentOrders?.length > 0) {
      setRecentPurchases(
        initialRecentOrders
          .flatMap((o) =>
            o.productNames.map((pName) => ({
              user: o.customerEmail.split("@")[0],
              product: pName,
              tier: "Purchased",
              time: new Date(o.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            }))
          )
          .slice(0, 6)
      );
    }
  }, [initialRecentOrders]);

  useEffect(() => {
    if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.set(".dash-stat, .dash-chart, .dash-list", { opacity: 1, y: 0 });

      gsap.from(".dash-stat", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true },
        y: 40, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power2.out",
      });
      gsap.from(".dash-chart, .dash-list", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 65%", once: true },
        y: 40, opacity: 0, duration: 0.8, stagger: 0.15, ease: "power3.out",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-20 bg-transparent relative">
      {/* Top lime accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#BAFF66]" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-12">
          <div className="section-badge mb-4">
            <Icon icon="solar:chart-2-bold" /> Live Dashboard
          </div>
          <h2 className="text-5xl md:text-6xl font-black tracking-tighter uppercase text-white">
            The Pulse of <span className="text-gradient-accent">Chaos</span>
          </h2>
          <p className="text-zinc-500 font-medium max-w-xl mt-2">
            Real-time stats, top picks, and what the community is buying right now.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT */}
          <div className="lg:col-span-8 space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="dash-stat bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-black uppercase text-zinc-400 tracking-widest">Live Creators</span>
                  <Icon icon="solar:users-group-rounded-bold-duotone" className="text-2xl text-[#BAFF66]" />
                </div>
                <div className="text-5xl font-black tracking-tighter mb-1 text-white">{activeUsers}</div>
                <div className="text-[10px] font-black text-zinc-400 uppercase">browsing now</div>
              </div>

              <div className="dash-stat bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-black uppercase text-zinc-400 tracking-widest">Trending</span>
                  <Icon icon="solar:fire-bold-duotone" className="text-2xl text-[#BAFF66]" />
                </div>
                <div className="text-2xl font-black uppercase tracking-tighter leading-tight mb-1 text-[#BAFF66] truncate">{trendingProduct}</div>
                <div className="text-[10px] font-black text-zinc-500 uppercase">catalog highlight</div>
              </div>
            </div>

            {/* Top Sellers */}
            <div className="dash-chart bg-[#0a0a0a] border border-white/10 rounded-3xl p-8">
              <h3 className="text-2xl font-black uppercase mb-6 flex items-center gap-3 text-white">
                <Icon icon="solar:ranking-bold-duotone" className="text-3xl text-[#BAFF66]" />
                Top Sellers
              </h3>
              <div className="space-y-5">
                {initialTopSellers.length > 0 ? (
                  initialTopSellers.map((item, i) => (
                    <div key={item.id} className="space-y-1.5">
                      <div className="flex justify-between items-end text-sm font-black uppercase tracking-tight text-white">
                        <span>
                          <span className="text-zinc-400 mr-2">{i + 1}</span>
                          {item.name}
                        </span>
                        <span className="text-[#BAFF66]">{item.salesCount || 0} sold</span>
                      </div>
                      <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#BAFF66] rounded-full transition-all duration-1000"
                          style={{ width: `${((item.salesCount || 0) / maxSales) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-zinc-400 font-medium italic text-center py-4">No top sellers yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT — Live Feed */}
          <div className="dash-list lg:col-span-4">
            <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-7 text-white sticky top-24 h-fit">
              <div className="flex items-center justify-between mb-7">
                <h3 className="text-xl font-black uppercase flex items-center gap-2">
                  <Icon icon="solar:history-bold-duotone" className="text-[#BAFF66]" />
                  Live Feed
                </h3>
                <div className="w-2 h-2 bg-[#BAFF66] rounded-full animate-pulse" />
              </div>

              <div className="space-y-5">
                {recentPurchases.length > 0 ? (
                  recentPurchases.map((p, i) => (
                    <div key={i} className="flex gap-3 items-start border-b border-white/10 pb-4 last:border-0">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5 font-black uppercase tracking-tight text-sm flex-wrap">
                          <span className="text-[#BAFF66]">{p.user}</span>
                          <Icon icon="solar:arrow-right-bold" className="text-zinc-600 text-xs" />
                          <span className="text-white truncate">{p.product}</span>
                        </div>
                        <div className="text-[10px] font-medium text-zinc-500">{p.time}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-zinc-500 font-medium italic text-sm">No recent activity.</p>
                )}
              </div>

              <button className="w-full mt-6 bg-[#BAFF66] text-black py-3.5 rounded-2xl font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">
                View All Activity
              </button>
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div className="mt-10 bg-[#0a0a0a] border border-white/10 rounded-full py-3.5 px-8 flex items-center justify-center gap-4">
          <Icon icon="solar:refresh-circle-bold" className="text-xl animate-spin-slow text-[#BAFF66]" />
          <span className="font-black uppercase tracking-widest text-sm text-zinc-300">Live data updates every 5s</span>
          <Icon icon="solar:bolt-bold" className="text-xl text-[#BAFF66]" />
        </div>
      </div>
    </section>
  );
}

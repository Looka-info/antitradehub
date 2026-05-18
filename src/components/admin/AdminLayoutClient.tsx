"use client";

import { ReactNode, useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { label: "Overview",   href: "/admin",            icon: "solar:widget-5-bold",              exact: true },
  { label: "Products",   href: "/admin/products",   icon: "solar:box-bold",                   exact: false },
  { label: "Categories", href: "/admin/categories", icon: "solar:folder-with-files-bold",     exact: false },
  { label: "Orders",     href: "/admin/orders",     icon: "solar:bill-list-bold",             exact: false },
  { label: "Customers",  href: "/admin/customers",  icon: "solar:users-group-rounded-bold",   exact: false },
  { label: "Tokens",     href: "/admin/tokens",     icon: "solar:key-bold",                   exact: false },
  { label: "Settings",   href: "/admin/settings",   icon: "solar:settings-bold",              exact: false },
];

export default function AdminLayoutClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<{ username: string; avatarUrl: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(r => r.json())
      .then(d => { if (d.authenticated) setUser({ username: d.user.username, avatarUrl: d.user.avatarUrl }); })
      .catch(() => {});
  }, []);

  const isActive = (item: { href: string; exact: boolean }) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <div className="flex min-h-screen bg-[#080808] relative overflow-hidden">
      {/* Ambient glows */}
      <div className="fixed top-0 left-0 w-[600px] h-[600px] bg-purple-600/8 rounded-full blur-[180px] pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-[600px] h-[600px] bg-[#BAFF66]/8 rounded-full blur-[180px] pointer-events-none z-0" />

      {/* Sidebar */}
      <aside className="w-60 bg-black/70 border-r border-white/8 flex flex-col sticky top-0 h-screen backdrop-blur-2xl z-20 shrink-0">
        {/* Logo */}
        <div className="px-5 py-6 border-b border-white/8">
          <Link href="/admin" className="group flex items-center gap-3">
            <div className="w-9 h-9 bg-[#BAFF66]/15 border border-[#BAFF66]/40 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(186,255,102,0.15)]">
              <Icon icon="solar:shield-star-bold" className="text-[#BAFF66] text-lg" />
            </div>
            <div>
              <p className="text-sm font-black tracking-tight uppercase text-white leading-none">
                <span className="text-[#BAFF66]">ANTI</span> OPS
              </p>
              <p className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest mt-0.5">Control Center</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
          <p className="text-[8px] font-black text-zinc-700 uppercase tracking-[0.25em] px-3 mb-3">Management</p>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all duration-200 ${
                  active
                    ? "bg-[#BAFF66]/10 text-[#BAFF66] border border-[#BAFF66]/20"
                    : "text-zinc-500 hover:text-zinc-200 hover:bg-white/4 border border-transparent"
                }`}
              >
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-[#BAFF66] rounded-r-full shadow-[0_0_8px_#BAFF66]" />
                )}
                <Icon
                  icon={item.icon}
                  className={`text-base shrink-0 transition-colors ${active ? "text-[#BAFF66]" : "text-zinc-600"}`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User + Back to site */}
        <div className="px-3 pb-4 pt-3 border-t border-white/8 space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-black uppercase text-[9px] tracking-widest text-zinc-600 hover:text-white hover:bg-white/5 border border-transparent transition-all"
          >
            <Icon icon="solar:arrow-left-bold" className="text-sm" />
            Back to Site
          </Link>
          {user && (
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/3 border border-white/8">
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="w-8 h-8 rounded-lg border border-white/15 object-cover"
                onError={(e) => { (e.target as HTMLImageElement).src = "https://cdn.discordapp.com/embed/avatars/0.png"; }}
              />
              <div className="min-w-0">
                <p className="text-[10px] font-black text-white truncate">{user.username}</p>
                <p className="text-[8px] font-bold text-[#BAFF66] uppercase tracking-widest">Administrator</p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-[#080808]/80 backdrop-blur-xl border-b border-white/6 px-8 py-3.5 flex items-center justify-between shrink-0">
          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-700">
            Anti Tradehub &rsaquo; Admin
          </p>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#BAFF66] rounded-full animate-pulse shadow-[0_0_6px_#BAFF66]" />
            <span className="text-[9px] font-black text-[#BAFF66] uppercase tracking-widest">Systems Online</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8 md:p-10 relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
}

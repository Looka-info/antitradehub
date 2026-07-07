"use client";

import Link from "next/link";
import { Icon } from "@iconify/react";
import { useCart, CurrencyCode, EXCHANGE_RATES } from "../lib/store";
import { useState, useEffect, useRef, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Category } from "@/types";

interface NavbarProps {
  initialCategories: Category[];
}

const getCategoryIcon = (slug: string) => {
  const icons: Record<string, string> = {
    streaming: "solar:play-circle-bold-duotone",
    "ai-tools": "solar:cpu-bold-duotone",
    design: "solar:pen-2-bold-duotone",
    vpn: "solar:shield-keyhole-bold-duotone",
    gaming: "solar:gamepad-bold-duotone",
    discord: "solar:users-group-rounded-bold-duotone",
  };
  return icons[slug] || "solar:box-bold-duotone";
};

export default function Navbar({ initialCategories }: NavbarProps) {
  const { getItemCount, currency, setCurrency } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAdmin, login, logout } = useAuth();
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [scrollProgress, setScrollProgress] = useState(0);
  const itemCount = getItemCount();
  const [shouldPulse, setShouldPulse] = useState(false);

  useEffect(() => {
    if (itemCount > 0) {
      setShouldPulse(true);
      const timer = setTimeout(() => setShouldPulse(false), 600);
      return () => clearTimeout(timer);
    }
  }, [itemCount]);

  const handleSearch = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && e.currentTarget.value.trim()) {
      router.push(`/shop?q=${encodeURIComponent(e.currentTarget.value.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      } else {
        setScrollProgress(0);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target as Node)) {
        setIsCategoriesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);


  return (
    <>
      <nav
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${isScrolled
            ? "bg-[#050505]/95 backdrop-blur-xl border-b border-white/8 shadow-xl"
            : "bg-[#050505]/30 border-b border-transparent"
          }`}
      >
        <div className="max-w-[95%] xl:max-w-[1536px] mx-auto px-6 h-18 flex items-center justify-between gap-8" style={{ height: 72 }}>
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 bg-[#BAFF66] rounded-2xl flex items-center justify-center group-hover:rotate-6 transition-all duration-500 shadow-sm overflow-hidden">
              <img src="/logo.png" alt="Anti Tradehub Logo" className="w-full h-full object-cover" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase group-hover:text-[#8ecc33] transition-colors hidden sm:block text-white">
              Anti Tradehub
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex flex-1 items-center justify-center gap-8 font-bold text-sm uppercase tracking-widest text-zinc-400">
            <Link href="/products" className="hover:text-white transition-colors whitespace-nowrap relative group">
              Products
              <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-[#BAFF66] group-hover:w-full transition-all duration-300" />
            </Link>

            <Link href="/hosting" className="hover:text-white transition-colors whitespace-nowrap relative group">
              Hosting
              <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-[#BAFF66] group-hover:w-full transition-all duration-300" />
            </Link>

            {/* Categories Dropdown */}
            <div className="relative" ref={categoriesRef}>
              <button
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex items-center gap-1 hover:text-white transition-colors uppercase relative group text-zinc-400"
              >
                Categories
                <Icon icon="solar:alt-arrow-down-linear" className={`transition-transform duration-200 ${isCategoriesOpen ? "rotate-180" : ""}`} />
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-[#BAFF66] group-hover:w-full transition-all duration-300" />
              </button>

              {isCategoriesOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-52 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-xl z-50 py-2 overflow-hidden animate-fadeIn">
                  {initialCategories && initialCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/products?category=${cat.slug}`}
                      className="flex items-center gap-3 px-5 py-2.5 hover:bg-[#BAFF66] hover:text-black transition-colors font-bold text-sm text-zinc-300"
                      onClick={() => setIsCategoriesOpen(false)}
                    >
                      <Icon icon={getCategoryIcon(cat.slug)} className="text-xl text-[#8ecc33]" />
                      <span>{cat.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/support" className="hover:text-white transition-colors whitespace-nowrap relative group">
              Support
              <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-[#BAFF66] group-hover:w-full transition-all duration-300" />
            </Link>

            {user && (
              <Link href="/hosting/dashboard" className="hover:text-white transition-colors whitespace-nowrap relative group">
                Dashboard
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-[#BAFF66] group-hover:w-full transition-all duration-300" />
              </Link>
            )}

            {isAdmin && (
              <Link
                href="/admin"
                className="bg-[#BAFF66] text-black px-4 py-2 rounded-full text-xs font-black hover:bg-white hover:shadow-[0_0_15px_rgba(186,255,102,0.45)] transition-all duration-300 shadow-[0_0_10px_rgba(186,255,102,0.2)]"
              >
                ADMIN PANEL
              </Link>
            )}
          </div>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-xs relative group">
            <input
              type="text"
              placeholder="Search products..."
              onKeyDown={handleSearch}
              className="w-full bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl font-medium text-sm text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#BAFF66] focus:bg-[#0a0a0a] focus:shadow-[0_0_0_3px_rgba(186,255,102,0.25)] transition-all"
            />
            <Icon icon="solar:magnifer-linear" className="absolute right-4 top-1/2 -translate-y-1/2 text-lg text-zinc-400" />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Link href="/wishlist" className="p-2 hidden sm:flex items-center justify-center rounded-xl hover:bg-white/5 transition-colors text-zinc-300">
              <Icon icon="solar:heart-bold" className="text-2xl hover:text-red-500 transition-colors" />
            </Link>

            {/* Currency Selector */}
            <div className="hidden lg:flex items-center gap-1 group relative">
              <button className="flex items-center gap-1 text-sm font-bold text-zinc-400 hover:text-white transition-colors px-2 py-1 rounded-md hover:bg-white/5">
                <span>{currency}</span>
                <Icon icon="solar:alt-arrow-down-linear" className="text-xs" />
              </button>
              <div className="absolute top-full right-0 mt-2 w-24 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right group-hover:translate-y-0 translate-y-2 z-50">
                <div className="p-1 flex flex-col">
                  {Object.keys(EXCHANGE_RATES).map((code) => (
                    <button
                      key={code}
                      onClick={() => setCurrency(code as CurrencyCode)}
                      className={`text-left px-3 py-2 rounded-lg text-xs font-bold transition-colors ${currency === code ? "bg-[#BAFF66] text-black" : "text-zinc-400 hover:bg-white/5 hover:text-white"
                        }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Link href="/cart" className="relative p-2 rounded-xl hover:bg-white/5 transition-colors text-zinc-300">
              <Icon icon="solar:bag-4-linear" className="text-2xl animate-none" />
              {itemCount > 0 && (
                <span className={`absolute -top-0.5 -right-0.5 bg-[#BAFF66] text-black text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white transition-transform duration-300 ${shouldPulse ? "scale-125 animate-pulse" : "scale-100"
                  }`}>
                  {itemCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-3">
                <Link href="/downloads" className="flex items-center justify-center p-1 border border-white/10 rounded-xl overflow-hidden hover:border-[#BAFF66] transition-all">
                  <img src={user.avatarUrl || "/default-avatar.png"} alt="Avatar" className="w-8 h-8 rounded-full" />
                </Link>
                <button onClick={logout} className="p-2 text-zinc-400 hover:text-white transition-colors" title="Logout">
                  <Icon icon="solar:logout-2-linear" className="text-xl" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="hidden sm:flex bg-white/5 text-white px-5 py-2.5 rounded-xl font-black text-sm hover:bg-[#BAFF66] hover:text-white transition-all duration-300 items-center gap-2 border border-white/10">
                  <Icon icon="solar:login-2-bold" className="text-lg" />
                  Login
                </Link>
              </div>
            )}



            {/* Mobile Toggle */}
            <button
              className="lg:hidden p-2 rounded-xl bg-white/5 text-zinc-300 hover:bg-white/10 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              <Icon icon={isMobileMenuOpen ? "solar:close-circle-linear" : "solar:hamburger-menu-linear"} className="text-2xl" />
            </button>
          </div>
        </div>

        {/* Scroll Progress Bar Indicator */}
        <div
          className="absolute bottom-0 left-0 h-[2px] bg-[#BAFF66] transition-all duration-75 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </nav>


      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-[#0a0a0a] border-l border-white/10 flex flex-col animate-fadeIn shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <span className="text-xl font-black uppercase tracking-tighter text-white">Menu</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-white/5 rounded-xl hover:bg-white/10 transition-colors text-white">
                <Icon icon="solar:close-circle-linear" className="text-2xl" />
              </button>
            </div>

            <div className="p-5 border-b border-white/10">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search..."
                  onKeyDown={handleSearch}
                  className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl font-medium text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#BAFF66]"
                />
                <Icon icon="solar:magnifer-linear" className="absolute right-4 top-1/2 -translate-y-1/2 text-lg text-zinc-400" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-1">
              {[
                { label: "Products", href: "/products", icon: "solar:box-bold-duotone", live: false },
                { label: "Hosting", href: "/hosting", icon: "solar:server-bold-duotone", live: false },
                ...(user ? [{ label: "Dashboard", href: "/hosting/dashboard", icon: "solar:server-square-bold-duotone", live: false }] : []),
                { label: "Wishlist", href: "/wishlist", icon: "solar:heart-bold", live: false },
                { label: "Support", href: "/support", icon: "solar:chat-round-dots-bold", live: false },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-4 p-3.5 rounded-xl font-bold text-sm transition-all ${item.live
                      ? "text-[#BAFF66] bg-[#BAFF66]/10 hover:bg-[#BAFF66]/20"
                      : "text-zinc-300 hover:bg-white/5 hover:text-white"
                    }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Icon icon={item.icon} className="text-xl" />
                  {item.label}
                  {item.live && <span className="ml-auto w-2 h-2 bg-[#BAFF66] rounded-full animate-pulse" />}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-4 p-3.5 rounded-xl font-black text-sm text-[#BAFF66] bg-[#BAFF66]/10 hover:bg-[#BAFF66]/20 border border-[#BAFF66]/20 shadow-[0_0_15px_rgba(186,255,102,0.1)] transition-all"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Icon icon="solar:shield-star-bold" className="text-xl text-[#BAFF66]" />
                  Admin Panel
                </Link>
              )}

              <div className="pt-4 pb-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 px-1">Categories</span>
              </div>
              {initialCategories && initialCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="flex items-center gap-4 p-3.5 rounded-xl font-bold text-sm text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Icon icon={getCategoryIcon(cat.slug)} className="text-xl text-[#8ecc33]" />
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="p-5 border-t border-white/10">
              {user ? (
                <div className="flex items-center gap-4">
                  <img src={user.avatarUrl || "/default-avatar.png"} alt="Avatar" className="w-10 h-10 rounded-full" />
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="text-sm font-bold text-white truncate">{user.username}</div>
                    <div className="flex flex-col gap-0.5">
                      <Link href="/downloads" className="text-xs font-bold text-[#BAFF66] hover:underline" onClick={() => setIsMobileMenuOpen(false)}>
                        My Library →
                      </Link>
                      <Link href="/hosting/dashboard" className="text-xs font-bold text-cyan-400 hover:underline" onClick={() => setIsMobileMenuOpen(false)}>
                        Server Console →
                      </Link>
                    </div>
                  </div>
                  <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="p-2 text-zinc-400 hover:text-white">
                    <Icon icon="solar:logout-2-linear" className="text-xl" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    className="flex items-center justify-center gap-3 w-full bg-white/5 text-white py-4 rounded-2xl font-black text-base uppercase hover:bg-[#BAFF66] hover:text-white transition-all border border-white/10"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Icon icon="solar:login-2-bold" className="text-xl" />
                    Login
                  </Link>
                </div>
              )}

            </div>

          </div>
        </div>
      )}
    </>
  );
}

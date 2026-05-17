"use client";

import { Icon } from "@iconify/react";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleDiscordLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: {
        scopes: "identify email guilds.join",
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      console.error("Error logging in:", error.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-20 relative overflow-hidden bg-[#0a0a0a] pt-24">
      {/* Grid pattern */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none" />

      {/* Lime glow top-right */}
      <div
        className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(186,255,102,0.25) 0%, transparent 65%)" }}
      />

      {/* Back link */}
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 font-black text-xs uppercase tracking-widest text-zinc-400 hover:text-white transition-colors z-20 group"
      >
        <Icon icon="solar:alt-arrow-left-bold" className="text-lg group-hover:-translate-x-1 transition-transform" />
        Back to Marketplace
      </Link>

      {/* Card */}
      <div className="max-w-md w-full bg-[#0a0a0a] border border-white/10 rounded-[40px] p-12 relative z-10 shadow-sm">
        {/* Logo icon */}
        <div className="w-20 h-20 bg-[#BAFF66] rounded-3xl flex items-center justify-center mx-auto mb-8 -rotate-6 overflow-hidden shadow-sm">
          <img src="/logo.png" alt="Anti Tradehub" className="w-full h-full object-cover" />
        </div>

        <div className="text-center">
          <div className="section-badge mb-5 inline-flex mx-auto">
            <div className="w-1.5 h-1.5 bg-[#0a0a0a]/5 rounded-full animate-ping mr-1" />
            Identity Verification
          </div>

          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase mb-4 text-white leading-none">
            Welcome <br />
            <span className="text-gradient-accent">Back</span>
          </h1>

          <p className="text-zinc-500 font-medium mb-10 text-sm leading-relaxed">
            Login with Discord to sync your library, track orders, and access exclusive drops.
          </p>

          <button
            onClick={handleDiscordLogin}
            disabled={loading}
            className="w-full bg-[#5865F2] hover:bg-[#4752C4] text-white p-5 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-4 group disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-[0_8px_30px_rgba(88,101,242,0.35)] active:scale-[0.98]"
          >
            {loading ? (
              <div className="w-7 h-7 border-4 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Icon icon="logos:discord-icon" className="text-2xl brightness-0 invert group-hover:scale-110 transition-transform" />
                Login with Discord
              </>
            )}
          </button>

          {/* Divider */}
          <div className="mt-10 pt-8 border-t border-white/10 space-y-5">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">
              Auto account provisioning enabled
            </p>
            <div className="flex items-center justify-center gap-6">
              {[
                { icon: "solar:shield-check-bold", label: "Secure" },
                { icon: "solar:bolt-bold", label: "Instant" },
                { icon: "solar:refresh-circle-bold", label: "Sync" },
              ].map((b) => (
                <div key={b.label} className="flex flex-col items-center gap-1.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0a0a0a]/5 border border-white/10 flex items-center justify-center">
                    <Icon icon={b.icon} className="text-[#BAFF66] text-lg" />
                  </div>
                  <span className="text-[8px] font-black text-zinc-400 uppercase">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

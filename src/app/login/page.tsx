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
      provider: 'discord',
      options: {
        scopes: 'identify email guilds.join',
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      console.error("Error logging in:", error.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-20 bg-grid-pattern relative">
      {/* Back Link */}
      <Link 
        href="/" 
        className="absolute top-8 left-8 flex items-center gap-2 font-black text-sm uppercase tracking-tight text-zinc-500 hover:text-black transition-colors z-20"
      >
        <Icon icon="solar:alt-arrow-left-bold" className="text-lg" />
        Back to Marketplace
      </Link>

      <div className="max-w-md w-full bg-white border-8 border-black p-12 rounded-[40px] brutalist-shadow-lg relative overflow-hidden">
        {/* Decorations */}
        <Icon icon="solar:bolt-bold" className="absolute -top-10 -left-10 text-[180px] text-black/5 rotate-12" />
        <Icon icon="solar:fire-bold" className="absolute -bottom-10 -right-10 text-[180px] text-black/5 -rotate-12" />

        <div className="relative z-10 text-center">
          {/* Logo */}
          <div className="w-16 h-16 bg-[#B9FF66] border-4 border-black rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-[-6deg]">
            <Icon icon="solar:bolt-bold" className="text-3xl text-black" />
          </div>

          <div className="inline-block bg-black text-[#B9FF66] px-4 py-2 rounded-full font-black text-xs uppercase mb-6 transform -rotate-2">
            Secure Access
          </div>
          <h1 className="text-4xl font-black tracking-tighter uppercase mb-3">
            Welcome Back
          </h1>
          <p className="text-zinc-500 font-bold mb-10 text-sm">
            Login with Discord to access your dashboard and download your loot.
          </p>

          <button
            onClick={handleDiscordLogin}
            disabled={loading}
            className="w-full bg-[#5865F2] text-white border-4 border-black p-5 rounded-2xl font-black text-xl brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-7 h-7 border-4 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Icon icon="logos:discord-icon" className="text-2xl group-hover:scale-110 transition-transform" />
                Login with Discord
              </>
            )}
          </button>

          <div className="mt-10 pt-6 border-t-2 border-black/5 space-y-3">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
              No account? It's created automatically.
            </p>
            <div className="flex items-center justify-center gap-6 text-[10px] font-bold text-zinc-400">
              <span className="flex items-center gap-1"><Icon icon="solar:shield-check-bold" className="text-[#B9FF66]" /> Secure</span>
              <span className="flex items-center gap-1"><Icon icon="solar:bolt-bold" className="text-[#B9FF66]" /> Instant</span>
              <span className="flex items-center gap-1"><Icon icon="solar:lock-bold" className="text-[#B9FF66]" /> Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

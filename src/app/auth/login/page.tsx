"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#050505] border-4 border-black rounded-[40px] p-10 brutalist-shadow">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2 bg-white/5 text-[#B9FF66] px-4 py-2 rounded-full font-black text-xs uppercase mb-6 border border-white/10">
            <Icon icon="solar:bolt-bold" /> BACK TO CHAOS
          </Link>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-white">Welcome <span className="text-[#B9FF66]">Back</span></h1>
          <p className="text-zinc-500 font-bold mt-2">Log in to access your assets.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-black uppercase mb-2 ml-1 text-zinc-400">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@chaos.com"
              className="w-full bg-[#0a0a0a] border-4 border-black text-white px-6 py-4 rounded-2xl font-black text-lg focus:outline-none focus:ring-4 focus:ring-[#B9FF66]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase mb-2 ml-1 text-zinc-400">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full bg-[#0a0a0a] border-4 border-black text-white px-6 py-4 rounded-2xl font-black text-lg focus:outline-none focus:ring-4 focus:ring-[#B9FF66]/20"
            />
          </div>

          {error && (
            <div className="bg-red-950 border-2 border-red-500 text-red-400 p-4 rounded-xl text-sm font-bold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#B9FF66] text-black border-4 border-black py-4 rounded-2xl font-black text-xl uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50"
          >
            {loading ? "Accessing..." : "Login Now"}
          </button>
        </form>

        <p className="text-center mt-8 font-bold text-zinc-500">
          New here? <Link href="/auth/signup" className="text-[#B9FF66] hover:underline">Join the Empire</Link>
        </p>
      </div>
    </div>
  );
}

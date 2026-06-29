import { Icon } from "@iconify/react";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const supabase = createAdminClient();

  const [
    { count: productCount },
    { count: orderCount },
    { count: userCount },
    { count: categoryCount },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("tokens").select("*", { count: "exact", head: true }),
    supabase.from("categories").select("*", { count: "exact", head: true }),
  ]);

  const envVars = [
    { key: "NEXT_PUBLIC_DISCORD_CLIENT_ID", value: process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID, safe: true },
    { key: "DISCORD_GUILD_ID", value: process.env.DISCORD_GUILD_ID, safe: true },
    { key: "NEXT_PUBLIC_SUPABASE_URL", value: process.env.NEXT_PUBLIC_SUPABASE_URL, safe: true },
    { key: "ADMIN_IDS", value: process.env.ADMIN_IDS, safe: true },
    { key: "DISCORD_BOT_TOKEN", value: process.env.DISCORD_BOT_TOKEN ? "•••••••••••••••••" : "NOT SET", safe: false },
    { key: "DISCORD_CLIENT_SECRET", value: process.env.DISCORD_CLIENT_SECRET ? "•••••••••••••••••" : "NOT SET", safe: false },
    { key: "CLERK_SECRET_KEY", value: process.env.CLERK_SECRET_KEY ? "•••••••••••••••••" : "NOT SET", safe: false },
  ];

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1.5">
          System <span className="text-[#BAFF66]">Settings</span>
        </h1>
        <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">Configuration &amp; Environment</p>
      </div>

      {/* Database Stats */}
      <div className="bg-white/3 border border-white/8 rounded-3xl p-7">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-[#BAFF66]/10 border border-[#BAFF66]/25 rounded-xl flex items-center justify-center">
            <Icon icon="solar:database-bold" className="text-[#BAFF66] text-sm" />
          </div>
          <h3 className="text-sm font-black uppercase tracking-widest text-white">Database Overview</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Products", value: productCount || 0, icon: "solar:box-bold" },
            { label: "Categories", value: categoryCount || 0, icon: "solar:folder-with-files-bold" },
            { label: "Orders", value: orderCount || 0, icon: "solar:bill-list-bold" },
            { label: "Users", value: userCount || 0, icon: "solar:users-group-rounded-bold" },
          ].map(s => (
            <div key={s.label} className="bg-white/3 border border-white/6 rounded-2xl p-4 text-center">
              <Icon icon={s.icon} className="text-xl text-zinc-500 mx-auto mb-2" />
              <p className="text-2xl font-black text-white">{s.value}</p>
              <p className="text-[9px] font-black uppercase tracking-widest text-zinc-600 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Environment Variables */}
      <div className="bg-white/3 border border-white/8 rounded-3xl p-7">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-blue-500/10 border border-blue-500/25 rounded-xl flex items-center justify-center">
            <Icon icon="solar:settings-bold" className="text-blue-400 text-sm" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Environment Variables</h3>
            <p className="text-[9px] font-bold text-zinc-600 mt-0.5">Sensitive values are masked for security</p>
          </div>
        </div>
        <div className="space-y-2">
          {envVars.map(env => (
            <div key={env.key} className="flex items-center justify-between p-4 bg-white/2 border border-white/5 rounded-xl hover:border-white/10 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${env.value && !env.value.startsWith("NOT") ? "bg-[#BAFF66]" : "bg-red-500"}`} />
                <code className="text-[10px] font-black text-zinc-300 tracking-wide">{env.key}</code>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-[10px] font-mono text-zinc-500 max-w-[200px] truncate">
                  {env.value || "NOT SET"}
                </code>
                {env.value && !env.value.startsWith("NOT") ? (
                  <span className="text-[8px] font-black text-[#BAFF66] bg-[#BAFF66]/10 border border-[#BAFF66]/20 px-2 py-0.5 rounded-full uppercase tracking-widest">OK</span>
                ) : (
                  <span className="text-[8px] font-black text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest">Missing</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Discord OAuth Info */}
      <div className="bg-white/3 border border-white/8 rounded-3xl p-7">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-indigo-500/10 border border-indigo-500/25 rounded-xl flex items-center justify-center">
            <Icon icon="simple-icons:discord" className="text-indigo-400 text-sm" />
          </div>
          <h3 className="text-sm font-black uppercase tracking-widest text-white">Discord OAuth Config</h3>
        </div>
        <div className="space-y-3">
          {[
            { label: "Callback URL", value: "https://antitradehub.shop/auth/callback" },
            { label: "Scopes", value: "identify, email, guilds.join" },
            { label: "Auth Flow", value: "Authorization Code Grant" },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between p-3.5 bg-white/2 border border-white/5 rounded-xl">
              <span className="text-[9px] font-black uppercase tracking-widest text-zinc-600">{item.label}</span>
              <span className="text-[10px] font-black text-zinc-300 font-mono">{item.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 p-4 bg-amber-500/6 border border-amber-500/20 rounded-xl">
          <div className="flex items-start gap-3">
            <Icon icon="solar:danger-bold" className="text-amber-400 text-base shrink-0 mt-0.5" />
            <p className="text-[10px] font-bold text-amber-400/80">
              Make sure your Discord app&apos;s OAuth2 redirect URL is set to exactly <code className="font-black">https://antitradehub.shop/auth/callback</code> in the Discord Developer Portal.
            </p>
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="grid sm:grid-cols-2 gap-4">
        {[
          { label: "Discord Developer Portal", href: "https://discord.com/developers/applications", icon: "simple-icons:discord", desc: "Manage OAuth2, Bot settings" },
          { label: "Supabase Dashboard", href: "https://supabase.com/dashboard", icon: "simple-icons:supabase", desc: "Database, Storage, Auth" },
          { label: "Vercel Dashboard", href: "https://vercel.com/dashboard", icon: "simple-icons:vercel", desc: "Deployments, Env Variables" },
          { label: "Stripe Dashboard", href: "https://dashboard.stripe.com", icon: "simple-icons:stripe", desc: "Payments, Webhooks" },
        ].map(link => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-5 bg-white/3 border border-white/8 rounded-2xl hover:border-white/15 hover:bg-white/5 transition-all group"
          >
            <Icon icon={link.icon} className="text-2xl text-zinc-500 group-hover:text-white transition-colors shrink-0" />
            <div>
              <p className="text-xs font-black text-white group-hover:text-[#BAFF66] transition-colors">{link.label}</p>
              <p className="text-[9px] font-bold text-zinc-600 mt-0.5">{link.desc}</p>
            </div>
            <Icon icon="solar:arrow-right-up-bold" className="text-zinc-700 group-hover:text-zinc-400 ml-auto transition-colors" />
          </a>
        ))}
      </div>
    </div>
  );
}

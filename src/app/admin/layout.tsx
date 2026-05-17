import { ReactNode } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();

  if (!session) redirect("/login");

  const supabase = await createClient();

  // Double check admin role by discord_id
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("discord_id", session.id)
    .maybeSingle();

  const adminIds = (process.env.ADMIN_IDS || "").split(",").map(id => id.trim());
  const isAdmin = profile?.role === "admin" || 
                  session.email === process.env.ADMIN_EMAIL ||
                  adminIds.includes(session.id);

  if (!isAdmin) redirect("/");


  return (
    <div className="flex min-h-screen bg-black relative overflow-hidden">
       {/* Background Atmosphere */}
       <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />
       <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#BAFF66]/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Sidebar */}
      <aside className="w-72 premium-glass bg-black/40 border-r border-white/10 p-8 flex flex-col relative z-20">
        <div className="mb-16">
          <Link href="/admin" className="group flex items-center gap-3">
             <div className="w-10 h-10 premium-glass bg-[#BAFF66]/10 border border-[#BAFF66]/30 rounded-xl flex items-center justify-center neon-glow group-hover:scale-110 transition-transform">
                <Icon icon="solar:shield-star-bold" className="text-[#BAFF66] text-2xl" />
             </div>
             <span className="text-xl font-black tracking-tighter uppercase text-white">
               <span className="text-[#BAFF66]">ANTI</span> OPS
             </span>
          </Link>
        </div>

        <nav className="space-y-2 flex-1">
          {[
            { label: "Overview", href: "/admin", icon: "solar:widget-bold" },
            { label: "Products", href: "/admin/products", icon: "solar:box-bold" },
            { label: "Categories", href: "/admin/categories", icon: "solar:folder-with-files-bold" },
            { label: "Orders", href: "/admin/orders", icon: "solar:bill-list-bold" },
            { label: "Customers", href: "/admin/customers", icon: "solar:users-group-rounded-bold" },
            { label: "Tokens", href: "/admin/tokens", icon: "solar:key-bold" },
          ].map((item) => (
            <Link 
              key={item.label}
              href={item.href} 
              className="flex items-center gap-4 px-4 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest text-zinc-500 hover:text-[#BAFF66] hover:bg-[#BAFF66]/5 border border-transparent hover:border-[#BAFF66]/20 transition-all group"
            >
              <Icon icon={item.icon} className="text-xl group-hover:scale-110 transition-transform" /> 
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="pt-8 mt-8 border-t border-white/5">
          <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-xl font-black uppercase text-[10px] text-zinc-600 hover:text-white hover:bg-white/5 transition-all">
            <Icon icon="solar:logout-2-bold" className="text-lg" /> Exit Operations
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-y-auto relative z-10">
        {children}
      </main>

      {/* Decorative scanline */}
      <div className="absolute inset-0 pointer-events-none bg-scanline opacity-[0.01]" />
    </div>
  );
}

import { ReactNode } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  // Double check admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/");

  return (
    <div className="flex min-h-screen bg-[#f3f4f6]">
      {/* Sidebar */}
      <aside className="w-64 bg-black text-white p-6 flex flex-col border-r-4 border-black">
        <div className="mb-12">
          <Link href="/admin" className="text-2xl font-black tracking-tighter uppercase flex items-center gap-2">
            <span className="text-[#B9FF66]">ANTI</span> ADMIN
          </Link>
        </div>

        <nav className="space-y-4 flex-1">
          <Link href="/admin" className="flex items-center gap-3 font-black uppercase text-sm hover:text-[#B9FF66] transition-colors">
            <Icon icon="solar:widget-bold" className="text-xl" /> Dashboard
          </Link>
          <Link href="/admin/products" className="flex items-center gap-3 font-black uppercase text-sm hover:text-[#B9FF66] transition-colors">
            <Icon icon="solar:box-bold" className="text-xl" /> Products
          </Link>
          <Link href="/admin/categories" className="flex items-center gap-3 font-black uppercase text-sm hover:text-[#B9FF66] transition-colors">
            <Icon icon="solar:folder-bold" className="text-xl" /> Categories
          </Link>
          <Link href="/admin/orders" className="flex items-center gap-3 font-black uppercase text-sm hover:text-[#B9FF66] transition-colors">
            <Icon icon="solar:bill-list-bold" className="text-xl" /> Orders
          </Link>
          <Link href="/admin/inventory" className="flex items-center gap-3 font-black uppercase text-sm hover:text-[#B9FF66] transition-colors">
            <Icon icon="solar:delivery-bold" className="text-xl" /> Inventory
          </Link>
        </nav>

        <div className="pt-8 border-t border-white/10">
          <Link href="/" className="flex items-center gap-3 font-black uppercase text-xs text-zinc-500 hover:text-white transition-colors">
            <Icon icon="solar:home-bold" /> Exit Admin
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

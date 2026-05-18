import { getSession } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminLayoutClient from "@/components/admin/AdminLayoutClient";
import { ReactNode } from "react";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("discord_id", session.id)
    .maybeSingle();

  const adminIds = (process.env.ADMIN_IDS || "").split(",").map(id => id.trim());
  const isAdmin =
    profile?.role === "admin" ||
    session.email === process.env.ADMIN_EMAIL ||
    adminIds.includes(session.id);

  if (!isAdmin) redirect("/");

  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}

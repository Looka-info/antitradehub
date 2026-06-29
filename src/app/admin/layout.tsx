import { getAdminSession } from "@/lib/admin";
import { redirect } from "next/navigation";
import AdminLayoutClient from "@/components/admin/AdminLayoutClient";
import { ReactNode } from "react";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect("/login");

  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}

import { getSession } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import DownloadsClient from "@/components/DownloadsClient";

export default async function DownloadsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const supabase = createAdminClient();

  // Fetch orders matching this user's authenticated email and are paid
  const { data: userOrders } = await supabase
    .from("orders")
    .select("id")
    .eq("status", "paid")
    .or(`customer_email.eq.${session.email},user_id.eq.${session.id}`);

  const orderIds = userOrders?.map((o) => o.id) || [];

  let purchasedProducts: any[] = [];

  if (orderIds.length > 0) {
    const { data: items } = await supabase
      .from("order_items")
      .select("*, products(*)")
      .in("order_id", orderIds)
      .order("created_at", { ascending: false });

    purchasedProducts =
      items?.map((item) => ({
        ...item.products,
        purchasedAt: item.created_at,
        licenseTier: item.license_tier,
        downloadUrl: item.download_url,
      })) || [];
  }

  return <DownloadsClient initialProducts={purchasedProducts} />;
}

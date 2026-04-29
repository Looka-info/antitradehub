import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DownloadsClient from "@/components/DownloadsClient";

export default async function DownloadsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    // For now, allow guest viewing or redirect to login
    // redirect("/auth/login");
  }

  // Fetch actual purchased products from order_items
  const { data: items } = await supabase
    .from('order_items')
    .select('*, products(*)')
    .order('created_at', { ascending: false });

  const purchasedProducts = items?.map(item => ({
    ...item.products,
    purchasedAt: item.created_at,
    licenseTier: item.license_tier,
    downloadUrl: item.download_url
  })) || [];

  return <DownloadsClient initialProducts={purchasedProducts} />;
}

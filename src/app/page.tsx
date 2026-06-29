import HeroConfigurator from "../components/HeroConfigurator";
import BrowseCategoriesWithTrending from "../components/BrowseCategoriesWithTrending";
import HowItWorks from "../components/HowItWorks";
import WallOfLove from "../components/WallOfLove";
import InteractiveDashboard from "../components/InteractiveDashboard";
import NewsletterCTA from "../components/NewsletterCTA";
import Marquee from "../components/Marquee";
import { getProducts, getTopSellers, getLicenseStats, getRecentOrders, getTestimonials, getCategories } from "../lib/data";
import { createAdminClient } from "../lib/supabase/admin";

export default function Home() {
  return (
    <div className="bg-transparent">
      {/* 1. Hero */}
      <ServerHero />

      {/* 1.5 Marquee divider - adds energy */}
      <Marquee />

      {/* 2. Browse Categories + Trending Products */}
      <ServerBrowseCategories />

      {/* 3. How It Works */}
      <HowItWorks />

      {/* 4. Interactive Dashboard (Live Stats Footer) */}
      <ServerInteractiveDashboard />

      {/* 5. Wall of Love (Testimonials) */}
      <ServerWallOfLove />

      {/* 6. Newsletter / CTA Section */}
      <NewsletterCTA />
    </div>
  );
}

// Sub-components to handle async data in Server Components
async function ServerHero() {
  const products = await getProducts({ featured: true, limit: 10 });
  return <HeroConfigurator initialProducts={products} />;
}

async function ServerBrowseCategories() {
  const products = await getProducts({ trending: true });
  const categories = await getCategories();
  return <BrowseCategoriesWithTrending initialProducts={products} initialCategories={categories} />;
}

async function ServerInteractiveDashboard() {
  let totalSales = 0;
  let liveCreators = 0;
  let trendingName = "No sales yet";

  try {
    const supabase = createAdminClient();

    const { data: salesData } = await supabase.from("orders").select("total_amount");
    totalSales = salesData?.reduce((acc, curr) => acc + (curr.total_amount ? Number(curr.total_amount) : 0), 0) || 0;

    const { count: creatorsCount } = await supabase.from("profiles").select("*", { count: "exact", head: true });
    liveCreators = creatorsCount || 0;

    const { data: trendingData } = await supabase.from("products").select("name").eq("trending", true).limit(1).maybeSingle();
    trendingName = trendingData?.name || trendingName;
  } catch {
    // Build and local preview can run without Supabase service credentials.
  }

  const [topSellers, licenseStats, recentOrders] = await Promise.all([
    getTopSellers(),
    getLicenseStats(),
    getRecentOrders()
  ]);

  return (
    <InteractiveDashboard
      initialTopSellers={topSellers}
      initialLicenseStats={licenseStats}
      initialRecentOrders={recentOrders}
      initialSalesTotal={totalSales}
      initialLiveCreators={liveCreators}
      initialTrendingName={trendingName}
    />
  );
}

async function ServerWallOfLove() {
  const testimonials = await getTestimonials(true);
  return <WallOfLove initialTestimonials={testimonials} />;
}

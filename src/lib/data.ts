import { createClient } from './supabase/server';
import { createAdminClient } from './supabase/admin';
import { DigitalProduct, Category, Testimonial, OrderSummary, LicenseStat } from "../types";

const fallbackCategories: Category[] = [
  { id: 1, slug: "streaming", name: "Streaming", icon: "solar:video-library-bold-duotone" },
  { id: 2, slug: "ai-tools", name: "AI Tools", icon: "solar:magic-stick-3-bold-duotone" },
  { id: 3, slug: "design", name: "Design", icon: "solar:palet-bold-duotone" },
  { id: 4, slug: "discord", name: "Discord", icon: "solar:chat-round-dots-bold-duotone" },
];

const fallbackProducts: DigitalProduct[] = [
  {
    id: "fallback-netflix-premium",
    slug: "netflix-premium",
    name: "Netflix Premium",
    tagline: "4K Ultra HD + HDR",
    description: "Enjoy unlimited movies and TV shows on your phone, tablet, laptop, and TV.",
    price: 14.99,
    originalPrice: 19.99,
    category: "streaming",
    format: ["Account"],
    thumbnail: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=800&q=80",
    fileSize: "N/A",
    features: ["4K Ultra HD", "4 Screens", "Download available"],
    trending: true,
    featured: true,
    rating: 4.9,
    salesCount: 0,
    stockType: "unlimited",
    stockQuantity: -1,
  },
  {
    id: "fallback-canva-pro",
    slug: "canva-pro",
    name: "Canva Pro",
    tagline: "Design anything, anywhere.",
    description: "Unlock premium templates, images, and tools to create professional designs with ease.",
    price: 9.99,
    originalPrice: 12.99,
    category: "design",
    format: ["Invite Link"],
    thumbnail: "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&q=80",
    fileSize: "N/A",
    features: ["Premium Templates", "Brand Kit", "Background Remover"],
    trending: true,
    featured: true,
    rating: 4.8,
    salesCount: 0,
    stockType: "unlimited",
    stockQuantity: -1,
  },
  {
    id: "fallback-midjourney-pro",
    slug: "midjourney-pro",
    name: "Midjourney Pro",
    tagline: "AI Image Generation",
    description: "Create AI art with fast generation, commercial usage, and private mode.",
    price: 29.99,
    originalPrice: 39.99,
    category: "ai-tools",
    format: ["Account Access"],
    thumbnail: "https://images.unsplash.com/photo-1675271591211-126ad94e495d?w=800&q=80",
    fileSize: "N/A",
    features: ["Fast Generation", "Commercial License", "Private Mode"],
    trending: true,
    featured: false,
    rating: 5,
    salesCount: 0,
    stockType: "limited",
    stockQuantity: 50,
  },
  {
    id: "fallback-discord-nitro",
    slug: "discord-nitro",
    name: "Discord Nitro",
    tagline: "Power up your Discord",
    description: "Get premium Discord features like custom emojis, bigger uploads, and HD video.",
    price: 9.99,
    category: "discord",
    format: ["Gift Link"],
    thumbnail: "https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=800&q=80",
    fileSize: "N/A",
    features: ["Custom Emojis", "2 Boosts", "HD Video"],
    trending: false,
    featured: true,
    rating: 4.7,
    salesCount: 0,
    stockType: "unlimited",
    stockQuantity: -1,
  },
];

const fallbackTestimonials: Testimonial[] = [
  {
    id: 1,
    name: "Alex Rivera",
    handle: "@arivera_design",
    avatarUrl: "https://i.pravatar.cc/150?u=a042581f4e29026024d",
    quote: "Grabbed the Canva Pro sub. Instant delivery, no fuss.",
    rating: 5,
    productName: "Canva Pro",
    featured: true,
  },
  {
    id: 2,
    name: "Sarah Chen",
    handle: "@schen_codes",
    avatarUrl: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
    quote: "Finally a marketplace that actually feels fast and reliable.",
    rating: 5,
    productName: "Midjourney Pro",
    featured: true,
  },
];

async function getPublicSupabaseClient() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  try {
    return await createClient();
  } catch (error: any) {
    if (error && (error.digest === "DYNAMIC_SERVER_USAGE" || error.message?.includes("Dynamic server usage"))) {
      throw error;
    }
    console.warn("Supabase public client unavailable, using fallback data:", error);
    return null;
  }
}

function filterFallbackProducts(options?: {
  category?: string;
  trending?: boolean;
  featured?: boolean;
  limit?: number;
}) {
  let products = [...fallbackProducts];

  if (options?.category) {
    products = products.filter((p) => p.category === options.category);
  }
  if (options?.trending !== undefined) {
    products = products.filter((p) => p.trending === options.trending);
  }
  if (options?.featured !== undefined) {
    products = products.filter((p) => p.featured === options.featured);
  }
  if (options?.limit) {
    products = products.slice(0, options.limit);
  }

  return products;
}

export async function getProducts(options?: {
  category?: string;
  trending?: boolean;
  featured?: boolean;
  limit?: number;
}): Promise<DigitalProduct[]> {
  const supabase = await getPublicSupabaseClient();
  if (!supabase) return filterFallbackProducts(options);
  
  let query = supabase
    .from('products')
    .select(
      options?.category
        ? `*, categories!inner(slug, name)`
        : `*, categories(slug, name)`
    );

  if (options?.category) {
    query = query.eq('categories.slug', options.category);
  }
  if (options?.trending !== undefined) {
    query = query.eq('trending', options.trending);
  }
  if (options?.featured !== undefined) {
    query = query.eq('featured', options.featured);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.warn('Supabase error fetching products:', error);
    return [];
  }

  return (data || []).map(p => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    price: Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : undefined,
    category: p.categories?.slug || 'uncategorized',
    format: p.format,
    thumbnail: p.thumbnail_url,
    fileSize: p.file_size,
    features: p.features,
    trending: p.trending,
    featured: p.featured,
    rating: p.rating,
    salesCount: p.sales_count,
    stockType: p.stock_type,
    stockQuantity: p.stock_quantity
  }));
}

export async function getProductBySlug(slug: string): Promise<DigitalProduct | null> {
  const supabase = await getPublicSupabaseClient();
  if (!supabase) {
    return fallbackProducts.find((product) => product.slug === slug) || null;
  }
  
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      categories (
        slug,
        name
      )
    `)
    .eq('slug', slug)
    .single();

  if (error || !data) {
    console.warn('Supabase error fetching product:', slug, error);
    return null;
  }

  return {
    id: data.id,
    slug: data.slug,
    name: data.name,
    tagline: data.tagline,
    description: data.description,
    price: Number(data.price),
    originalPrice: data.original_price ? Number(data.original_price) : undefined,
    category: data.categories?.slug || 'uncategorized',
    format: data.format,
    thumbnail: data.thumbnail_url,
    fileSize: data.file_size,
    features: data.features,
    trending: data.trending,
    featured: data.featured,
    rating: data.rating,
    salesCount: data.sales_count,
    stockType: data.stock_type,
    stockQuantity: data.stock_quantity
  };
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await getPublicSupabaseClient();
  if (!supabase) return fallbackCategories;
  
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true);

  if (error) {
    console.warn('Supabase error fetching categories:', error);
    return [];
  }

  return data || [];
}

export async function getTopSellers(): Promise<DigitalProduct[]> {
  const supabase = await getPublicSupabaseClient();
  if (!supabase) {
    return [...fallbackProducts]
      .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
      .slice(0, 4);
  }
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories(slug, name)`)
    .order('sales_count', { ascending: false })
    .limit(4);

  if (error) {
    console.warn('Supabase error fetching top sellers:', error);
    return [];
  }

  return (data || []).map(p => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    price: Number(p.price),
    category: p.categories?.slug || 'uncategorized',
    format: p.format,
    thumbnail: p.thumbnail_url,
    fileSize: p.file_size,
    features: p.features,
    rating: p.rating,
    salesCount: p.sales_count
  }));
}

export async function getLicenseStats(): Promise<LicenseStat[]> {
  let supabase;
  try {
    supabase = createAdminClient();
  } catch {
    return [];
  }
  
  // Since we can't easily group by in Supabase client without RPC,
  // and dashboard is an admin route, fetching all items is ok for now.
  // In production with many rows, create an RPC function.
  const { data, error } = await supabase
    .from('order_items')
    .select('license_tier');

  if (error) {
    console.warn('Supabase offline, license stats unavailable');
    return [];
  }

  const counts: Record<string, number> = {};
  (data || []).forEach(item => {
    counts[item.license_tier] = (counts[item.license_tier] || 0) + 1;
  });

  return Object.entries(counts).map(([licenseTier, count]) => ({
    licenseTier,
    count
  }));
}

export async function getRecentOrders(): Promise<OrderSummary[]> {
  let supabase;
  try {
    supabase = createAdminClient();
  } catch {
    return [];
  }
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      customer_email,
      total_amount,
      status,
      created_at,
      order_items (
        products (name)
      )
    `)
    .order('created_at', { ascending: false })
    .limit(5);

  if (error) {
    console.warn('Supabase offline, recent orders unavailable');
    return [];
  }

  return (data || []).map((o: any) => {
    const productNames = o.order_items
      ?.map((oi: any) => oi.products?.name)
      .filter(Boolean) || [];

    return {
      id: o.id,
      customerEmail: o.customer_email,
      totalAmount: Number(o.total_amount),
      status: o.status,
      createdAt: o.created_at,
      productNames
    };
  });
}

export async function getTestimonials(featuredOnly = false): Promise<Testimonial[]> {
  const supabase = await getPublicSupabaseClient();
  if (!supabase) {
    return featuredOnly
      ? fallbackTestimonials.filter((testimonial) => testimonial.featured)
      : fallbackTestimonials;
  }
  let query = supabase.from('testimonials').select('*');
  
  if (featuredOnly) {
    query = query.eq('featured', true);
  }
  
  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.warn('Supabase error fetching testimonials:', error);
    return [];
  }

  return (data || []).map(t => ({
    id: t.id,
    name: t.name,
    handle: t.handle,
    avatarUrl: t.avatar_url,
    quote: t.quote,
    rating: t.rating,
    productName: t.product_name,
    featured: t.featured
  }));
}

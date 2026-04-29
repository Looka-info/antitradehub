import { createClient } from './supabase/server';
import { DigitalProduct, Category, Testimonial, OrderSummary, LicenseStat } from "../types";

export async function getProducts(options?: {
  category?: string;
  trending?: boolean;
  featured?: boolean;
  limit?: number;
}): Promise<DigitalProduct[]> {
  const supabase = await createClient();
  
  let query = supabase
    .from('products')
    .select(`
      *,
      categories (
        slug,
        name
      )
    `);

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
    console.error('Error fetching products:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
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
  const supabase = await createClient();
  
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
    console.error('Error fetching product:', error);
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
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true);

  if (error) {
    console.error('Error fetching categories:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
    return [];
  }

  return data || [];
}

export async function getTopSellers(): Promise<DigitalProduct[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories(slug, name)`)
    .order('sales_count', { ascending: false })
    .limit(4);

  if (error) {
    console.error('Error fetching top sellers:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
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
  const supabase = await createClient();
  
  // Since we can't easily group by in Supabase client without RPC,
  // and dashboard is an admin route, fetching all items is ok for now.
  // In production with many rows, create an RPC function.
  const { data, error } = await supabase
    .from('order_items')
    .select('license_tier');

  if (error) {
    console.error('Error fetching license stats:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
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
  const supabase = await createClient();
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
    console.error('Error fetching recent orders:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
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
  const supabase = await createClient();
  let query = supabase.from('testimonials').select('*');
  
  if (featuredOnly) {
    query = query.eq('featured', true);
  }
  
  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching testimonials:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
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

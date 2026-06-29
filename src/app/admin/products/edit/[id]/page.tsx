import { getCategories } from "@/lib/data";
import ProductForm from "../../new/ProductForm";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const supabase = createAdminClient();
  const { data: p, error } = await supabase
    .from("products")
    .select(`
      *,
      categories (
        slug,
        name
      )
    `)
    .eq("id", id)
    .single();

  if (error || !p) {
    redirect("/admin/products");
  }

  const categories = await getCategories();

  const product = {
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    price: Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : undefined,
    category: p.categories?.slug || "uncategorized",
    categoryId: p.category_id ? Number(p.category_id) : undefined,
    format: p.format || [],
    thumbnail: p.thumbnail_url || "",
    fileSize: p.file_size || "",
    features: p.features || [],
    trending: p.trending || false,
    featured: p.featured || false,
    rating: p.rating || 0,
    salesCount: p.sales_count || 0,
    stockType: p.stock_type || "unlimited",
    stockQuantity: p.stock_quantity || -1,
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4">
        <a
          href="/admin/products"
          className="w-9 h-9 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-all"
        >
          ←
        </a>
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1">
            Edit <span className="text-[#BAFF66]">Product</span>
          </h1>
          <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">{product.name}</p>
        </div>
      </div>
      <ProductForm categories={categories} initialProduct={product} />
    </div>
  );
}

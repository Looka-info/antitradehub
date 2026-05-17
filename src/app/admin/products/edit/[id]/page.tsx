import { getCategories } from "@/lib/data";
import ProductForm from "../../new/ProductForm";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

interface EditProductPageProps {
  params: {
    id: string;
  };
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const supabase = await createClient();
  const { data: p, error } = await supabase
    .from("products")
    .select(`
      *,
      categories (
        slug,
        name
      )
    `)
    .eq("id", params.id)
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
    <div className="animate-fadeIn">
      <h1 className="text-4xl font-black uppercase tracking-tighter mb-10 text-white">
        Edit Product <span className="text-gradient-accent">Manifest</span>
      </h1>
      <ProductForm categories={categories} initialProduct={product} />
    </div>
  );
}

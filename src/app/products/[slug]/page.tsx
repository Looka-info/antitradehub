import { getProducts, getProductBySlug } from "../../../lib/data";
import { notFound } from "next/navigation";
import ProductDetail from "../../../components/ProductDetail";
import ProductGrid from "../../../components/ProductGrid";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getProducts({ category: product.category, limit: 5 });
  const filteredRelated = relatedProducts.filter(p => p.id !== product.id).slice(0, 4);

  return (
    <div className="bg-[#0a0a0a] min-h-screen py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-6">
        <ProductDetail product={product} />
        
        {filteredRelated.length > 0 && (
          <div className="mt-32">
            <ProductGrid 
              products={filteredRelated} 
              title="More Chaotic Picks" 
            />
          </div>
        )}
      </div>
    </div>
  );
}

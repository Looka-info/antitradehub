import { getProducts, getCategories } from "@/lib/data";
import ProductsClient from "@/components/ProductsClient";

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const products = await getProducts();
  const categories = await getCategories();

  return <ProductsClient products={products} categories={categories} />;
}

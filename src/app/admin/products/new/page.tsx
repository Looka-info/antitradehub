import { getCategories } from "@/lib/data";
import ProductForm from "./ProductForm";

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div>
      <h1 className="text-4xl font-black uppercase tracking-tighter mb-10">Add New Product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}

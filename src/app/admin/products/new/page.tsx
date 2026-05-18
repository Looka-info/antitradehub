import { getCategories } from "@/lib/data";
import ProductForm from "./ProductForm";
import Link from "next/link";
import { Icon } from "@iconify/react";

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/products"
          className="w-9 h-9 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-all"
        >
          <Icon icon="solar:arrow-left-bold" className="text-sm" />
        </Link>
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1">
            New <span className="text-[#BAFF66]">Product</span>
          </h1>
          <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">Create a new listing</p>
        </div>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}

import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import CategoryForm from "../../new/CategoryForm";

interface EditCategoryPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = await params;
  const supabase = createAdminClient();
  const { data: category, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !category) {
    redirect("/admin/categories");
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center gap-4">
        <a
          href="/admin/categories"
          className="w-9 h-9 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-all"
        >
          ←
        </a>
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1">
            Edit <span className="text-[#BAFF66]">Sector</span>
          </h1>
          <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">{category.name}</p>
        </div>
      </div>
      <CategoryForm initialCategory={category} />
    </div>
  );
}

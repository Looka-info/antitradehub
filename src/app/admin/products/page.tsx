import { createClient } from "@/lib/supabase/server";
import { Icon } from "@iconify/react";
import Link from "next/link";

export default async function AdminProductsList() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Products</h1>
        <Link 
          href="/admin/products/new" 
          className="bg-[#B9FF66] border-4 border-black px-6 py-3 rounded-2xl font-black uppercase text-sm brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-2"
        >
          <Icon icon="solar:add-circle-bold" className="text-xl" /> New Product
        </Link>
      </div>

      <div className="bg-white border-4 border-black rounded-[40px] overflow-hidden brutalist-shadow">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-black text-white uppercase text-xs font-black">
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Price</th>
              <th className="px-6 py-4">Stock</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-black/10">
            {products?.map((p) => (
              <tr key={p.id} className="hover:bg-zinc-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={p.thumbnail_url} className="w-10 h-10 border-2 border-black rounded-lg object-cover" />
                    <span className="font-black uppercase text-sm">{p.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-bold text-xs uppercase text-zinc-500">
                  {p.categories?.name}
                </td>
                <td className="px-6 py-4 font-black">${p.price}</td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-black px-2 py-1 rounded-full border-2 border-black ${p.stock_type === 'unlimited' ? 'bg-blue-100' : 'bg-orange-100'}`}>
                    {p.stock_type === 'unlimited' ? '∞' : p.stock_quantity}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {p.trending && <span className="bg-[#B9FF66] text-[8px] font-black px-2 py-0.5 rounded border border-black uppercase mr-1">Trending</span>}
                  {p.featured && <span className="bg-purple-100 text-[8px] font-black px-2 py-0.5 rounded border border-black uppercase">Featured</span>}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/admin/products/edit/${p.id}`} className="p-2 border-2 border-black rounded-lg hover:bg-[#B9FF66] transition-colors">
                      <Icon icon="solar:pen-bold" />
                    </Link>
                    <button className="p-2 border-2 border-black rounded-lg hover:bg-red-500 hover:text-white transition-colors">
                      <Icon icon="solar:trash-bin-trash-bold" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

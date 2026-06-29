import { createAdminClient } from "@/lib/supabase/admin";
import { Icon } from "@iconify/react";
import Link from "next/link";
import DeleteProductButton from "./DeleteProductButton";

export default async function AdminProductsList() {
  const supabase = createAdminClient();

  const [
    { data: products },
    { count: totalCount },
    { count: lowStockCount },
  ] = await Promise.all([
    supabase.from("products").select("*, categories(name)").order("created_at", { ascending: false }),
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("stock_type", "limited").lt("stock_quantity", 10),
  ]);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white leading-none mb-1.5">
            Asset <span className="text-[#BAFF66]">Manifest</span>
          </h1>
          <p className="text-zinc-500 font-bold text-xs tracking-[0.2em] uppercase">
            {totalCount || 0} products &middot; {lowStockCount || 0} low stock
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="bg-[#BAFF66] text-black px-6 py-3 rounded-xl font-black uppercase text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-[0_0_25px_rgba(186,255,102,0.25)] shrink-0"
        >
          <Icon icon="solar:add-circle-bold" className="text-base" /> New Product
        </Link>
      </div>

      {/* Low stock warning */}
      {(lowStockCount || 0) > 0 && (
        <div className="flex items-center gap-3 p-4 bg-red-500/6 border border-red-500/20 rounded-2xl">
          <Icon icon="solar:danger-bold" className="text-red-400 text-lg shrink-0" />
          <p className="text-xs font-black text-red-400">
            {lowStockCount} product{lowStockCount !== 1 ? "s are" : " is"} running low on stock (&lt;10 units).
          </p>
        </div>
      )}

      {/* Table */}
      <div className="bg-white/3 border border-white/8 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/6 bg-white/2">
                {["Product", "Category", "Price", "Stock", "Tags", "Actions"].map(h => (
                  <th
                    key={h}
                    className={`px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600 ${h === "Actions" ? "text-right" : ""}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {products?.map((p) => (
                <tr key={p.id} className="hover:bg-white/2 transition-colors group">
                  {/* Product */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-zinc-900 border border-white/8 rounded-xl overflow-hidden group-hover:border-white/15 transition-colors shrink-0">
                        {p.thumbnail_url
                          ? <img src={p.thumbnail_url} className="w-full h-full object-cover" alt={p.name} />
                          : <div className="w-full h-full flex items-center justify-center text-zinc-700"><Icon icon="solar:image-bold" className="text-lg" /></div>
                        }
                      </div>
                      <div>
                        <p className="text-xs font-black text-white group-hover:text-[#BAFF66] transition-colors">{p.name}</p>
                        <p className="text-[9px] font-bold text-zinc-700 mt-0.5 font-mono">/{p.slug}</p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-4">
                    <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest px-2.5 py-1 bg-white/4 border border-white/6 rounded-lg">
                      {p.categories?.name || "None"}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-black text-white">${p.price}</p>
                      {p.original_price && (
                        <p className="text-[9px] font-bold text-zinc-600 line-through">${p.original_price}</p>
                      )}
                    </div>
                  </td>

                  {/* Stock */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        p.stock_type === "unlimited"
                          ? "bg-blue-400"
                          : (p.stock_quantity || 0) < 10
                          ? "bg-red-400 animate-pulse"
                          : "bg-[#BAFF66]"
                      }`} />
                      <span className="text-[10px] font-black text-zinc-300 uppercase">
                        {p.stock_type === "unlimited" ? "∞ Unlimited" : `${p.stock_quantity} left`}
                      </span>
                    </div>
                  </td>

                  {/* Tags */}
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {p.trending && (
                        <span className="text-[8px] font-black text-[#BAFF66] bg-[#BAFF66]/10 border border-[#BAFF66]/25 px-2 py-0.5 rounded-full uppercase tracking-widest">
                          Trending
                        </span>
                      )}
                      {p.featured && (
                        <span className="text-[8px] font-black text-purple-400 bg-purple-500/10 border border-purple-500/25 px-2 py-0.5 rounded-full uppercase tracking-widest">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/products/${p.slug}`}
                        target="_blank"
                        className="w-8 h-8 bg-white/4 border border-white/8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-blue-400 hover:border-blue-500/30 hover:bg-blue-500/8 transition-all"
                        title="View product"
                      >
                        <Icon icon="solar:eye-bold" className="text-xs" />
                      </Link>
                      <Link
                        href={`/admin/products/edit/${p.id}`}
                        className="w-8 h-8 bg-white/4 border border-white/8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-[#BAFF66] hover:border-[#BAFF66]/30 hover:bg-[#BAFF66]/8 transition-all"
                        title="Edit product"
                      >
                        <Icon icon="solar:pen-bold" className="text-xs" />
                      </Link>
                      <DeleteProductButton productId={p.id} productName={p.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(!products || products.length === 0) && (
          <div className="py-24 text-center">
            <Icon icon="solar:ghost-bold" className="text-6xl text-zinc-800 mx-auto mb-3" />
            <p className="text-zinc-600 font-bold">No products found.</p>
            <Link href="/admin/products/new" className="mt-4 inline-flex items-center gap-2 text-[10px] font-black text-[#BAFF66] uppercase tracking-widest hover:underline">
              <Icon icon="solar:add-circle-bold" /> Add your first product
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

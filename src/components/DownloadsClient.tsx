"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import gsap from "gsap";
import { createClient } from "@/lib/supabase/client";

export default function DownloadsClient({ initialProducts }: { initialProducts: any[] }) {
  const searchParams = useSearchParams();
  const showSuccess = searchParams.get("success") === "true";

  useEffect(() => {
    if (showSuccess) {
      gsap.from(".success-badge", {
        scale: 0,
        rotation: 720,
        duration: 1,
        ease: "back.out(1.7)",
      });
    }
  }, [showSuccess]);

  return (
    <div className="bg-[#0a0a0a] min-h-screen py-24 pt-32 text-white">
      <div className="max-w-7xl mx-auto px-6">
        {showSuccess && (
          <div className="success-badge bg-[#0a0a0a] border border-[#BAFF66] shadow-[0_8px_30px_rgba(186,255,102,0.2)] rounded-[40px] p-12 text-center mb-16 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#BAFF66]/10 to-transparent opacity-50" />
            <Icon icon="solar:check-circle-bold-duotone" className="text-7xl text-[#BAFF66] mx-auto mb-6 relative z-10" />
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4 text-white relative z-10">
              Payment Successful!
            </h1>
            <p className="text-lg font-medium max-w-xl mx-auto text-zinc-400 relative z-10">
              Your assets are ready. We&apos;ve also sent the download links to your email.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between mb-12">
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white">
            Your Library
          </h2>
          <div className="flex-1 h-px bg-[#0a0a0a]/10 mx-8 hidden md:block" />
          <div className="flex gap-4">
            <Link
              href="/products"
              className="bg-[#0a0a0a]/5 text-white border border-white/10 px-6 py-3 rounded-xl font-black text-xs uppercase hover:bg-[#0a0a0a]/5 hover:text-[#BAFF66] transition-all"
            >
              Browse More
            </Link>
            <button
              onClick={async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                window.location.href = "/";
              }}
              className="bg-red-50 text-red-500 border border-red-200 px-6 py-3 rounded-xl font-black text-xs uppercase hover:bg-red-500 hover:text-white transition-all"
            >
              Logout
            </button>
          </div>
        </div>

        {initialProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {initialProducts.map((product) => (
              <div
                key={product.id}
                className="bg-[#0a0a0a] border border-white/10 shadow-sm rounded-3xl p-6 flex flex-col gap-6 group hover:border-[#BAFF66] hover:shadow-[0_8px_30px_rgba(186,255,102,0.15)] transition-all duration-300"
              >
                <div className="aspect-video bg-[#0a0a0a]/5 border border-white/10 rounded-2xl overflow-hidden relative group/thumb">
                  <img
                    src={product.thumbnail_url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 bg-[#BAFF66] text-black text-[9px] font-black uppercase px-2.5 py-1 rounded-full shadow-sm">
                    {product.license_tier || "Personal"}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-black tracking-tighter uppercase mb-1 text-white">
                    {product.name}
                  </h3>
                  <div className="flex justify-between items-center text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    <span>Purchased: {new Date(product.purchasedAt).toLocaleDateString()}</span>
                    <span>{product.file_size}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button className="w-full bg-[#0a0a0a]/5 text-white py-4 rounded-xl font-black uppercase hover:bg-[#BAFF66] hover:text-white transition-all flex items-center justify-center gap-2">
                    <Icon icon="solar:download-minimalistic-bold" className="text-xl" />
                    Download Files
                  </button>
                  <div className="flex gap-2">
                    <button className="flex-1 bg-[#111] border border-white/10 py-3 rounded-xl font-bold text-[10px] uppercase text-zinc-500 hover:bg-[#0a0a0a]/5 hover:text-[#BAFF66] transition-all">
                      License PDF
                    </button>
                    <button className="flex-1 bg-[#111] border border-white/10 py-3 rounded-xl font-bold text-[10px] uppercase text-zinc-500 hover:bg-[#0a0a0a]/5 hover:text-[#BAFF66] transition-all">
                      Invoice
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-20 text-center relative overflow-hidden shadow-sm">
            <div className="absolute inset-0 bg-grid-pattern opacity-50" />
            <Icon icon="solar:ghost-bold-duotone" className="text-7xl text-zinc-200 mx-auto mb-6 relative z-10" />
            <h3 className="text-2xl font-black uppercase mb-3 text-white relative z-10">
              Your library is empty
            </h3>
            <p className="text-zinc-500 font-medium mb-8 relative z-10">
              You haven&apos;t added any assets to your collection yet.
            </p>
            <Link
              href="/products"
              className="inline-block bg-[#BAFF66] text-black px-8 py-4 rounded-2xl font-black text-lg uppercase hover:bg-[#0a0a0a]/5 hover:text-white transition-all relative z-10 shadow-sm"
            >
              Browse Marketplace
            </Link>
          </div>
        )}

        <div className="mt-16 p-10 bg-[#111] border border-white/10 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h3 className="text-2xl font-black uppercase mb-3 text-white">Need Help?</h3>
            <p className="text-base font-medium text-zinc-500">
              Encountering issues with your downloads? Our support team is here to help you get back to creating.
            </p>
          </div>
          <Link href="/support" className="bg-[#0a0a0a] border border-white/10 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase hover:border-black hover:bg-[#0a0a0a]/5 hover:text-white transition-all">
            Support Center
          </Link>
        </div>
      </div>
    </div>
  );
}

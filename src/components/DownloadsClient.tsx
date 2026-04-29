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
        ease: "back.out(1.7)"
      });
    }
  }, [showSuccess]);

  return (
    <div className="bg-[#f3f4f6] min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-6">
        {showSuccess && (
          <div className="success-badge bg-[#B9FF66] border-4 border-black rounded-[40px] p-12 text-center mb-16 brutalist-shadow relative overflow-hidden">
            <Icon icon="solar:check-circle-bold-duotone" className="text-8xl text-black mx-auto mb-6" />
            <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter mb-4">Payment Successful!</h1>
            <p className="text-xl font-bold max-w-xl mx-auto">Your assets are ready. We've also sent the download links to your email.</p>
          </div>
        )}

        <div className="flex items-center justify-between mb-12">
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">Your Library</h2>
          <div className="flex-1 h-1 bg-black rounded-full mx-8 hidden md:block" />
          <div className="flex gap-4">
            <Link href="/products" className="bg-white border-2 border-black px-6 py-3 rounded-xl font-black text-sm uppercase hover:bg-zinc-100 transition-colors">
              Browse More
            </Link>
            <button 
              onClick={async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                window.location.href = "/";
              }}
              className="bg-black text-white border-2 border-black px-6 py-3 rounded-xl font-black text-sm uppercase hover:bg-zinc-800 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        {initialProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {initialProducts.map((product) => (
              <div key={product.id} className="bg-white border-4 border-black rounded-[30px] p-6 brutalist-shadow flex flex-col gap-6">
                <div className="aspect-video bg-zinc-100 border-2 border-black rounded-2xl overflow-hidden relative group/thumb">
                  <img src={product.thumbnail_url} alt={product.name} className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-500" />
                  <div className="absolute top-2 right-2 bg-[#B9FF66] text-black text-[10px] font-black uppercase px-2.5 py-1 rounded-full border border-black">
                    {product.license_tier || 'Personal'}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-2xl font-black tracking-tighter uppercase mb-1">{product.name}</h3>
                  <div className="flex justify-between items-center text-xs font-bold text-zinc-400">
                    <span>Purchased: {new Date(product.purchasedAt).toLocaleDateString()}</span>
                    <span>{product.file_size}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button className="w-full bg-[#B9FF66] border-2 border-black py-4 rounded-xl font-black uppercase brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-2">
                    <Icon icon="solar:download-minimalistic-bold" className="text-xl" />
                    Download Files
                  </button>
                  <div className="flex gap-2">
                    <button className="flex-1 bg-zinc-100 border-2 border-black py-3 rounded-xl font-bold text-xs uppercase hover:bg-zinc-200 transition-colors">
                      License PDF
                    </button>
                    <button className="flex-1 bg-zinc-100 border-2 border-black py-3 rounded-xl font-bold text-xs uppercase hover:bg-zinc-200 transition-colors">
                      Invoice
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border-4 border-black rounded-[40px] p-20 text-center brutalist-shadow">
            <Icon icon="solar:ghost-bold-duotone" className="text-8xl text-zinc-300 mx-auto mb-6" />
            <h3 className="text-3xl font-black uppercase mb-4">Your library is empty</h3>
            <p className="text-zinc-500 font-bold mb-8">You haven't added any chaos to your collection yet.</p>
            <Link href="/products" className="inline-block bg-black text-[#B9FF66] px-10 py-4 rounded-2xl font-black text-xl uppercase brutalist-shadow">
              Browse Marketplace
            </Link>
          </div>
        )}

        <div className="mt-20 p-12 bg-black text-white rounded-[40px] border-4 border-black brutalist-shadow flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h3 className="text-3xl font-black uppercase mb-4 text-[#B9FF66]">Need Help?</h3>
            <p className="text-lg font-bold opacity-70">Encountering issues with your downloads? Our chaotic support team is here to help you get back to creating.</p>
          </div>
          <button className="bg-white text-black px-10 py-5 rounded-2xl font-black text-xl uppercase border-4 border-white brutalist-shadow hover:bg-[#B9FF66] hover:border-[#B9FF66] transition-all">
            Support Discord
          </button>
        </div>
      </div>
    </div>
  );
}

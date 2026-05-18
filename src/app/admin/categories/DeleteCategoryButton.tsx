"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function DeleteCategoryButton({ categoryId, categoryName }: { categoryId: number; categoryName: string }) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleDelete = async () => {
    if (!confirming) { setConfirming(true); return; }
    setLoading(true);
    
    // Dissociate products referencing this category first to prevent foreign key errors
    await supabase.from("products").update({ category_id: null }).eq("category_id", categoryId);
    
    const { error } = await supabase.from("categories").delete().eq("id", categoryId);
    if (error) {
      alert(`Error: ${error.message}`);
    } else {
      router.refresh();
    }
    setLoading(true); // set loading to true first to avoid state change after unmount, or just finish
    setLoading(false);
    setConfirming(false);
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      title={confirming ? `Confirm delete "${categoryName}"` : `Delete "${categoryName}"`}
      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all text-xs ${
        confirming
          ? "bg-red-500/20 border border-red-500/40 text-red-400 scale-110"
          : "bg-white/5 border border-white/10 text-zinc-400 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/10"
      }`}
    >
      {loading ? (
        <Icon icon="solar:spinner-bold" className="animate-spin" />
      ) : confirming ? (
        <Icon icon="solar:check-circle-bold" />
      ) : (
        <Icon icon="solar:trash-bin-trash-bold" />
      )}
    </button>
  );
}

"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface DeleteProductButtonProps {
  productId: string;
  productName: string;
}

export default function DeleteProductButton({ productId, productName }: DeleteProductButtonProps) {
  const router = useRouter();
  const supabase = createClient();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (deleting) return;

    const confirmed = confirm(`Are you sure you want to permanently delete "${productName}" from the manifest?`);
    if (!confirmed) return;

    setDeleting(true);

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) {
      alert(`Error deleting product: ${error.message}`);
      setDeleting(false);
    } else {
      router.refresh();
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={deleting}
      className="w-10 h-10 premium-glass bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-red-500 hover:border-red-500/30 hover:bg-red-500/10 transition-all disabled:opacity-50"
      title={`Delete ${productName}`}
    >
      {deleting ? (
        <div className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
      ) : (
        <Icon icon="solar:trash-bin-trash-bold" className="text-lg" />
      )}
    </button>
  );
}

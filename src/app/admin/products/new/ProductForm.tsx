"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { Category, DigitalProduct } from "@/types";
import { SITE_LIMITS } from "@/lib/limits";

interface CropBox { x: number; y: number; w: number; h: number }

function ImageCropModal({
  src,
  onConfirm,
  onCancel,
}: {
  src: string;
  onConfirm: (blob: Blob, previewUrl: string) => void;
  onCancel: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState<CropBox>({ x: 0, y: 0, w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const dragging = useRef<{ type: "move" | "resize"; ox: number; oy: number; initCrop: CropBox } | null>(null);
  const scale = useRef({ x: 1, y: 1 });
  const CANVAS_MAX = 560;

  const draw = useCallback((c: CropBox) => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.clearRect(c.x, c.y, c.w, c.h);
    ctx.drawImage(img, c.x, c.y, c.w, c.h, c.x, c.y, c.w, c.h);
    ctx.strokeStyle = "#BAFF66";
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = "rgba(186,255,102,0.25)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(c.x + (c.w / 3) * i, c.y); ctx.lineTo(c.x + (c.w / 3) * i, c.y + c.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c.x, c.y + (c.h / 3) * i); ctx.lineTo(c.x + c.w, c.y + (c.h / 3) * i); ctx.stroke();
    }
    ctx.fillStyle = "#BAFF66";
    ctx.fillRect(c.x + c.w - 8, c.y + c.h - 8, 16, 16);
  }, []);

  useEffect(() => { draw(crop); }, [crop, draw]);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      const ratio = img.naturalWidth / img.naturalHeight;
      let cw = Math.min(img.naturalWidth, CANVAS_MAX);
      let ch = cw / ratio;
      if (ch > CANVAS_MAX) { ch = CANVAS_MAX; cw = ch * ratio; }
      cw = Math.round(cw); ch = Math.round(ch);
      scale.current = { x: img.naturalWidth / cw, y: img.naturalHeight / ch };
      const canvas = canvasRef.current!;
      canvas.width = cw;
      canvas.height = ch;
      const side = Math.min(cw, ch) * 0.85;
      setCrop({ x: Math.round((cw - side) / 2), y: Math.round((ch - side) / 2), w: Math.round(side), h: Math.round(side) });
      setReady(true);
    };
    img.src = src;
  }, [src]);

  const clampCrop = (c: CropBox, cw: number, ch: number): CropBox => {
    const MIN = 40;
    const w = Math.max(MIN, Math.min(c.w, cw));
    const h = Math.max(MIN, Math.min(c.h, ch));
    return { x: Math.max(0, Math.min(c.x, cw - w)), y: Math.max(0, Math.min(c.y, ch - h)), w, h };
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvasRef.current!.width / rect.width),
      y: (e.clientY - rect.top) * (canvasRef.current!.height / rect.height),
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = getPos(e);
    const H = 16;
    const isHandle = x >= crop.x + crop.w - H && x <= crop.x + crop.w + H && y >= crop.y + crop.h - H && y <= crop.y + crop.h + H;
    dragging.current = { type: isHandle ? "resize" : "move", ox: x, oy: y, initCrop: { ...crop } };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging.current) return;
    const { x, y } = getPos(e);
    const { type, ox, oy, initCrop } = dragging.current;
    const dx = x - ox, dy = y - oy;
    const cw = canvasRef.current!.width, ch = canvasRef.current!.height;
    setCrop(clampCrop(
      type === "move"
        ? { ...initCrop, x: initCrop.x + dx, y: initCrop.y + dy }
        : { ...initCrop, w: initCrop.w + dx, h: initCrop.h + dy },
      cw, ch
    ));
  };

  const onPointerUp = () => { dragging.current = null; };

  const confirm = () => {
    const img = imgRef.current!;
    const sc = scale.current;
    const out = document.createElement("canvas");
    out.width = Math.round(crop.w * sc.x);
    out.height = Math.round(crop.h * sc.y);
    out.getContext("2d")!.drawImage(img, Math.round(crop.x * sc.x), Math.round(crop.y * sc.y), out.width, out.height, 0, 0, out.width, out.height);
    out.toBlob((blob) => { if (blob) onConfirm(blob, URL.createObjectURL(blob)); }, "image/webp", 0.92);
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 w-full max-w-2xl shadow-2xl flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white font-black text-base tracking-tight">Crop Image</p>
            <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-0.5">Drag to move - Corner handle to resize</p>
          </div>
          <button onClick={onCancel} className="w-8 h-8 rounded-xl border border-white/10 flex items-center justify-center text-zinc-500 hover:text-white hover:border-white/30 transition-all">
            <Icon icon="solar:close-bold" />
          </button>
        </div>
        <div className="w-full rounded-2xl overflow-hidden border border-white/8 flex items-center justify-center bg-black" style={{ maxHeight: 480 }}>
          <canvas
            ref={canvasRef}
            className="max-w-full max-h-[460px] object-contain cursor-crosshair select-none"
            style={{ touchAction: "none" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          />
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="px-6 py-3 rounded-xl border border-white/10 text-zinc-400 font-black text-xs uppercase tracking-widest hover:bg-white/5 transition-all">
            Cancel
          </button>
          <button onClick={confirm} disabled={!ready} className="flex-1 bg-[#BAFF66] text-black py-3 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-white transition-all disabled:opacity-40 flex items-center justify-center gap-2">
            <Icon icon="solar:crop-bold" />
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductForm({
  categories,
  initialProduct,
}: {
  categories: Category[];
  initialProduct?: DigitalProduct;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState(initialProduct?.thumbnail || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stockType, setStockType] = useState(initialProduct?.stockType || "unlimited");
  const [categoryId, setCategoryId] = useState<string>(
    initialProduct?.categoryId ? String(initialProduct.categoryId) : categories[0]?.id ? String(categories[0].id) : ""
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCropSrc(URL.createObjectURL(f));
    e.target.value = "";
  };

  const handleCropConfirm = (blob: Blob, url: string) => {
    setCroppedBlob(blob);
    setPreviewUrl(url);
    setCropSrc(null);
  };

  const handleRemoveImage = () => {
    setCroppedBlob(null);
    setPreviewUrl("");
    setCropSrc(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const productData = Object.fromEntries(formData.entries());

    let thumbnail_url = previewUrl;

    if (croppedBlob) {
      const uploadFormData = new FormData();
      uploadFormData.append("file", croppedBlob, "thumbnail.webp");
      try {
        const uploadRes = await fetch("/api/admin/upload", { method: "POST", body: uploadFormData });
        const uploadResult = await uploadRes.json();
        if (!uploadRes.ok) { setError(uploadResult.error || "Image upload failed."); setLoading(false); return; }
        thumbnail_url = uploadResult.url;
      } catch (err: any) {
        setError("Image upload failed: " + (err.message || "Unknown error"));
        setLoading(false);
        return;
      }
    }

    const fieldsToSave = {
      name: productData.name as string,
      slug: (productData.slug as string).trim().toLowerCase().replace(/\s+/g, "-"),
      tagline: productData.tagline as string,
      description: productData.description as string,
      price: Number(productData.price),
      original_price: productData.original_price ? Number(productData.original_price) : null,
      category_id: categoryId ? Number(categoryId) : null,
      stock_type: stockType,
      stock_quantity: stockType === "limited" ? Number(productData.stock_quantity) : -1,
      trending: "trending" in productData,
      featured: "featured" in productData,
      thumbnail_url,
      format: (productData.format as string).split(",").map((s) => s.trim()).filter(Boolean),
      features: (productData.features as string).split(",").map((s) => s.trim()).filter(Boolean),
    };

    const response = await fetch(
      initialProduct ? `/api/admin/products/${initialProduct.id}` : "/api/admin/products",
      { method: initialProduct ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fieldsToSave) }
    );
    const result = await response.json();

    if (!response.ok) {
      setError(result.error || `Limit reached: cannot add more than ${SITE_LIMITS.MAX_PRODUCTS} products.`);
      setLoading(false);
    } else {
      setSuccess(true);
      setTimeout(() => { router.push("/admin/products"); router.refresh(); }, 800);
    }
  };

  const inputClass = "w-full bg-black/60 border border-white/10 px-5 py-3.5 rounded-xl font-bold text-sm text-white focus:outline-none focus:border-[#BAFF66]/50 focus:ring-1 focus:ring-[#BAFF66]/20 transition-all placeholder:text-zinc-700";
  const labelClass = "block text-[9px] font-black uppercase text-zinc-500 tracking-widest mb-2";

  return (
    <>
      {cropSrc && <ImageCropModal src={cropSrc} onConfirm={handleCropConfirm} onCancel={() => setCropSrc(null)} />}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400">
            <Icon icon="solar:danger-bold" className="text-lg shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-3 p-4 bg-[#BAFF66]/10 border border-[#BAFF66]/30 rounded-2xl text-[#BAFF66]">
            <Icon icon="solar:check-circle-bold" className="text-lg shrink-0" />
            <p className="text-sm font-bold">Saved! Redirecting...</p>
          </div>
        )}

        <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
          <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Basic Info</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Product Name *</label>
              <input name="name" defaultValue={initialProduct?.name || ""} required className={inputClass} placeholder="e.g. Netflix Premium" />
            </div>
            <div>
              <label className={labelClass}>Slug (URL) *</label>
              <input name="slug" defaultValue={initialProduct?.slug || ""} required className={inputClass} placeholder="e.g. netflix-premium" />
            </div>
          </div>
          <div>
            <label className={labelClass}>Tagline</label>
            <input name="tagline" defaultValue={initialProduct?.tagline || ""} className={inputClass} placeholder="Short one-line description" />
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea name="description" rows={4} defaultValue={initialProduct?.description || ""} className={inputClass} placeholder="Full product description..." />
          </div>
        </div>

        <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
          <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Pricing and Category</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>Sale Price ($) *</label>
              <input name="price" type="number" step="0.01" min="0" defaultValue={initialProduct?.price || ""} required className={inputClass} placeholder="9.99" />
            </div>
            <div>
              <label className={labelClass}>Original Price ($)</label>
              <input name="original_price" type="number" step="0.01" min="0" defaultValue={initialProduct?.originalPrice || ""} className={inputClass} placeholder="19.99" />
            </div>
            <div>
              <label className={labelClass}>Category *</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className={inputClass + " appearance-none"}>
                {categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)} className="bg-zinc-900 text-white">{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
          <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Inventory</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Stock Type</label>
              <select value={stockType} onChange={(e) => setStockType(e.target.value as "unlimited" | "limited")} className={inputClass + " appearance-none"}>
                <option value="unlimited" className="bg-zinc-900">Unlimited</option>
                <option value="limited" className="bg-zinc-900">Limited</option>
              </select>
            </div>
            {stockType === "limited" && (
              <div>
                <label className={labelClass}>Stock Quantity</label>
                <input name="stock_quantity" type="number" min="0" defaultValue={initialProduct?.stockQuantity ?? 0} className={inputClass} placeholder="50" />
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-5">
          <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Thumbnail</p>
          {previewUrl ? (
            <div className="relative rounded-2xl overflow-hidden border border-white/10" style={{ maxHeight: 240 }}>
              <img src={previewUrl} alt="Thumbnail preview" className="w-full object-cover" style={{ maxHeight: 240 }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-4 flex items-end justify-between">
                <span className="text-[8px] font-black text-white uppercase tracking-widest">Preview</span>
                <div className="flex gap-2">
                  <label className="flex items-center gap-1.5 px-3 py-1.5 bg-black/70 border border-white/20 rounded-lg text-[9px] font-black uppercase text-white tracking-widest cursor-pointer hover:bg-white/10 transition-all">
                    <Icon icon="solar:restart-bold" className="text-xs" />
                    Change
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>
                  <button type="button" onClick={handleRemoveImage} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 border border-red-500/40 rounded-lg text-[9px] font-black uppercase text-red-400 tracking-widest hover:bg-red-500/30 transition-all">
                    <Icon icon="solar:trash-bin-trash-bold" className="text-xs" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-white/10 border-dashed rounded-2xl cursor-pointer bg-black/40 hover:border-[#BAFF66]/50 hover:bg-[#BAFF66]/5 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3 group-hover:border-[#BAFF66]/30 group-hover:bg-[#BAFF66]/10 transition-all">
                <Icon icon="solar:upload-bold" className="text-xl text-zinc-500 group-hover:text-[#BAFF66] transition-colors" />
              </div>
              <p className="text-[10px] font-black uppercase text-zinc-500 group-hover:text-[#BAFF66] tracking-widest transition-colors">Click to upload image</p>
              <p className="text-[9px] text-zinc-700 mt-1 font-bold">PNG, JPG, GIF, WebP</p>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
          )}
        </div>

        <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-6">
          <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Details</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Formats (comma separated)</label>
              <input name="format" defaultValue={initialProduct?.format?.join(", ") || ""} placeholder="Account, License, Key" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Features (comma separated)</label>
              <input name="features" defaultValue={initialProduct?.features?.join(", ") || ""} placeholder="4K, No Ads, Instant Delivery" className={inputClass} />
            </div>
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input type="checkbox" name="trending" defaultChecked={initialProduct?.trending || false} className="sr-only peer" />
                <div className="w-10 h-5 bg-white/10 rounded-full border border-white/15 peer-checked:bg-[#BAFF66]/30 peer-checked:border-[#BAFF66]/50 transition-all" />
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-zinc-600 rounded-full peer-checked:bg-[#BAFF66] peer-checked:translate-x-5 transition-all" />
              </div>
              <span className="text-xs font-black uppercase text-zinc-500 group-hover:text-white transition-colors tracking-widest">Trending</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input type="checkbox" name="featured" defaultChecked={initialProduct?.featured || false} className="sr-only peer" />
                <div className="w-10 h-5 bg-white/10 rounded-full border border-white/15 peer-checked:bg-purple-500/30 peer-checked:border-purple-500/50 transition-all" />
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-zinc-600 rounded-full peer-checked:bg-purple-400 peer-checked:translate-x-5 transition-all" />
              </div>
              <span className="text-xs font-black uppercase text-zinc-500 group-hover:text-white transition-colors tracking-widest">Featured</span>
            </label>
          </div>
        </div>

        <div className="flex gap-4">
          <button type="button" onClick={() => router.push("/admin/products")} className="px-8 py-4 rounded-xl border border-white/10 text-zinc-400 font-black text-xs uppercase tracking-widest hover:bg-white/5 transition-all">
            Cancel
          </button>
          <button type="submit" disabled={loading || success} className="flex-1 bg-[#BAFF66] text-black py-4 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-white transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(186,255,102,0.2)]">
            {loading ? (
              <><Icon icon="solar:spinner-bold" className="animate-spin" /> Saving...</>
            ) : success ? (
              <><Icon icon="solar:check-circle-bold" /> Saved!</>
            ) : initialProduct ? "Update Product" : "Create Product"}
          </button>
        </div>
      </form>
    </>
  );
}
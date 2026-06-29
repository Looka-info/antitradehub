import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/admin";
import { SITE_LIMITS } from "@/lib/limits";
import { createAdminClient } from "@/lib/supabase/admin";

function normalizeProductPayload(payload: any) {
  const stockType = payload.stock_type === "limited" ? "limited" : "unlimited";

  return {
    name: String(payload.name || "").trim(),
    slug: String(payload.slug || "").trim().toLowerCase().replace(/\s+/g, "-"),
    tagline: String(payload.tagline || "").trim(),
    description: String(payload.description || "").trim(),
    price: Number(payload.price),
    original_price:
      payload.original_price === null || payload.original_price === ""
        ? null
        : Number(payload.original_price),
    category_id: payload.category_id ? Number(payload.category_id) : null,
    stock_type: stockType,
    stock_quantity: stockType === "limited" ? Math.max(0, Number(payload.stock_quantity) || 0) : -1,
    trending: Boolean(payload.trending),
    featured: Boolean(payload.featured),
    thumbnail_url: String(payload.thumbnail_url || "").trim(),
    format: Array.isArray(payload.format) ? payload.format : [],
    features: Array.isArray(payload.features) ? payload.features : [],
  };
}

export async function POST(req: Request) {
  try {
    await requireAdminSession();
    const supabase = createAdminClient();
    const fields = normalizeProductPayload(await req.json());

    if (!fields.name || !fields.slug || !Number.isFinite(fields.price)) {
      return NextResponse.json({ error: "Name, slug, and price are required." }, { status: 400 });
    }

    const { count } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true });

    if ((count || 0) >= SITE_LIMITS.MAX_PRODUCTS) {
      return NextResponse.json(
        { error: `Limit reached: cannot add more than ${SITE_LIMITS.MAX_PRODUCTS} products.` },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from("products")
      .insert(fields)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ product: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to create product." }, { status: 500 });
  }
}

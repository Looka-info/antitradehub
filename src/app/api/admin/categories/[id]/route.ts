import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

function normalizeCategoryPayload(payload: any) {
  return {
    name: String(payload.name || "").trim(),
    slug: String(payload.slug || "").trim().toLowerCase().replace(/\s+/g, "-"),
    icon: String(payload.icon || "solar:folder-bold").trim(),
    color: String(payload.color || "#BAFF66").trim(),
    is_active: payload.is_active !== false,
  };
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const fields = normalizeCategoryPayload(await req.json());

    if (!fields.name || !fields.slug) {
      return NextResponse.json({ error: "Name and slug are required." }, { status: 400 });
    }

    const { data, error } = await createAdminClient()
      .from("categories")
      .update(fields)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ category: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to update category." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const supabase = createAdminClient();

    await supabase.from("products").update({ category_id: null }).eq("category_id", id);
    const { error } = await supabase.from("categories").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to delete category." }, { status: 500 });
  }
}

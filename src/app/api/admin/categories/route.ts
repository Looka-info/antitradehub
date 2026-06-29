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

export async function POST(req: Request) {
  try {
    await requireAdminSession();
    const fields = normalizeCategoryPayload(await req.json());

    if (!fields.name || !fields.slug) {
      return NextResponse.json({ error: "Name and slug are required." }, { status: 400 });
    }

    const { data, error } = await createAdminClient()
      .from("categories")
      .insert(fields)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ category: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to create category." }, { status: 500 });
  }
}

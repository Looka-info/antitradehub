import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const VALID_STATUSES = new Set([
  "pending",
  "paid",
  "shipped",
  "delivered",
  "refunded",
  "cancelled",
  "failed",
]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const { status } = await req.json();

    if (!VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }

    const { data, error } = await createAdminClient()
      .from("orders")
      .update({ status })
      .eq("id", id)
      .select("id, status")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ order: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to update order." }, { status: 500 });
  }
}

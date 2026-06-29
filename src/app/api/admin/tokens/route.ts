import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    await requireAdminSession();
    const payload = await req.json();
    const token = String(payload.token || "").trim();
    const guildId = payload.guild_id ? String(payload.guild_id).trim() : null;

    if (!token) {
      return NextResponse.json({ error: "Token is required." }, { status: 400 });
    }

    const { data, error } = await createAdminClient()
      .from("server_boost_tokens")
      .insert([{ token, guild_id: guildId, status: "available" }])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ token: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to add token." }, { status: 500 });
  }
}

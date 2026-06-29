import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    await requireAdminSession();
    const payload = await req.json();
    const rawTokens: string[] = payload.tokens || [];
    const guildId: string | null = payload.guild_id ? String(payload.guild_id).trim() : null;

    const tokens = [...new Set(rawTokens.map((t: string) => t.trim()).filter(Boolean))];

    if (tokens.length === 0) {
      return NextResponse.json({ error: "No valid tokens provided." }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Fetch existing tokens to deduplicate
    const { data: existing } = await supabase
      .from("server_boost_tokens")
      .select("token")
      .in("token", tokens);

    const existingSet = new Set((existing || []).map((r: any) => r.token));
    const newTokens = tokens.filter((t) => !existingSet.has(t));

    if (newTokens.length === 0) {
      return NextResponse.json({
        inserted: 0,
        skipped: tokens.length,
        message: "All tokens already exist in the database.",
      });
    }

    const insertData = newTokens.map((t) => ({
      token: t,
      guild_id: guildId,
      status: "available",
    }));

    const { data, error } = await supabase
      .from("server_boost_tokens")
      .insert(insertData)
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      inserted: data?.length || 0,
      skipped: tokens.length - (data?.length || 0),
      tokens: data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Bulk upload failed." },
      { status: 500 }
    );
  }
}

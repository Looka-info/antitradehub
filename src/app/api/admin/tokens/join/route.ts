import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const DISCORD_HEADERS = (token: string) => ({
  Authorization: token,
  "Content-Type": "application/json",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "X-Super-Properties": Buffer.from(
    JSON.stringify({ os: "Windows", browser: "Chrome", device: "" })
  ).toString("base64"),
});

export async function POST(req: Request) {
  try {
    await requireAdminSession();
    const payload = await req.json();
    const inviteCode = String(payload.invite_code || "")
      .replace(/https?:\/\//g, "")
      .replace("discord.gg/", "")
      .split("/")
      .filter(Boolean)
      .pop() || "";
    const guildId: string | null = payload.guild_id ? String(payload.guild_id).trim() : null;

    if (!inviteCode) {
      return NextResponse.json({ error: "Invite code is required." }, { status: 400 });
    }

    const supabase = createAdminClient();
    const query = supabase
      .from("server_boost_tokens")
      .select("id, token")
      .eq("status", "available");

    if (guildId) query.eq("guild_id", guildId);

    const { data: tokens, error: dbError } = await query;

    if (dbError || !tokens || tokens.length === 0) {
      return NextResponse.json({ error: "No available tokens found." }, { status: 404 });
    }

    let joined = 0;
    let failed = 0;

    for (const t of tokens) {
      try {
        await fetch(`https://discord.com/api/v9/invites/${inviteCode}`, {
          method: "POST",
          headers: DISCORD_HEADERS(t.token) as any,
          body: "{}",
        });
        joined++;
      } catch {
        // Check if already in server from response   count as joined
        failed++;
      }
      await new Promise((r) => setTimeout(r, 1200));
    }

    return NextResponse.json({ joined, failed, total: tokens.length });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Join operation failed." },
      { status: 500 }
    );
  }
}

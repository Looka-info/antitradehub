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

async function discordFetch(url: string, options: RequestInit) {
  const res = await fetch(url, options);
  const text = await res.text();
  let data: any = {};
  try { data = JSON.parse(text); } catch {}
  return { ok: res.ok, status: res.status, data };
}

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
    const targetGuildId = String(payload.guild_id || "").trim();

    if (!inviteCode || !targetGuildId) {
      return NextResponse.json(
        { error: "invite_code and guild_id are required." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data: tokens, error: dbError } = await supabase
      .from("server_boost_tokens")
      .select("id, token")
      .eq("status", "available")
      .eq("guild_id", targetGuildId);

    if (dbError || !tokens || tokens.length === 0) {
      // Try without guild_id filter as fallback
      const { data: fallbackTokens, error: fallbackError } = await supabase
        .from("server_boost_tokens")
        .select("id, token")
        .eq("status", "available");

      if (fallbackError || !fallbackTokens || fallbackTokens.length === 0) {
        return NextResponse.json({ error: "No available tokens found." }, { status: 404 });
      }

      return runBoost(fallbackTokens, inviteCode, targetGuildId);
    }

    return runBoost(tokens, inviteCode, targetGuildId);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Boost operation failed." },
      { status: 500 }
    );
  }
}

async function runBoost(
  tokens: { id: string; token: string }[],
  inviteCode: string,
  targetGuildId: string
) {
  let boosted = 0;
  let failed = 0;

  for (const t of tokens) {
    try {
      // Step 1: Join the server
      const joinRes = await discordFetch(
        `https://discord.com/api/v9/invites/${inviteCode}`,
        { method: "POST", headers: DISCORD_HEADERS(t.token) as any, body: "{}" }
      );

      if (!joinRes.ok && joinRes.status !== 400) {
        // 400 can be "already joined"   allow it through
        failed++;
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }

      await new Promise((r) => setTimeout(r, 1500));

      // Step 2: Fetch boost slots
      const slotsRes = await discordFetch(
        "https://discord.com/api/v9/users/@me/premium/subscription-slots",
        { method: "GET", headers: DISCORD_HEADERS(t.token) as any }
      );

      if (!slotsRes.ok || !Array.isArray(slotsRes.data)) {
        failed++;
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }

      const availableSlots = slotsRes.data.filter(
        (s: any) => !s.premium_guild_subscription
      );

      if (availableSlots.length === 0) {
        failed++;
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }

      // Step 3: Apply boosts
      const boostRes = await discordFetch(
        `https://discord.com/api/v9/guilds/${targetGuildId}/premium-subscriptions`,
        {
          method: "PUT",
          headers: DISCORD_HEADERS(t.token) as any,
          body: JSON.stringify({
            user_premium_guild_subscription_slot_ids: availableSlots.map(
              (s: any) => s.id
            ),
          }),
        }
      );

      if (boostRes.ok) {
        boosted += availableSlots.length;
      } else {
        failed++;
      }
    } catch {
      failed++;
    }

    await new Promise((r) => setTimeout(r, 3000));
  }

  return NextResponse.json({ boosted, failed, total: tokens.length });
}

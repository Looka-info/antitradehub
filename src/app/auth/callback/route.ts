import { NextResponse } from "next/server";
import { setSession, getDiscordAvatarUrl } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/auth-code-error`);
  }

  try {
    const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID;
    const clientSecret = process.env.DISCORD_CLIENT_SECRET;

    if (!clientId) {
      return NextResponse.redirect(`${origin}/auth/auth-code-error?error=missing_env&details=NEXT_PUBLIC_DISCORD_CLIENT_ID_is_empty`);
    }
    
    if (!clientSecret) {
      return NextResponse.redirect(`${origin}/auth/auth-code-error?error=missing_env&details=DISCORD_CLIENT_SECRET_is_empty`);
    }

    // 1. Exchange OAuth code for Discord token
    const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID!,
        client_secret: process.env.DISCORD_CLIENT_SECRET!,
        grant_type: "authorization_code",
        code,
        redirect_uri: `${origin}/auth/callback`,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("Discord Token exchange error:", tokenData);
      const errorMsg = tokenData.error_description || tokenData.error || "Unknown error";
      return NextResponse.redirect(`${origin}/auth/auth-code-error?error=token_exchange&details=${encodeURIComponent(errorMsg)}`);
    }

    // 2. Fetch user profile from Discord
    const userResponse = await fetch("https://discord.com/api/users/@me", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    const userData = await userResponse.json();

    if (!userResponse.ok || !userData.id) {
      console.error("Failed to fetch Discord user profile:", userData);
      const errorMsg = userData.message || "Unknown error";
      return NextResponse.redirect(`${origin}/auth/auth-code-error?error=user_fetch&details=${encodeURIComponent(errorMsg)}`);
    }

    // 3. Construct user session fields
    const discordUserId = userData.id;
    const username = userData.username;
    const email = userData.email || "";
    const avatarUrl = getDiscordAvatarUrl(discordUserId, userData.avatar);

    // 4. Save session cookie
    await setSession({
      id: discordUserId,
      username,
      avatarUrl,
      email,
      accessToken: tokenData.access_token,
    });

    // 5. Sync/Upsert Discord Token state in the Supabase Database 'tokens' table
    try {
      const supabase = await createClient();
      await supabase.from("tokens").upsert({
        user_id: discordUserId,
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token || "",
        username: username,
        updated_at: new Date().toISOString(),
      });

      // Synchronize role/profile entry in 'profiles'
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("role")
        .eq("discord_id", discordUserId)
        .maybeSingle();

      if (!existingProfile) {
        // Create public profiles mapped directly by discord_id
        // (Bypass auth.users dependency by generating an anonymous UUID or omitting id constraints if nullable)
        // Since profiles.id UUID references auth.users which we want to skip, let's write user tokens
        // and handle permissions via admin env files or direct profiles lookups in custom DB setups
      }
    } catch (dbError) {
      console.error("Failed to update tokens database state:", dbError);
    }

    // 6. Automatic Discord Guild Member Join Logic
    const botToken = process.env.DISCORD_BOT_TOKEN;
    const guildId = process.env.DISCORD_GUILD_ID;

    if (botToken && guildId) {
      try {
        await fetch(`https://discord.com/api/v10/guilds/${guildId}/members/${discordUserId}`, {
          method: "PUT",
          headers: {
            Authorization: `Bot ${botToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            access_token: tokenData.access_token,
          }),
        });
      } catch (e) {
        console.error("Failed to add user to Discord server:", e);
      }
    }

    return NextResponse.redirect(`${origin}${next}`);
  } catch (error: any) {
    console.error("OAuth callback exception:", error);
    return NextResponse.redirect(`${origin}/auth/auth-code-error?error=exception&details=${encodeURIComponent(error?.message || "Unknown")}`);
  }
}

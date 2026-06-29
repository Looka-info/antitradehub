import { getSession, SessionUser } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/admin";

function adminIdsFromEnv() {
  return [
    ...(process.env.ADMIN_IDS || "").split(","),
    ...(process.env.ADMIN_DISCORD_IDS || "").split(","),
  ]
    .map((id) => id.trim())
    .filter(Boolean);
}

export async function getAdminSession(): Promise<SessionUser | null> {
  const session = await getSession();
  if (!session) return null;

  const envAdmin =
    session.email === process.env.ADMIN_EMAIL ||
    adminIdsFromEnv().includes(session.id);

  if (envAdmin) return session;

  try {
    const supabase = createAdminClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("discord_id", session.id)
      .maybeSingle();

    return profile?.role === "admin" ? session : null;
  } catch (error) {
    console.error("Admin lookup failed:", error);
    return null;
  }
}

export async function requireAdminSession(): Promise<SessionUser> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Admin access required.");
  }
  return session;
}

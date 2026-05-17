import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null, isAdmin: false }, { status: 401 });
  }

  // Determine admin privileges via env configuration list
  const adminIdsEnv = process.env.ADMIN_DISCORD_IDS || "";
  const adminIds = adminIdsEnv.split(",").map((id) => id.trim());
  const isAdmin = adminIds.includes(session.id);

  return NextResponse.json({ authenticated: true, user: session, isAdmin });
}

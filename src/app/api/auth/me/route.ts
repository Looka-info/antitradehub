import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getAdminSession } from "@/lib/admin";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null, isAdmin: false }, { status: 401 });
  }

  const isAdmin = Boolean(await getAdminSession());

  return NextResponse.json({ authenticated: true, user: session, isAdmin });
}

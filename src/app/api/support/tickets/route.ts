import { NextResponse } from "next/server";

import { getSession } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const subject = String(payload.subject || "").trim();
    const issue = String(payload.issue || "").trim();
    const orderId = String(payload.order_id || "").trim() || null;
    const session = await getSession();

    if (!subject || !issue) {
      return NextResponse.json({ error: "Subject and issue are required." }, { status: 400 });
    }

    const { error } = await createAdminClient().from("support_tickets").insert([
      {
        subject,
        order_id: orderId,
        issue,
        status: "open",
        customer_email: session?.email || null,
        discord_id: session?.id || null,
      },
    ]);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to create support ticket." }, { status: 500 });
  }
}

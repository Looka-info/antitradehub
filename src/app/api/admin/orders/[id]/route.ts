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

    const supabase = createAdminClient();

    // 1. Get the order metadata and items first
    const { data: order, error: orderLookupError } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", id)
      .maybeSingle();

    if (orderLookupError || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // 2. Perform database update
    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id)
      .select("id, status")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // 3. Fulfill if transitioning to 'paid' (and it wasn't already paid)
    if (status === "paid" && order.status !== "paid") {
      const discordUserId = order.user_id;

      // Decrement stock via RPC
      if (order.order_items && order.order_items.length > 0) {
        await Promise.all(
          order.order_items.map((item: any) =>
            supabase.rpc('decrement_product_stock', {
              prod_id: item.product_id,
              quantity: item.quantity || 1,
            })
          )
        );
      }

      // Discord bot notifications / role assignment
      const botToken = process.env.DISCORD_TOKEN || process.env.DISCORD_BOT_TOKEN;
      const guildId = process.env.DISCORD_GUILD_ID || process.env.GUILD_ID;
      const customerRoleId = process.env.DISCORD_CUSTOMER_ROLE_ID;

      if (botToken) {
        try {
          // Assign "Customer" role
          if (guildId && customerRoleId && discordUserId) {
            await fetch(`https://discord.com/api/v10/guilds/${guildId}/members/${discordUserId}/roles/${customerRoleId}`, {
              method: 'PUT',
              headers: {
                'Authorization': `Bot ${botToken}`,
                'Content-Type': 'application/json',
              },
            });
          }

          // Create DM channel and send confirmation manifest
          if (discordUserId) {
            const dmChannelResponse = await fetch('https://discord.com/api/v10/users/@me/channels', {
              method: 'POST',
              headers: {
                'Authorization': `Bot ${botToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ recipient_id: discordUserId }),
            });
            
            if (dmChannelResponse.ok) {
              const dmChannel = await dmChannelResponse.json();
              if (dmChannel.id) {
                await fetch(`https://discord.com/api/v10/channels/${dmChannel.id}/messages`, {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bot ${botToken}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    embeds: [{
                      title: '📦 Order Manifested!',
                      description: `Greetings. Your loot has been successfully manifested in the Anti Tradehub matrix.\n\n**Order ID:** \`${order.id}\`\n**Amount:** \`$${order.total_amount}\`\n\nYou can access your assets directly in your dashboard.`,
                      color: 0xBAFF66,
                      fields: [
                        { name: 'Status', value: '✅ Confirmed (Manual)', inline: true },
                        { name: 'Delivery', value: '🚀 Instant', inline: true }
                      ],
                      footer: { text: 'Anti Tradehub | Precision Digital Goods' },
                      url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/downloads`
                    }]
                  }),
                });
              }
            }
          }
        } catch (discordError) {
          console.error("Discord manual fulfillment notification error:", discordError);
        }
      }
    }

    return NextResponse.json({ order: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to update order." }, { status: 500 });
  }
}

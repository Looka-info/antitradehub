import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { normalizeLicenseTier } from '@/lib/pricing';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_fallback', {
  apiVersion: '2026-04-22.dahlia',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: Request) {
  if (!webhookSecret || webhookSecret === 'whsec_fallback') {
    console.error('STRIPE_WEBHOOK_SECRET is missing or invalid.');
    return new NextResponse('Webhook configuration error', { status: 500 });
  }

  const body = await req.text();
  const signature = (await headers()).get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  // Handle the event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    
    // Extract metadata
    const userId = session.metadata?.userId;
    const discordUserId = session.metadata?.discordUserId;
    const userEmail = session.customer_details?.email;
    
    if (!userId || !userEmail || !discordUserId) {
        console.error('Missing userId, userEmail, or discordUserId in session metadata');
        return new NextResponse('Missing metadata', { status: 400 });
    }

    const supabase = createAdminClient();

    if (session.payment_intent) {
      const { data: existingOrder } = await supabase
        .from('orders')
        .select('id')
        .eq('payment_intent_id', session.payment_intent as string)
        .maybeSingle();

      if (existingOrder) {
        return new NextResponse(null, { status: 200 });
      }
    }

    // 1. Create the Order
    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
            user_id: discordUserId,
            customer_email: userEmail,
            total_amount: (session.amount_total || 0) / 100,
            status: 'paid',
            payment_intent_id: session.payment_intent as string,
        })
        .select()
        .single();

    if (orderError) {
        console.error('Error creating order:', orderError);
        return new NextResponse('Database Error', { status: 500 });
    }

    // 2. Fetch line items and create order_items
    const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
        limit: 100,
        expand: ['data.price.product'],
    });
    
    const orderItems = lineItems.data.map((item) => {
        const stripeProduct = item.price?.product;
        const product =
            typeof stripeProduct === 'object' && stripeProduct && !('deleted' in stripeProduct)
                ? stripeProduct
                : null;
        const internalProductId = product?.metadata.productId;

        return {
            order_id: order.id,
            product_id: internalProductId,
            license_tier: normalizeLicenseTier(product?.metadata.licenseTier),
            quantity: item.quantity || 1,
            price_paid: (item.amount_total || 0) / 100,
            download_url: `${process.env.NEXT_PUBLIC_SITE_URL}/downloads`,
        };
    }).filter((item) => Boolean(item.product_id));

    if (orderItems.length > 0) {
        const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItems);

        if (itemsError) {
            console.error('Error creating order items:', itemsError);
        }

        await Promise.all(
            orderItems.map((item) =>
                supabase.rpc('decrement_product_stock', {
                    prod_id: item.product_id,
                    quantity: item.quantity,
                })
            )
        );
    }

    // 3. Discord Bot Integration
    if (process.env.DISCORD_BOT_TOKEN) {
        try {
            // Assign "Customer" role (if guild ID and role ID are provided)
            if (process.env.DISCORD_GUILD_ID && process.env.DISCORD_CUSTOMER_ROLE_ID) {
                await fetch(`https://discord.com/api/v10/guilds/${process.env.DISCORD_GUILD_ID}/members/${discordUserId}/roles/${process.env.DISCORD_CUSTOMER_ROLE_ID}`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bot ${process.env.DISCORD_BOT_TOKEN}`,
                        'Content-Type': 'application/json',
                    },
                });
            }

            // Create DM channel
            const dmChannelResponse = await fetch('https://discord.com/api/v10/users/@me/channels', {
                method: 'POST',
                headers: {
                    'Authorization': `Bot ${process.env.DISCORD_BOT_TOKEN}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ recipient_id: discordUserId }),
            });
            const dmChannel = await dmChannelResponse.json();

            if (dmChannel.id) {
                // Send DM
                await fetch(`https://discord.com/api/v10/channels/${dmChannel.id}/messages`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bot ${process.env.DISCORD_BOT_TOKEN}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        embeds: [{
                            title: '📦 Order Manifested!',
                            description: `Greetings. Your loot has been successfully manifested in the Anti Tradehub matrix.\n\n**Order ID:** \`${order.id}\`\n**Amount Paid:** \`$${order.total_amount}\`\n\nYou can access your assets directly in your dashboard.`,
                            color: 0xBAFF66,
                            fields: [
                                { name: 'Status', value: '✅ Confirmed', inline: true },
                                { name: 'Delivery', value: '🚀 Instant', inline: true }
                            ],
                            footer: { text: 'Anti Tradehub | Precision Digital Goods' },
                            url: `${process.env.NEXT_PUBLIC_SITE_URL}/downloads`
                        }]
                    }),
                });
            }
        } catch (discordError) {
            console.error('Discord Notification Error:', discordError);
        }
    }
  }

  return new NextResponse(null, { status: 200 });
}

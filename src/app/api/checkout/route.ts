import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { calculateLicensePrice, normalizeLicenseTier } from '@/lib/pricing';

type CheckoutCartItem = {
  product?: {
    id?: string;
  };
  quantity?: number;
  licenseTier?: string;
};

export async function POST(req: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized. Please login first.' }, { status: 401 });
    }

    const { cart } = (await req.json()) as { cart?: CheckoutCartItem[] };

    if (!Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const productIds = [
      ...new Set(
        cart
          .map((item) => item.product?.id)
          .filter((id): id is string => Boolean(id))
      ),
    ];

    if (productIds.length === 0) {
      return NextResponse.json({ error: 'Cart has no valid products' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data: products, error } = await supabase
      .from('products')
      .select('id, slug, name, description, price, thumbnail_url, stock_type, stock_quantity')
      .in('id', productIds);

    if (error) {
      console.error('Checkout product lookup failed:', error);
      return NextResponse.json({ error: 'Unable to validate cart' }, { status: 500 });
    }

    const productMap = new Map((products || []).map((product) => [product.id, product]));

    let totalPrice = 0;
    const resolvedItems = [];

    for (const item of cart) {
      const productId = item.product?.id;
      if (!productId) {
        return NextResponse.json({ error: 'Cart contains an invalid product' }, { status: 400 });
      }

      const product = productMap.get(productId);
      if (!product) {
        return NextResponse.json({ error: 'A product in your cart no longer exists' }, { status: 400 });
      }

      const quantity = Math.max(1, Math.min(Number(item.quantity) || 1, 99));
      const licenseTier = normalizeLicenseTier(item.licenseTier);
      const unitPrice = calculateLicensePrice(Number(product.price), licenseTier);

      if (product.stock_type === 'limited' && Number(product.stock_quantity) < quantity) {
        return NextResponse.json({ error: `${product.name} is out of stock` }, { status: 409 });
      }

      totalPrice += unitPrice * quantity;
      resolvedItems.push({
        product_id: product.id,
        licenseTier,
        quantity,
        unitPrice,
      });


    }

    // 1. Create pending order in database
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: session.id,
        customer_email: session.email,
        total_amount: totalPrice,
        status: 'pending',
        payment_intent_id: '',
      })
      .select()
      .single();

    if (orderError) {
      console.error('Error creating pending order:', orderError);
      return NextResponse.json({ error: 'Failed to create order record' }, { status: 500 });
    }

    // 2. Create pending order items
    const orderItems = resolvedItems.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      license_tier: item.licenseTier,
      quantity: item.quantity,
      price_paid: item.unitPrice * item.quantity,
      download_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/downloads`,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      console.error('Error creating order items:', itemsError);
    }

    // 3. Compose Discord Welcome Embed Items List
    const itemsListText = resolvedItems.map((item) => {
      const product = productMap.get(item.product_id);
      return `• **${product?.name || 'Unknown Product'}** (${item.licenseTier.toUpperCase()} License) x${item.quantity} - $${(item.unitPrice * item.quantity).toFixed(2)}`;
    }).join('\n');

    // 4. Create Support Ticket Channel on Discord Server
    const botToken = process.env.DISCORD_TOKEN || process.env.DISCORD_BOT_TOKEN;
    const guildId = process.env.DISCORD_GUILD_ID || process.env.GUILD_ID;

    if (!botToken || !guildId) {
      console.error('Discord configuration missing in checkout:', { botToken: !!botToken, guildId: !!guildId });
      return NextResponse.json({ error: 'Checkout ticket system is currently misconfigured.' }, { status: 500 });
    }

    const permissionOverwrites = [
      {
        id: guildId, // @everyone role ID
        type: 0, // role
        allow: '0',
        deny: '1024', // VIEW_CHANNEL
      },
      {
        id: session.id, // User ID (Discord ID)
        type: 1, // member
        allow: '68608', // VIEW_CHANNEL | SEND_MESSAGES | READ_MESSAGE_HISTORY
        deny: '0',
      },
    ];

    const discordChannelResponse = await fetch(`https://discord.com/api/v10/guilds/${guildId}/channels`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${botToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: `ticket-${session.username.toLowerCase()}-${order.id.slice(0, 4)}`,
        type: 0, // Text Channel
        permission_overwrites: permissionOverwrites,
        topic: `Order ticket for ${session.username} - Order ID: ${order.id}`,
      }),
    });

    if (!discordChannelResponse.ok) {
      const errText = await discordChannelResponse.text();
      console.error('Failed to create Discord ticket channel:', errText);
      return NextResponse.json({ error: 'Failed to create support ticket in Discord.' }, { status: 500 });
    }

    const discordChannel = await discordChannelResponse.json();
    const channelId = discordChannel.id;

    // Send Welcome Message Embed to Discord Ticket
    const embed = {
      title: "🎟️ Order Purchase Ticket",
      description: `Greetings <@${session.id}>!\n\nYour purchase ticket has been successfully initialized. Our staff will assist you in completing your transaction shortly.`,
      color: 0xBAFF66,
      fields: [
        { name: "Order ID", value: `\`${order.id}\``, inline: true },
        { name: "User", value: `${session.username} (<@${session.id}>)`, inline: true },
        { name: "Total Amount", value: `**$${totalPrice.toFixed(2)}**`, inline: true },
        { name: "Requested Items", value: itemsListText, inline: false },
        { name: "Next Steps", value: "Please specify your preferred payment method (e.g., Credit Card/Stripe, Crypto, PayPal) here in this channel. Our staff will provide details and activate your digital assets once payment is verified.", inline: false }
      ],
      footer: { text: "Anti Tradehub | Precision Digital Goods" },
    };

    const discordMessageResponse = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${botToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: `<@${session.id}> Your purchase ticket is ready.`,
        embeds: [embed],
      }),
    });

    if (!discordMessageResponse.ok) {
      console.error('Failed to send welcome message to Discord ticket:', await discordMessageResponse.text());
    }

    // 5. Create ticket log in support_tickets table
    const { error: ticketError } = await supabase
      .from('support_tickets')
      .insert({
        subject: `Order Purchase - ${order.id.slice(0, 8)}`,
        order_id: order.id,
        issue: `Items to purchase:\n${itemsListText}`,
        status: 'open',
        customer_email: session.email,
        discord_id: session.id,
      });

    if (ticketError) {
      console.error('Failed to insert support ticket log:', ticketError);
    }

    const redirectUrl = `https://discord.com/channels/${guildId}/${channelId}`;
    return NextResponse.json({ url: redirectUrl });
  } catch (error: any) {
    console.error('Checkout Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';

const md5 = (str: string) => crypto.createHash('md5').update(str).digest('hex');

export async function POST(req: Request) {
  try {
    const bodyText = await req.text();
    const params = new URLSearchParams(bodyText);

    const merchant_id = params.get('merchant_id') || '';
    const transaction_id = params.get('transaction_id') || '';
    const mb_transaction_id = params.get('mb_transaction_id') || '';
    const mb_amount = params.get('mb_amount') || '';
    const mb_currency = params.get('mb_currency') || '';
    const status = params.get('status') || '';
    const md5sig = params.get('md5sig') || '';

    // Validate signature
    const secretWord = process.env.SKRILL_SECRET_WORD || '';
    const secretWordMd5Upper = md5(secretWord).toUpperCase();

    // Formula: merchant_id + transaction_id + UPPERCASE_MD5_OF_SECRET_WORD + mb_amount + mb_currency + status
    const concatString = merchant_id + transaction_id + secretWordMd5Upper + mb_amount + mb_currency + status;
    const calculatedSig = md5(concatString).toUpperCase();

    if (!md5sig || calculatedSig !== md5sig.toUpperCase()) {
      console.error('Skrill IPN signature verification failed.', {
        received: md5sig,
        calculated: calculatedSig,
        concatString,
      });
      return new NextResponse('Invalid signature', { status: 400 });
    }

    // Verify merchant ID if configured
    const configuredMerchantId = process.env.SKRILL_MERCHANT_ID;
    if (configuredMerchantId && merchant_id !== configuredMerchantId) {
      console.warn('Skrill IPN merchant_id mismatch.', {
        received: merchant_id,
        configured: configuredMerchantId,
      });
    }

    const supabase = createAdminClient();

    // Fetch the pending order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', transaction_id)
      .maybeSingle();

    if (orderError || !order) {
      console.error('Order not found for transaction:', transaction_id);
      return new NextResponse('Order not found', { status: 404 });
    }

    // Handle payment processed success (status 2)
    if (status === '2') {
      if (order.status === 'paid') {
        // Idempotency: order is already fulfilled
        return new NextResponse('OK', { status: 200 });
      }

      // Update the Order status to 'paid' and set payment_intent_id
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          status: 'paid',
          payment_intent_id: mb_transaction_id,
        })
        .eq('id', transaction_id);

      if (updateError) {
        console.error('Error updating order to paid:', updateError);
        return new NextResponse('Database Error', { status: 500 });
      }

      // Fetch order items to decrement stock
      const { data: orderItems } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', transaction_id);

      if (orderItems && orderItems.length > 0) {
        await Promise.all(
          orderItems.map((item) =>
            supabase.rpc('decrement_product_stock', {
              prod_id: item.product_id,
              quantity: item.quantity || 1,
            })
          )
        );
      }

      // Discord Bot Integration (Identical to Stripe notification)
      if (process.env.DISCORD_BOT_TOKEN) {
        try {
          const discordUserId = order.user_id;

          // Assign "Customer" role (if guild ID and role ID are provided)
          if (process.env.DISCORD_GUILD_ID && process.env.DISCORD_CUSTOMER_ROLE_ID && discordUserId) {
            await fetch(`https://discord.com/api/v10/guilds/${process.env.DISCORD_GUILD_ID}/members/${discordUserId}/roles/${process.env.DISCORD_CUSTOMER_ROLE_ID}`, {
              method: 'PUT',
              headers: {
                'Authorization': `Bot ${process.env.DISCORD_BOT_TOKEN}`,
                'Content-Type': 'application/json',
              },
            });
          }

          // Create DM channel
          if (discordUserId) {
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
                      { name: 'Status', value: '✅ Confirmed (Skrill)', inline: true },
                      { name: 'Delivery', value: '🚀 Instant', inline: true }
                    ],
                    footer: { text: 'Anti Tradehub | Precision Digital Goods' },
                    url: `${process.env.NEXT_PUBLIC_SITE_URL}/downloads`
                  }]
                }),
              });
            }
          }
        } catch (discordError) {
          console.error('Discord Notification Error:', discordError);
        }
      }
    } else if (status === '-2') {
      // Failed payment
      await supabase
        .from('orders')
        .update({ status: 'failed' })
        .eq('id', transaction_id);
    } else if (status === '-1') {
      // Charged back / Cancelled
      await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', transaction_id);
    }

    return new NextResponse('OK', { status: 200 });
  } catch (error: any) {
    console.error('Skrill Webhook Error:', error);
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 500 });
  }
}

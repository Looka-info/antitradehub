import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getSession } from '@/lib/session';
import { createAdminClient } from '@/lib/supabase/admin';
import { calculateLicensePrice, normalizeLicenseTier } from '@/lib/pricing';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey || stripeSecretKey === 'sk_test_fallback') {
  console.warn('STRIPE_SECRET_KEY is missing or invalid. Set it in your environment variables.');
}

const stripe = new Stripe(stripeSecretKey || 'sk_test_fallback', {
  apiVersion: '2026-04-22.dahlia',
});

type CheckoutSessionCreateParams = NonNullable<Parameters<typeof stripe.checkout.sessions.create>[0]>;
type CheckoutLineItem = NonNullable<CheckoutSessionCreateParams['line_items']>[number];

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

    const { cart, paymentMethod = 'stripe' } = (await req.json()) as { cart?: CheckoutCartItem[]; paymentMethod?: 'stripe' | 'skrill' };

    if (paymentMethod === 'stripe') {
      if (!stripeSecretKey || stripeSecretKey === 'sk_test_fallback') {
        return NextResponse.json({ error: 'Checkout is currently disabled (missing Stripe configuration).' }, { status: 500 });
      }
    } else if (paymentMethod === 'skrill') {
      if (!process.env.SKRILL_MERCHANT_EMAIL) {
        return NextResponse.json({ error: 'Checkout is currently disabled (missing Skrill configuration).' }, { status: 500 });
      }
    }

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
    const lineItems: CheckoutLineItem[] = [];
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

      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${product.name} - ${licenseTier.toUpperCase()} License`,
            description: product.description || undefined,
            images: product.thumbnail_url ? [product.thumbnail_url] : [],
            metadata: {
              productId: product.id,
              licenseTier,
              slug: product.slug,
              basePrice: String(product.price),
            },
          },
          unit_amount: Math.round(unitPrice * 100),
        },
        quantity,
      });
    }

    if (paymentMethod === 'stripe') {
      const stripeSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/downloads?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout?canceled=true`,
        metadata: {
          userId: session.id,
          discordUserId: session.id,
          productIds: productIds.join(','),
        },
        customer_email: session.email,
      });

      return NextResponse.json({ sessionId: stripeSession.id, url: stripeSession.url });
    } else {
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

      // 3. Initiate Skrill Session
      const params = new URLSearchParams();
      params.append('pay_to_email', process.env.SKRILL_MERCHANT_EMAIL || '');
      params.append('recipient_description', 'Anti Tradehub');
      params.append('transaction_id', order.id);
      params.append('return_url', `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/downloads?success=true`);
      params.append('cancel_url', `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout?canceled=true`);
      params.append('status_url', `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/webhooks/skrill`);
      params.append('amount', String(totalPrice.toFixed(2)));
      params.append('currency', 'USD');
      params.append('language', 'EN');
      params.append('prepare_only', '1');
      params.append('detail1_description', 'Anti Tradehub Digital Goods');

      const skrillResponse = await fetch('https://pay.skrill.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      const sid = await skrillResponse.text();

      if (!skrillResponse.ok || !sid || sid.includes('<') || sid.length < 15 || sid.length > 50) {
        console.error('Skrill session creation failed. Status:', skrillResponse.status, 'Response:', sid);
        return NextResponse.json({ error: 'Failed to create Skrill payment session' }, { status: 500 });
      }

      return NextResponse.json({ sessionId: sid, url: `https://pay.skrill.com?sid=${sid}` });
    }
  } catch (error: any) {
    console.error('Checkout Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

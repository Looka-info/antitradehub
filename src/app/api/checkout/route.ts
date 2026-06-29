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
    if (!stripeSecretKey || stripeSecretKey === 'sk_test_fallback') {
      return NextResponse.json({ error: 'Checkout is currently disabled (missing Stripe configuration).' }, { status: 500 });
    }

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
    const lineItems: CheckoutLineItem[] = [];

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
  } catch (error: any) {
    console.error('Stripe Checkout Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

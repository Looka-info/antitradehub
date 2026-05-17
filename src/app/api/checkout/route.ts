import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getSession } from '@/lib/session';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_fallback', {
  apiVersion: '2026-04-22.dahlia',
});

export async function POST(req: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized. Please login first.' }, { status: 401 });
    }

    const { cart } = await req.json();

    if (!cart || cart.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // Get Discord user details
    const discordUserId = session.id;

    // Create Stripe checkout session
    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: cart.map((item: any) => {
        let multiplier = 1;
        if (item.licenseTier === "commercial") multiplier = 2;
        if (item.licenseTier === "extended") multiplier = 5;

        return {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${item.product.name} - ${item.licenseTier.toUpperCase()} License`,
              description: item.product.description,
              images: item.product.image ? [item.product.image] : [],
            },
            unit_amount: Math.round(item.product.price * multiplier * 100), // in cents
          },
          quantity: 1,
        };
      }),
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/downloads?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/checkout?canceled=true`,
      metadata: {
        userId: session.id,
        discordUserId: discordUserId,
        productIds: cart.map((item: any) => item.product.id).join(','),
      },
      customer_email: session.email,
    });

    return NextResponse.json({ sessionId: stripeSession.id, url: stripeSession.url });
  } catch (error: any) {
    console.error('Stripe Checkout Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

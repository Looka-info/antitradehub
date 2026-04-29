"use server";

import { createClient } from "@/lib/supabase/server";
import { CartItem } from "@/types";
import { redirect } from "next/navigation";

export async function processCheckout(cart: CartItem[], email: string) {
  const supabase = await createClient();

  // 1. Calculate Total
  const totalAmount = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  // 2. Validate Stock & Create Order (Transaction-like)
  // We'll use a single order creation and then call the RPC for stock decrement
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      customer_email: email,
      total_amount: totalAmount,
      status: 'paid', // Simulating successful payment
    })
    .select()
    .single();

  if (orderError) throw new Error(orderError.message);

  // 3. Process Items & Update Stock
  for (const item of cart) {
    // Call the RPC function we created in SQL
    const { error: stockError } = await supabase.rpc('decrement_product_stock', {
      prod_id: item.product.id,
      quantity: item.quantity
    });

    if (stockError) {
      console.error(`Stock update failed for ${item.product.id}:`, stockError);
      // In a real app, we might handle rollbacks here
    }

    // Create Order Item
    await supabase.from('order_items').insert({
      order_id: order.id,
      product_id: item.product.id,
      license_tier: item.licenseTier,
      price_paid: item.product.price,
      download_url: `https://sociospark.com/downloads/${order.id}/${item.product.id}` // Placeholder
    });
  }

  return { success: true, orderId: order.id };
}

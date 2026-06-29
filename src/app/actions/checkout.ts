"use server";

import { CartItem } from "@/types";

export async function processCheckout(cart: CartItem[], email: string) {
  void cart;
  void email;
  throw new Error("Direct checkout is disabled. Use the Stripe checkout API route.");
}

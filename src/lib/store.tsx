"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { DigitalProduct, CartItem, LicenseTier } from "../types";
import { toast } from "sonner";

export type CurrencyCode = "USD" | "EUR" | "GBP" | "PKR" | "INR";

export const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  PKR: 278.5,
  INR: 83.3,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  PKR: "Rs",
  INR: "₹",
};

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: DigitalProduct, licenseTier: LicenseTier) => void;
  removeFromCart: (productId: string) => void;
  updateLicenseTier: (productId: string, tier: LicenseTier) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getItemCount: () => number;
  wishlist: DigitalProduct[];
  toggleWishlist: (product: DigitalProduct) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (usdPrice: number) => string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<DigitalProduct[]>([]);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");

  useEffect(() => {
    const savedCurrency = localStorage.getItem("anti-tradehub-currency");
    if (savedCurrency && savedCurrency in EXCHANGE_RATES) {
      setCurrency(savedCurrency as CurrencyCode);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("anti-tradehub-currency", currency);
  }, [currency]);

  const formatPrice = useCallback((usdPrice: number) => {
    const rate = EXCHANGE_RATES[currency];
    const converted = usdPrice * rate;
    
    // Formatting tweaks: no decimals for large numbers (PKR/INR)
    if (currency === "PKR" || currency === "INR") {
      return `${CURRENCY_SYMBOLS[currency]} ${converted.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    }
    return `${CURRENCY_SYMBOLS[currency]}${converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }, [currency]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("anti-tradehub-cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart from localStorage", e);
      }
    }
  }, []);

  // Save cart to localStorage on change
  useEffect(() => {
    localStorage.setItem("anti-tradehub-cart", JSON.stringify(cart));
  }, [cart]);

  // Load wishlist from localStorage on mount
  useEffect(() => {
    const savedWishlist = localStorage.getItem("anti-tradehub-wishlist");
    if (savedWishlist) {
      try {
        setWishlist(JSON.parse(savedWishlist));
      } catch (e) {
        console.error("Failed to parse wishlist from localStorage", e);
      }
    }
  }, []);

  // Save wishlist to localStorage on change
  useEffect(() => {
    localStorage.setItem("anti-tradehub-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = (product: DigitalProduct, licenseTier: LicenseTier) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        toast.success(`Updated ${product.name} license to ${licenseTier}`);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, licenseTier } : item
        );
      }
      toast.success(`Added ${product.name} to Loot`);
      return [...prev, { product, quantity: 1, licenseTier }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const item = prev.find((i) => i.product.id === productId);
      if (item) toast.info(`Removed ${item.product.name} from Loot`);
      return prev.filter((i) => i.product.id !== productId);
    });
  };

  const updateLicenseTier = (productId: string, tier: LicenseTier) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, licenseTier: tier } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      // In a real app, license tier would change the price
      let multiplier = 1;
      if (item.licenseTier === "commercial") multiplier = 2;
      if (item.licenseTier === "extended") multiplier = 5;
      return total + item.product.price * multiplier;
    }, 0);
  };

  const getItemCount = () => cart.length;

  const toggleWishlist = (product: DigitalProduct) => {
    setWishlist((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) {
        toast.info(`Removed ${product.name} from Wishlist`);
        return prev.filter((p) => p.id !== product.id);
      }
      toast.success(`Added ${product.name} to Wishlist`);
      return [...prev, product];
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((p) => p.id === productId);
  };

  const clearWishlist = () => setWishlist([]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateLicenseTier,
        clearCart,
        getCartTotal,
        getItemCount,
        wishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
        currency,
        setCurrency,
        formatPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

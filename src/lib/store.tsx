"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { DigitalProduct, CartItem, LicenseTier } from "../types";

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
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<DigitalProduct[]>([]);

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
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, licenseTier } : item
        );
      }
      return [...prev, { product, quantity: 1, licenseTier }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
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
        return prev.filter((p) => p.id !== product.id);
      }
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

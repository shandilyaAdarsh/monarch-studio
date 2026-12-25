"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useMonarchStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = 40000; // $400

export default function CartDrawer() {
  const isCartOpen = useMonarchStore((s) => s.isCartOpen);
  const setCartOpen = useMonarchStore((s) => s.setCartOpen);
  const cart = useMonarchStore((s) => s.cart);
  const updateQuantity = useMonarchStore((s) => s.updateQuantity);
  const removeFromCart = useMonarchStore((s) => s.removeFromCart);

  const subtotal = cart.reduce((sum, i) => sum + i.unit_price_cents * i.quantity, 0);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[70] bg-obsidian/70 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            role="dialog"
            aria-label="Shopping Bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-[80] flex w-full max-w-md flex-col border-l border-hairline bg-void"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-hairline px-6 py-5">
              <div>
                <h2 className="font-display text-xl uppercase tracking-[0.04em] text-bone">
                  Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
                </h2>
                <p className="font-tech-meta text-[10px] text-acid">
                  Concept Store Preview
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center border border-hairline text-bone transition-colors hover:border-acid hover:text-acid"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free shipping bar */}
            {cart.length > 0 && (
              <div className="border-b border-hairline px-6 py-3">
                <p className="mb-2 font-tech-meta text-[10px] text-mist">
                  {remaining === 0
                    ? "Complimentary Express Courier unlocked"
                    : `Add ${formatPrice(remaining)} for complimentary shipping`}
                </p>
                <div className="h-[2px] w-full bg-graphite">
                  <motion.div
                    className="h-full bg-acid"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-4 h-10 w-10 text-mist/40" />
                  <p className="font-display text-2xl uppercase text-bone">Bag is empty</p>
                  <p className="mt-2 max-w-xs text-sm text-mist">
                    Explore the AW 2026 concept collection and sculptural chrome objects.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 border border-bone px-6 py-3 font-tech-meta text-bone transition-colors hover:border-acid hover:bg-acid hover:text-obsidian"
                  >
                    Explore Shop
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-hairline">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.li
                        key={item.variant_id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        className="flex gap-4 py-4 first:pt-0"
                      >
                        <Link
                          href={`/product/${item.product_slug}`}
                          onClick={() => setCartOpen(false)}
                          className="h-28 w-22 shrink-0 overflow-hidden border border-hairline bg-charcoal"
                        >
                          <img
                            src={item.image_url}
                            alt={item.product_name}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/product/${item.product_slug}`}
                                onClick={() => setCartOpen(false)}
                                className="text-sm font-medium text-bone hover:text-acid"
                              >
                                {item.product_name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.variant_id)}
                                aria-label={`Remove ${item.product_name}`}
                                className="text-mist transition-colors hover:text-acid"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-mist">
                              {item.color_name} / {item.size}
                            </p>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center border border-hairline">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.variant_id, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-bone hover:bg-charcoal"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center font-mono text-xs text-bone">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.variant_id, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-bone hover:bg-charcoal"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-mono text-xs text-bone">
                              {formatPrice(item.unit_price_cents * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="space-y-4 border-t border-hairline bg-obsidian p-6">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-mist">
                    <span className="font-tech-meta">Subtotal</span>
                    <span className="font-mono text-bone">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-mist">
                    <span className="font-tech-meta">Shipping</span>
                    <span className="font-mono">
                      {remaining === 0 ? "COMPLIMENTARY" : "Calculated at checkout"}
                    </span>
                  </div>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex w-full items-center justify-between bg-acid px-6 py-4 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

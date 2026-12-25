"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, CheckCircle2, ArrowRight, Lock, Truck } from "lucide-react";
import { checkoutSchema } from "@/lib/validators";
import { useMonarchStore } from "@/lib/store";
import type { Order } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

type CheckoutValues = z.infer<typeof checkoutSchema>;

const SHIPPING_OPTIONS = [
  { id: "standard" as const, label: "Standard Courier", eta: "4–6 business days", cents: 1500 },
  { id: "express" as const, label: "Express Priority", eta: "2–3 business days", cents: 3000 },
  { id: "atelier" as const, label: "Atelier Direct Courier", eta: "Next business day", cents: 4500 },
];

export default function CheckoutPage() {
  const cart = useMonarchStore((s) => s.cart);
  const user = useMonarchStore((s) => s.user);
  const createDemoOrder = useMonarchStore((s) => s.createDemoOrder);
  const pushToast = useMonarchStore((s) => s.pushToast);

  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: user?.email || "",
      full_name: user?.full_name || "",
      country: "United States",
      shipping_method: "standard",
    },
  });

  const selectedShippingId = watch("shipping_method");
  const subtotal = cart.reduce((sum, i) => sum + i.unit_price_cents * i.quantity, 0);
  const shippingOpt = SHIPPING_OPTIONS.find((o) => o.id === selectedShippingId) || SHIPPING_OPTIONS[0];
  const shippingCents = subtotal >= 40000 && shippingOpt.id === "standard" ? 0 : shippingOpt.cents;
  const taxCents = Math.round(subtotal * 0.08);
  const totalCents = subtotal + shippingCents + taxCents;

  const onSubmit = async (data: CheckoutValues) => {
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          shipping_cents: shippingCents,
          items: cart.map((i) => ({
            name: `${i.product_name} (${i.color_name}/${i.size})`,
            unit_price_cents: i.unit_price_cents,
            quantity: i.quantity,
          })),
        }),
      });
      const json = await res.json();

      if (json.mode === "stripe" && json.url) {
        window.location.href = json.url;
        return;
      }

      // Clearly labeled Demo Checkout path — NEVER claims a real payment succeeded
      const order = createDemoOrder({
        email: data.email,
        shipping_method: `${shippingOpt.label} (${shippingOpt.eta})`,
        shipping_address: {
          full_name: data.full_name,
          line1: data.line1,
          line2: data.line2,
          city: data.city,
          state: data.state,
          postal_code: data.postal_code,
          country: data.country,
          phone: data.phone,
        },
        shipping_cents: shippingCents,
        tax_cents: taxCents,
      });
      setConfirmedOrder(order);
      pushToast(
        "Demo order recorded",
        `Ref ${order.order_reference} — No payment was charged.`,
        "accent"
      );
    } catch {
      pushToast("Checkout error", "Please verify your details and try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-obsidian pt-32 pb-24">
        <div className="mx-auto max-w-2xl border border-hairline bg-void p-8 sm:p-12">
          <div className="flex items-center gap-3 text-acid">
            <CheckCircle2 className="h-6 w-6" />
            <span className="font-tech-meta">DEMO ORDER REFERENCE ISSUED</span>
          </div>
          <h1 className="mt-4 font-display text-4xl uppercase text-bone">
            {confirmedOrder.order_reference}
          </h1>
          <div className="mt-6 flex items-start gap-3 border border-acid/40 bg-obsidian p-4 text-xs leading-relaxed text-silver">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-acid" />
            <p>
              <strong className="text-bone">Demo Checkout Notice:</strong> Payment credentials are not configured in this preview environment. No payment card was charged and no live payment was processed. This order reference is stored locally for demonstration.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-hairline pt-6 font-mono text-xs">
            <div className="flex justify-between text-mist">
              <span>RECIPIENT</span>
              <span className="text-bone">{confirmedOrder.shipping_address.full_name}</span>
            </div>
            <div className="flex justify-between text-mist">
              <span>EMAIL</span>
              <span className="text-bone">{confirmedOrder.email}</span>
            </div>
            <div className="flex justify-between text-mist">
              <span>PAYMENT STATUS</span>
              <span className="text-acid">DEMO_UNPAID (No Charge)</span>
            </div>
            <div className="flex justify-between border-t border-hairline pt-3 text-sm text-bone">
              <span>ORDER TOTAL</span>
              <span>{formatPrice(confirmedOrder.total_cents)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/account/orders"
              className="flex-1 bg-acid px-6 py-3.5 text-center font-tech-meta font-semibold text-obsidian hover:bg-bone"
            >
              View Order History
            </Link>
            <Link
              href="/shop"
              className="flex-1 border border-hairline px-6 py-3.5 text-center font-tech-meta text-bone hover:border-bone"
            >
              Continue Exploring
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-10 border-b border-hairline pb-6">
          <p className="font-tech-meta text-acid">CHECKOUT / SECURE DISPATCH</p>
          <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-5xl">
            COMPLETE ORDER
          </h1>
        </div>

        {/* Honest Demo Payment Notice */}
        <div className="mb-8 flex items-start gap-3 border border-acid/40 bg-void p-4 text-xs leading-relaxed text-silver">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-acid" />
          <p>
            <strong className="text-bone">Preview / Demo Checkout Mode:</strong> If Stripe test credentials are configured on the server, you will be redirected to Stripe Test Checkout. Otherwise, submitting this form records a clearly labeled demo order (<code className="text-acid">demo_unpaid</code>) with zero payment processed.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="border border-hairline bg-void px-6 py-20 text-center">
            <p className="font-display text-3xl uppercase text-bone">Your bag is empty</p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 bg-acid px-7 py-3.5 font-tech-meta font-semibold text-obsidian hover:bg-bone"
            >
              Shop Collection <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Form Fields */}
            <div className="space-y-10 lg:col-span-7">
              <div className="border border-hairline bg-void p-6 sm:p-8">
                <h2 className="mb-6 font-tech-meta text-acid">01 / Customer &amp; Contact</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Email Address</label>
                    <input
                      {...register("email")}
                      type="email"
                      placeholder="name@domain.com"
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Full Name</label>
                    <input
                      {...register("full_name")}
                      placeholder="Full name"
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                    {errors.full_name && <p className="mt-1 text-xs text-red-400">{errors.full_name.message}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Phone (Optional)</label>
                    <input
                      {...register("phone")}
                      placeholder="+1 555 0199"
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border border-hairline bg-void p-6 sm:p-8">
                <h2 className="mb-6 font-tech-meta text-acid">02 / Delivery Address</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Street Address</label>
                    <input
                      {...register("line1")}
                      placeholder="Street and building number"
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                    {errors.line1 && <p className="mt-1 text-xs text-red-400">{errors.line1.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Apartment / Suite (Optional)</label>
                    <input
                      {...register("line2")}
                      placeholder="Apt, floor, studio"
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">City</label>
                    <input
                      {...register("city")}
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                    {errors.city && <p className="mt-1 text-xs text-red-400">{errors.city.message}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">State / Region</label>
                    <input
                      {...register("state")}
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Postal Code</label>
                    <input
                      {...register("postal_code")}
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                    {errors.postal_code && <p className="mt-1 text-xs text-red-400">{errors.postal_code.message}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Country</label>
                    <input
                      {...register("country")}
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                    {errors.country && <p className="mt-1 text-xs text-red-400">{errors.country.message}</p>}
                  </div>
                </div>
              </div>

              <div className="border border-hairline bg-void p-6 sm:p-8">
                <h2 className="mb-6 flex items-center gap-2 font-tech-meta text-acid">
                  <Truck className="h-3.5 w-3.5" /> 03 / Shipping Method
                </h2>
                <div className="space-y-3">
                  {SHIPPING_OPTIONS.map((opt) => {
                    const free = subtotal >= 40000 && opt.id === "standard";
                    return (
                      <label
                        key={opt.id}
                        className={cn(
                          "flex cursor-pointer items-center justify-between border p-4 transition-colors",
                          selectedShippingId === opt.id
                            ? "border-acid bg-obsidian"
                            : "border-hairline hover:border-bone/50"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            {...register("shipping_method")}
                            type="radio"
                            value={opt.id}
                            className="accent-[#c8ff00]"
                          />
                          <div>
                            <p className="text-sm font-medium text-bone">{opt.label}</p>
                            <p className="font-mono text-[10px] text-mist">{opt.eta}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs text-bone">
                          {free ? "FREE" : formatPrice(opt.cents)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-5">
              <div className="border border-hairline bg-void p-6 sm:p-8 lg:sticky lg:top-28">
                <h2 className="mb-6 font-tech-meta text-acid">Order Summary</h2>
                <ul className="divide-y divide-hairline">
                  {cart.map((item) => (
                    <li key={item.variant_id} className="flex gap-4 py-3 first:pt-0">
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        className="h-20 w-16 border border-hairline object-cover"
                      />
                      <div className="flex flex-1 justify-between gap-2">
                        <div>
                          <p className="text-sm text-bone">{item.product_name}</p>
                          <p className="font-mono text-[10px] text-mist">
                            {item.color_name} / {item.size} × {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-bone">
                          {formatPrice(item.unit_price_cents * item.quantity)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 space-y-2 border-t border-hairline pt-5 font-mono text-xs">
                  <div className="flex justify-between text-mist">
                    <span>Subtotal</span>
                    <span className="text-bone">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-mist">
                    <span>Shipping</span>
                    <span className="text-bone">
                      {shippingCents === 0 ? "FREE" : formatPrice(shippingCents)}
                    </span>
                  </div>
                  <div className="flex justify-between text-mist">
                    <span>Estimated Tax (8%)</span>
                    <span className="text-bone">{formatPrice(taxCents)}</span>
                  </div>
                  <div className="flex justify-between border-t border-hairline pt-3 text-base text-bone">
                    <span>Total</span>
                    <span className="text-acid">{formatPrice(totalCents)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 flex w-full items-center justify-center gap-2 bg-acid px-6 py-4 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone disabled:opacity-60"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {submitting ? "Submitting..." : "Place Demo Order (No Charge)"}
                </button>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

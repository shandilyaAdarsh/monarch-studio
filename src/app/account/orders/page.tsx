"use client";

import React from "react";
import AccountShell from "@/components/account/AccountShell";
import { useMonarchStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export default function OrdersPage() {
  const orders = useMonarchStore((s) => s.orders);

  return (
    <AccountShell>
      <div className="space-y-6">
        <p className="font-tech-meta text-acid">ORDER HISTORY ({orders.length})</p>
        {orders.length === 0 ? (
          <div className="border border-hairline bg-void p-12 text-center text-sm text-mist">
            No orders found yet.
          </div>
        ) : (
          orders.map((ord) => (
            <div key={ord.id} className="border border-hairline bg-void p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <p className="font-mono text-lg text-bone">{ord.order_reference}</p>
                  <p className="mt-1 font-tech-meta text-[10px] text-mist">
                    Placed {new Date(ord.created_at).toLocaleDateString()} · {ord.shipping_method}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-hairline px-3 py-1 font-tech-meta text-[10px] text-bone">
                    {ord.status}
                  </span>
                  <span className="border border-acid/50 px-3 py-1 font-tech-meta text-[10px] text-acid">
                    {ord.payment_status}
                  </span>
                </div>
              </div>

              <div className="mt-4 divide-y divide-hairline">
                {ord.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="flex items-center gap-4">
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        className="h-16 w-14 border border-hairline object-cover"
                      />
                      <div>
                        <p className="text-sm text-bone">{item.product_name}</p>
                        <p className="font-mono text-[10px] text-mist">
                          {item.variant_label} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-bone">
                      {formatPrice(item.unit_price_cents * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4 font-mono text-xs">
                <span className="text-mist">
                  Ship to: {ord.shipping_address.line1}, {ord.shipping_address.city}, {ord.shipping_address.country}
                </span>
                <span className="text-base text-acid">{formatPrice(ord.total_cents)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </AccountShell>
  );
}

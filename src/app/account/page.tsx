"use client";

import React from "react";
import Link from "next/link";
import AccountShell from "@/components/account/AccountShell";
import { useMonarchStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export default function AccountPage() {
  const orders = useMonarchStore((s) => s.orders);
  const wishlist = useMonarchStore((s) => s.wishlist);
  const addresses = useMonarchStore((s) => s.addresses);

  return (
    <AccountShell>
      <div className="space-y-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="border border-hairline bg-void p-6">
            <p className="font-tech-meta text-[10px] text-mist">Orders</p>
            <p className="mt-2 font-display text-4xl text-bone">{orders.length}</p>
            <Link href="/account/orders" className="mt-3 inline-block font-tech-meta text-[10px] text-acid hover:underline">
              View history →
            </Link>
          </div>
          <div className="border border-hairline bg-void p-6">
            <p className="font-tech-meta text-[10px] text-mist">Saved Wishlist</p>
            <p className="mt-2 font-display text-4xl text-bone">{wishlist.length}</p>
            <Link href="/account/wishlist" className="mt-3 inline-block font-tech-meta text-[10px] text-acid hover:underline">
              Manage saved →
            </Link>
          </div>
          <div className="border border-hairline bg-void p-6">
            <p className="font-tech-meta text-[10px] text-mist">Addresses</p>
            <p className="mt-2 font-display text-4xl text-bone">{addresses.length}</p>
            <Link href="/account/profile" className="mt-3 inline-block font-tech-meta text-[10px] text-acid hover:underline">
              Edit profile →
            </Link>
          </div>
        </div>

        <div className="border border-hairline bg-void p-6 sm:p-8">
          <p className="mb-4 font-tech-meta text-acid">Recent Order Activity</p>
          {orders.length === 0 ? (
            <p className="text-sm text-mist">No orders recorded yet.</p>
          ) : (
            <div className="divide-y divide-hairline">
              {orders.slice(0, 3).map((ord) => (
                <div key={ord.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-mono text-sm text-bone">{ord.order_reference}</p>
                    <p className="font-tech-meta text-[10px] text-mist">
                      {new Date(ord.created_at).toLocaleDateString()} · {ord.items.length} item(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="border border-acid/50 px-2.5 py-1 font-tech-meta text-[9px] text-acid">
                      {ord.status}
                    </span>
                    <span className="font-mono text-sm text-bone">
                      {formatPrice(ord.total_cents)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AccountShell>
  );
}

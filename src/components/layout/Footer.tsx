"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { useMonarchStore } from "@/lib/store";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const pushToast = useMonarchStore((s) => s.pushToast);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
    pushToast("Dispatch confirmed", "You are on the MONARCH AW 2026 release list.", "accent");
  };

  return (
    <footer className="relative overflow-hidden border-t border-hairline bg-obsidian pt-20 pb-10">
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
        {/* Top Row */}
        <div className="grid grid-cols-1 gap-12 pb-16 lg:grid-cols-12">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-5">
            <p className="font-tech-meta text-acid">DISPATCH / PRIVATE ACCESS</p>
            <h3 className="mt-3 max-w-md font-display text-3xl uppercase leading-[0.95] text-bone sm:text-4xl">
              First access to drops &amp; studio studies.
            </h3>
            <form onSubmit={handleSubscribe} className="mt-6 flex max-w-md border border-hairline bg-void focus-within:border-acid">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ENTER EMAIL ADDRESS"
                aria-label="Email address for newsletter"
                className="flex-1 bg-transparent px-4 py-3.5 font-mono text-xs tracking-[0.1em] text-bone placeholder:text-mist focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-2 bg-acid px-5 py-3.5 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone"
              >
                {subscribed ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Joined
                  </>
                ) : (
                  <>
                    Join <ArrowUpRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </form>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-mist/80">
              Concept showcase · All garments, inventory &amp; pricing labeled as preview editions.
            </p>
          </div>

          {/* Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-12">
            <div>
              <p className="mb-4 font-tech-meta text-mist">Shop</p>
              <ul className="space-y-2.5 text-sm text-bone/80">
                <li><Link href="/shop" className="editorial-link hover:text-acid">All Garments</Link></li>
                <li><Link href="/shop/new-arrivals" className="editorial-link hover:text-acid">New Arrivals</Link></li>
                <li><Link href="/shop/collections/metamorphosis-04" className="editorial-link hover:text-acid">Metamorphosis / 04</Link></li>
                <li><Link href="/shop/collections/monolith-core" className="editorial-link hover:text-acid">Monolith Core</Link></li>
                <li><Link href="/shop/collections/chrome-relics" className="editorial-link hover:text-acid">Chrome Relics</Link></li>
              </ul>
            </div>

            <div>
              <p className="mb-4 font-tech-meta text-mist">Editorial</p>
              <ul className="space-y-2.5 text-sm text-bone/80">
                <li><Link href="/campaigns" className="editorial-link hover:text-acid">Campaigns</Link></li>
                <li><Link href="/journal" className="editorial-link hover:text-acid">Journal</Link></li>
                <li><Link href="/about" className="editorial-link hover:text-acid">About Studio</Link></li>
                <li><Link href="/contact" className="editorial-link hover:text-acid">Contact</Link></li>
                <li><Link href="/admin" className="editorial-link hover:text-acid">Admin Console</Link></li>
              </ul>
            </div>

            <div>
              <p className="mb-4 font-tech-meta text-mist">Client</p>
              <ul className="space-y-2.5 text-sm text-bone/80">
                <li><Link href="/account" className="editorial-link hover:text-acid">My Account</Link></li>
                <li><Link href="/account/orders" className="editorial-link hover:text-acid">Orders</Link></li>
                <li><Link href="/account/wishlist" className="editorial-link hover:text-acid">Wishlist</Link></li>
                <li><Link href="/shipping-returns" className="editorial-link hover:text-acid">Shipping &amp; Returns</Link></li>
                <li><Link href="/privacy" className="editorial-link hover:text-acid">Privacy</Link></li>
                <li><Link href="/terms" className="editorial-link hover:text-acid">Terms</Link></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Monumental Wordmark */}
        <div className="border-t border-hairline pt-8 pb-6">
          <div className="select-none overflow-hidden px-1">
            <p className="font-editorial-display text-center text-[clamp(2.8rem,13.2vw,14rem)] font-bold uppercase leading-[0.86] tracking-[-0.04em] text-bone/95">
              MONARCH
            </p>
          </div>
        </div>

        {/* Bottom Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 font-tech-meta text-[10px] text-mist">
          <span>© {new Date().getFullYear()} MONARCH STUDIO. ALL RIGHTS RESERVED.</span>
          <span className="text-acid">WEAR YOUR PERSPECTIVE.</span>
          <span>52.5200° N, 13.4050° E — BERLIN / TOKYO / NY</span>
        </div>
      </div>
    </footer>
  );
}

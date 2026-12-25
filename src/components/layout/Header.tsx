"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ShoppingBag, Heart, User, Search, Menu, X, ArrowUpRight } from "lucide-react";
import { useMonarchStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/shop", label: "Shop", meta: "01" },
  { href: "/shop/new-arrivals", label: "New Arrivals", meta: "02" },
  { href: "/campaigns", label: "Campaigns", meta: "03" },
  { href: "/journal", label: "Journal", meta: "04" },
  { href: "/about", label: "About", meta: "05" },
];

const MENU_EXTRA = [
  { href: "/shop/collections/metamorphosis-04", label: "Metamorphosis / 04" },
  { href: "/shop/collections/monolith-core", label: "Monolith Core" },
  { href: "/shop/collections/chrome-relics", label: "Chrome Relics" },
  { href: "/shop/collections/bone-archive", label: "Bone Archive" },
  { href: "/account", label: "Account" },
  { href: "/admin", label: "Admin Console" },
  { href: "/contact", label: "Contact Atelier" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);

  const isMenuOpen = useMonarchStore((s) => s.isMenuOpen);
  const setMenuOpen = useMonarchStore((s) => s.setMenuOpen);
  const setCartOpen = useMonarchStore((s) => s.setCartOpen);
  const isSearchOpen = useMonarchStore((s) => s.isSearchOpen);
  const setSearchOpen = useMonarchStore((s) => s.setSearchOpen);
  const cart = useMonarchStore((s) => s.cart);
  const wishlist = useMonarchStore((s) => s.wishlist);
  const user = useMonarchStore((s) => s.user);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname, setMenuOpen, setSearchOpen]);

  const cartCount = mounted ? cart.reduce((sum, i) => sum + i.quantity, 0) : 0;
  const wishCount = mounted ? wishlist.length : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          scrolled || isMenuOpen || isSearchOpen
            ? "border-b border-hairline bg-obsidian/85 backdrop-blur-xl"
            : "border-b border-transparent bg-gradient-to-b from-obsidian/80 to-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-10">
          {/* Left: Menu + Desktop Nav */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              className="flex items-center gap-2 text-bone transition-colors hover:text-acid"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              <span className="hidden font-tech-meta sm:inline">
                {isMenuOpen ? "Close" : "Menu"}
              </span>
            </button>

            <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
              {NAV_LINKS.slice(0, 4).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "editorial-link font-tech-meta transition-colors",
                    pathname === link.href || pathname.startsWith(link.href + "/")
                      ? "text-acid"
                      : "text-bone/80 hover:text-bone"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Center: MONARCH Wordmark */}
          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 font-display text-lg font-bold tracking-[0.22em] text-bone transition-colors hover:text-acid sm:text-xl"
          >
            MONARCH
          </Link>

          {/* Right: Utility Controls */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(!isSearchOpen)}
              aria-label="Toggle search"
              className="flex items-center gap-1.5 text-bone/85 transition-colors hover:text-acid"
            >
              <Search className="h-[17px] w-[17px]" />
            </button>

            <Link
              href="/account/wishlist"
              aria-label="Wishlist"
              className="relative hidden items-center text-bone/85 transition-colors hover:text-acid sm:flex"
            >
              <Heart className="h-[17px] w-[17px]" />
              {wishCount > 0 && (
                <span className="ml-1 font-mono text-[10px] text-acid">{wishCount}</span>
              )}
            </Link>

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? "Account" : "Sign in"}
              className="hidden items-center gap-1.5 text-bone/85 transition-colors hover:text-acid sm:flex"
            >
              <User className="h-[17px] w-[17px]" />
              {user && <span className="h-1.5 w-1.5 rounded-full bg-acid" />}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="group flex items-center gap-2 border border-hairline px-3 py-1.5 text-bone transition-all hover:border-acid hover:text-acid"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="font-mono text-[11px] font-medium">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Scroll Progress Hairline */}
        <motion.div
          className="h-[2px] w-full origin-left bg-acid"
          style={{ scaleX }}
          aria-hidden="true"
        />

        {/* Inline Search Panel */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-hairline bg-obsidian"
            >
              <form
                onSubmit={handleSearch}
                className="mx-auto flex max-w-[1680px] items-center gap-4 px-4 py-5 sm:px-6 lg:px-10"
              >
                <Search className="h-4 w-4 text-acid" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="SEARCH GARMENTS, SILHOUETTES, CAPSULES..."
                  className="w-full bg-transparent font-mono text-sm uppercase tracking-[0.1em] text-bone placeholder:text-mist focus:outline-none"
                />
                <button
                  type="submit"
                  className="border border-acid bg-acid px-5 py-2 font-tech-meta text-obsidian transition-colors hover:bg-bone hover:border-bone"
                >
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Fullscreen Editorial Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.8 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.8 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-obsidian pt-24 pb-10 px-6 lg:px-14"
          >
            <div className="mx-auto grid w-full max-w-[1680px] grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="mb-6 font-tech-meta text-acid">DIRECTORY / AW 2026</p>
                <ul className="space-y-2 sm:space-y-4">
                  {NAV_LINKS.map((link, idx) => (
                    <motion.li
                      key={link.href}
                      initial={{ y: 36, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        delay: 0.1 + idx * 0.06,
                        duration: 0.6,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-baseline gap-4 text-bone transition-colors hover:text-acid"
                      >
                        <span className="font-mono text-xs text-mist group-hover:text-acid">
                          {link.meta}
                        </span>
                        <span className="font-display text-4xl uppercase tracking-[-0.03em] sm:text-6xl lg:text-7xl">
                          {link.label}
                        </span>
                        <ArrowUpRight className="h-6 w-6 opacity-0 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100" />
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between gap-10 border-t border-hairline pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-12 lg:pt-0">
                <div>
                  <p className="mb-5 font-tech-meta text-mist">COLLECTIONS &amp; STUDIO</p>
                  <ul className="space-y-3">
                    {MENU_EXTRA.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="editorial-link text-lg text-bone/85 transition-colors hover:text-acid"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 border-t border-hairline pt-6">
                  <p className="font-tech-meta text-acid">WEAR YOUR PERSPECTIVE.</p>
                  <p className="font-mono text-xs text-mist">
                    Berlin · Tokyo · New York · Concept Archive
                  </p>
                </div>
              </div>
            </div>

            <div className="mx-auto mt-12 flex w-full max-w-[1680px] flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 font-tech-meta text-mist">
              <span>© {new Date().getFullYear()} MONARCH STUDIO</span>
              <div className="flex gap-6">
                <Link href="/shipping-returns" className="hover:text-bone">Shipping &amp; Returns</Link>
                <Link href="/privacy" className="hover:text-bone">Privacy</Link>
                <Link href="/terms" className="hover:text-bone">Terms</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

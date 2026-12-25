"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User, Package, Heart, LogOut, ShieldCheck } from "lucide-react";
import { useMonarchStore } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const ACCOUNT_LINKS = [
  { href: "/account", label: "Overview", icon: User },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/profile", label: "Profile & Addresses", icon: ShieldCheck },
];

export default function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useMonarchStore((s) => s.user);
  const setUser = useMonarchStore((s) => s.setUser);
  const pushToast = useMonarchStore((s) => s.pushToast);

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    pushToast("Signed out", "Your session has ended.");
    router.push("/");
  };

  if (!user && pathname !== "/account/wishlist") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian px-4 pt-24 pb-20">
        <div className="w-full max-w-lg border border-hairline bg-void p-10 text-center">
          <p className="font-tech-meta text-acid">PROTECTED AREA</p>
          <h1 className="mt-3 font-display text-3xl uppercase text-bone">
            Sign in to view account
          </h1>
          <p className="mt-3 text-sm text-mist">
            Access order history, saved silhouettes, profile details, and delivery addresses.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="bg-acid px-7 py-3.5 font-tech-meta font-semibold text-obsidian hover:bg-bone"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="border border-hairline px-7 py-3.5 font-tech-meta text-bone hover:border-bone"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
          <div>
            <p className="font-tech-meta text-acid">CLIENT PORTAL</p>
            <h1 className="mt-2 font-display text-4xl uppercase text-bone sm:text-5xl">
              {user ? user.full_name : "Saved Wishlist"}
            </h1>
            {user && <p className="mt-1 font-mono text-xs text-mist">{user.email}</p>}
          </div>
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 border border-hairline px-4 py-2.5 font-tech-meta text-[10px] text-bone hover:border-acid hover:text-acid"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <nav className="flex gap-2 overflow-x-auto pb-2 lg:col-span-3 lg:flex-col lg:pb-0">
            {ACCOUNT_LINKS.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex shrink-0 items-center gap-3 border px-4 py-3 font-tech-meta text-[11px] transition-colors",
                    active
                      ? "border-acid bg-acid text-obsidian"
                      : "border-hairline bg-void text-bone/85 hover:border-bone hover:text-bone"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="flex shrink-0 items-center gap-3 border border-acid/60 bg-void px-4 py-3 font-tech-meta text-[11px] text-acid hover:bg-acid hover:text-obsidian"
              >
                Admin Console →
              </Link>
            )}
          </nav>

          <div className="lg:col-span-9">{children}</div>
        </div>
      </div>
    </div>
  );
}

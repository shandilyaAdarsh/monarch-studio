"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import Header from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import QuickViewModal from "./QuickViewModal";
import CustomCursor from "./CustomCursor";
import SmoothScroll from "./SmoothScroll";
import { useMonarchStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function ToastViewport() {
  const toasts = useMonarchStore((s) => s.toasts);
  const dismissToast = useMonarchStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-4 z-[110] flex w-full max-w-xs flex-col gap-2 sm:bottom-6 sm:left-6"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className={cn(
              "pointer-events-auto flex items-start justify-between gap-3 border px-4 py-3 backdrop-blur-xl",
              t.tone === "accent"
                ? "border-acid bg-obsidian/95 text-bone"
                : t.tone === "error"
                ? "border-red-500/70 bg-obsidian/95 text-bone"
                : "border-hairline bg-void/95 text-bone"
            )}
          >
            <div>
              <p
                className={cn(
                  "font-tech-meta text-[10px]",
                  t.tone === "accent" ? "text-acid" : "text-bone"
                )}
              >
                {t.title}
              </p>
              {t.description && (
                <p className="mt-0.5 text-xs text-silver/85">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-mist hover:text-bone"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <div className="monarch-grain relative flex min-h-screen flex-col bg-obsidian text-bone">
        <CustomCursor />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        <QuickViewModal />
        <ToastViewport />
      </div>
    </SmoothScroll>
  );
}

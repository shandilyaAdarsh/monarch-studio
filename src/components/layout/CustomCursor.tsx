"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useSpring } from "motion/react";
import { useMonarchStore } from "@/lib/store";

export default function CustomCursor() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const cursorLabel = useMonarchStore((s) => s.cursorLabel);
  const setCursorLabel = useMonarchStore((s) => s.setCursorLabel);

  useEffect(() => {
    setCursorLabel(null);
  }, [pathname, setCursorLabel]);

  const springConfig = { damping: 28, stiffness: 360, mass: 0.35 };
  const x = useSpring(-100, springConfig);
  const y = useSpring(-100, springConfig);

  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFine || reduced) return;

    setEnabled(true);
    document.body.classList.add("custom-cursor-active");

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, input, select, textarea, [data-cursor]")
      );
      setHovered(interactive);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[120] hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full mix-blend-difference md:flex"
      style={{ x, y }}
      animate={{
        opacity: visible ? 1 : 0,
        width: cursorLabel ? 84 : hovered ? 44 : 14,
        height: cursorLabel ? 84 : hovered ? 44 : 14,
        backgroundColor: cursorLabel
          ? "#c8ff00"
          : hovered
          ? "rgba(242, 239, 233, 0.9)"
          : "#f2efe9",
      }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      {cursorLabel && (
        <span className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-obsidian">
          {cursorLabel}
        </span>
      )}
    </motion.div>
  );
}

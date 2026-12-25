"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Reliable editorial word-by-word reveal.
 * Uses IntersectionObserver directly with generous rootMargin so headlines
 * are NEVER stuck invisible under Lenis smooth scrolling or short viewports.
 */
export function SplitRevealText({
  text,
  className = "",
  delay = 0,
  as: Tag = "h2",
  immediate = false,
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p";
  immediate?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(immediate);

  useEffect(() => {
    if (immediate) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 1.05) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px 80px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [immediate]);

  const words = text.split(" ");
  return (
    <div ref={ref}>
      <Tag className={cn("flex flex-wrap gap-x-[0.26em]", className)}>
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden pb-[0.06em]">
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: "85%", opacity: 0 }}
              animate={shown ? { y: "0%", opacity: 1 } : { y: "85%", opacity: 0 }}
              transition={{
                duration: 0.72,
                delay: delay + idx * 0.048,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

export function ClipImageReveal({
  src,
  alt,
  className = "",
  imgClassName = "",
  delay = 0,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 1.1) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <motion.div
      ref={ref}
      className={cn("relative overflow-hidden bg-charcoal", className)}
      initial={{ clipPath: "inset(10% 0% 0% 0%)", opacity: 0.3 }}
      animate={shown ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } : { clipPath: "inset(10% 0% 0% 0%)", opacity: 0.3 }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.img
        src={src}
        alt={alt}
        className={cn("h-full w-full object-cover", imgClassName)}
        initial={{ scale: 1.1 }}
        animate={shown ? { scale: 1 } : { scale: 1.1 }}
        transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
        loading="eager"
      />
    </motion.div>
  );
}

export function ParallaxFrame({
  src,
  alt,
  className = "",
  imgClassName = "",
  speed = 36,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  speed?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-speed, speed]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-charcoal", className)}>
      <motion.img
        src={src}
        alt={alt}
        style={{ y, scale: 1.14 }}
        className={cn("h-full w-full object-cover will-change-transform", imgClassName)}
        loading="eager"
      />
    </div>
  );
}

export function MagneticButton({
  children,
  className = "",
  onClick,
  type = "button",
  disabled = false,
  strength = 0.24,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  strength?: number;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setPos({ x, y });
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 260, damping: 18, mass: 0.4 }}
      className={cn("inline-flex items-center justify-center", className)}
    >
      {children}
    </motion.button>
  );
}

export function EditorialMarquee({
  items,
  className = "",
}: {
  items: string[];
  className?: string;
}) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div className={cn("overflow-hidden border-y border-hairline py-4", className)}>
      <div className="animate-marquee flex w-max items-center gap-12 whitespace-nowrap">
        {repeated.map((item, idx) => (
          <span key={`${item}-${idx}`} className="flex items-center gap-12">
            <span className="font-display text-sm uppercase tracking-[0.14em] sm:text-lg">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-acid" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function MonarchWingMark({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M60 40 C42 18, 18 6, 6 14 C2 28, 16 44, 48 42 M60 40 C78 18, 102 6, 114 14 C118 28, 104 44, 72 42"
        stroke="currentColor"
        strokeWidth="1.5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M54 44 C36 48, 22 60, 28 70 C40 72, 52 60, 58 46 M66 44 C84 48, 98 60, 92 70 C80 72, 68 60, 62 46"
        stroke="#c8ff00"
        strokeWidth="1.4"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.line
        x1="60"
        y1="14"
        x2="60"
        y2="68"
        stroke="currentColor"
        strokeWidth="1.5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, delay: 0.35 }}
      />
    </svg>
  );
}

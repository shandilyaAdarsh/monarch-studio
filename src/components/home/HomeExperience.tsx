"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform, useMotionValueEvent } from "motion/react";
import { ArrowRight, ArrowUpRight, Box, MoveDown } from "lucide-react";
import { MEDIA } from "@/lib/media";
import { useMonarchStore } from "@/lib/store";
import { SEED_CAMPAIGNS, SEED_COLLECTIONS, SEED_JOURNAL } from "@/lib/seed-data";
import ProductCard from "@/components/shop/ProductCard";
import {
  ClipImageReveal,
  EditorialMarquee,
  MagneticButton,
  MonarchWingMark,
  ParallaxFrame,
  SplitRevealText,
} from "@/components/motion/MotionPrimitives";
import type { ModelPreset } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

const HeroSculpture = dynamic(() => import("@/components/three/HeroSculpture"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-48 w-48 animate-pulse rounded-full border border-bone/15 bg-charcoal/40" />
    </div>
  ),
});

const ProductViewer3D = dynamic(() => import("@/components/three/ProductViewer3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[540px] items-center justify-center border border-hairline bg-void">
      <p className="font-tech-meta text-mist">Loading 3D Inspection Stage...</p>
    </div>
  ),
});

const STUDIO_3D_OBJECTS: {
  id: string;
  preset: ModelPreset;
  slug: string;
  code: string;
  name: string;
  subtitle: string;
  price_cents: number;
  note: string;
}[] = [
  {
    id: "prod-carapace-sling",
    preset: "carapace-shell",
    slug: "carapace-molded-sling",
    code: "OBJ-01",
    name: "CARAPACE Molded Sling",
    subtitle: "Anodized Shell & Calfskin",
    price_cents: 42000,
    note: "Sculpted outer plate fused onto vegetable-tanned matte calfskin with magnetic CNC lock.",
  },
  {
    id: "prod-visor-01",
    preset: "visor-sculpture",
    slug: "prism-01-shield-visor",
    code: "OBJ-02",
    name: "PRISM-01 Shield Visor",
    subtitle: "Milled Titanium Eyewear",
    price_cents: 31000,
    note: "Curved panoramic polycarbonate shield suspended beneath a laser-milled titanium brow rail.",
  },
  {
    id: "prod-monolith-boot",
    preset: "monolith-boot",
    slug: "stride-02-monolith-boot",
    code: "OBJ-03",
    name: "STRIDE-02 Monolith Boot",
    subtitle: "55mm Sculpted Platform",
    price_cents: 54000,
    note: "Brutalist lug architecture anchored with a stamped brushed-silver heel stabilizer plate.",
  },
];

const IDENTITY_PILLARS = [
  {
    num: "01",
    title: "ARCHITECTURE",
    serif: "Form holds tension.",
    copy: "Every coat, seam, and gusset is drafted like poured concrete — standing with structural intent even in motion.",
    image: MEDIA.journalBrutalism,
  },
  {
    num: "02",
    title: "METAMORPHOSIS",
    serif: "Adaptive armor.",
    copy: "Inspired by the monarch chrysalis, garments transition effortlessly between nocturnal city rain and stark gallery light.",
    image: MEDIA.campaignSplit1,
  },
  {
    num: "03",
    title: "MATERIALITY",
    serif: "Weight you feel.",
    copy: "620gsm dry-hand fleece, Japanese 3-layer bonded ripstop, double-faced virgin wool, and liquid-vapor chrome finishes.",
    image: MEDIA.journalFabric,
  },
  {
    num: "04",
    title: "SILENCE",
    serif: "Zero loud logos.",
    copy: "Restraint signals permanence. Only precision hardware, raw seams, and a solitary acid-lime coordinate tab speak.",
    image: MEDIA.aboutAtelier,
  },
];

export default function HomeExperience() {
  const heroRef = useRef<HTMLElement>(null);
  const horizontalRef = useRef<HTMLDivElement>(null);
  const [heroScroll, setHeroScroll] = useState(0);
  const [activeObjectIdx, setActiveObjectIdx] = useState(0);

  const catalogProducts = useMonarchStore((s) => s.catalogProducts);
  const addToCart = useMonarchStore((s) => s.addToCart);
  const setCursorLabel = useMonarchStore((s) => s.setCursorLabel);

  const featuredProducts = catalogProducts.filter((p) => p.is_featured).slice(0, 6);
  const active3DObject = STUDIO_3D_OBJECTS[activeObjectIdx];
  const active3DProduct = catalogProducts.find((p) => p.id === active3DObject.id);

  // Scroll-driven Hero transform + 3D morph feed
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  useMotionValueEvent(heroProgress, "change", (v) => {
    setHeroScroll(Math.min(1, Math.max(0, v)));
  });

  const heroTitleY = useTransform(heroProgress, [0, 1], [0, 140]);
  const heroBgScale = useTransform(heroProgress, [0, 1], [1.04, 1.18]);
  const heroOverlayOpacity = useTransform(heroProgress, [0, 0.9], [1, 0.15]);

  // Horizontal scroll editorial gallery
  const { scrollYProgress: horizProgress } = useScroll({
    target: horizontalRef,
    offset: ["start start", "end end"],
  });
  const horizX = useTransform(horizProgress, [0, 1], ["0%", "-64%"]);

  return (
    <div className="bg-obsidian text-bone">
      {/* ================================================================= */}
      {/* 1. CINEMATIC HERO WITH INTERACTIVE 3D MONARCH SCULPTURE           */}
      {/* ================================================================= */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-20 pb-8"
      >
        {/* Full-bleed campaign background with unified avant-garde monochrome grading */}
        <motion.div
          style={{ scale: heroBgScale }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <img
            src={MEDIA.campaignSplit2}
            alt="MONARCH STUDIO AW 2026 Campaign"
            className="h-full w-full object-cover object-center opacity-32 grayscale contrast-125 brightness-75"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,_rgba(7,7,8,0.08)_0%,_rgba(7,7,8,0.72)_60%,_rgba(7,7,8,0.98)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/75" />
        </motion.div>

        {/* Subtle Architectural Grid Overlay */}
        <div className="monarch-grid-bg pointer-events-none absolute inset-0 z-[1] opacity-40" />

        {/* Live 3D Chrome Monarch Sculpture Centerpiece */}
        <div
          className="absolute inset-0 z-[2]"
          onMouseEnter={() => setCursorLabel("3D")}
          onMouseLeave={() => setCursorLabel(null)}
        >
          <HeroSculpture scrollProgress={heroScroll} />
        </div>

        {/* Top Campaign Metadata Strip */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1680px] items-start justify-between px-4 sm:px-6 lg:px-10">
          <div className="space-y-1 font-tech-meta text-[10px] text-silver/80">
            <p className="flex items-center gap-2 text-acid">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-acid" />
              COLLECTION 04 — AW 2026
            </p>
            <p>METAMORPHOSIS / BERLIN · TOKYO</p>
          </div>

          <div className="hidden text-right font-tech-meta text-[10px] text-silver/70 sm:block">
            <p>CONCEPT ARCHIVE EDITION</p>
            <p>LAT 52.5200° N / LON 13.4050° E</p>
          </div>
        </div>

        {/* Monumental Foreground Typography */}
        <motion.div
          style={{ y: heroTitleY, opacity: heroOverlayOpacity }}
          className="pointer-events-none relative z-10 mx-auto mt-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10"
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-6">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="font-editorial-serif text-2xl italic text-bone/95 sm:text-4xl lg:text-5xl"
            >
              Wear your perspective.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.4 }}
              className="pointer-events-auto flex w-full items-stretch gap-2.5 sm:w-auto sm:gap-3"
            >
              <Link href="/shop" className="flex-1 sm:flex-initial">
                <MagneticButton className="h-12 w-full whitespace-nowrap gap-2 bg-acid px-4 font-tech-meta text-[10px] font-semibold text-obsidian transition-colors hover:bg-bone sm:h-auto sm:px-7 sm:py-4 sm:text-[11px]">
                  <span className="sm:hidden">Shop Drop</span>
                  <span className="hidden sm:inline">Explore Collection</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </MagneticButton>
              </Link>
              <Link
                href="/campaigns/metamorphosis-04"
                className="flex h-12 flex-1 items-center justify-center whitespace-nowrap border border-bone/30 bg-obsidian/55 px-4 font-tech-meta text-[10px] text-bone backdrop-blur-md transition-colors hover:border-acid hover:text-acid sm:h-auto sm:flex-initial sm:px-6 sm:py-4 sm:text-[11px]"
              >
                Campaign
              </Link>
            </motion.div>
          </div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="font-editorial-display select-none text-[clamp(3.4rem,14.5vw,14.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.05em] text-bone"
            >
              MONARCH
            </motion.h1>
          </div>

          {/* Bottom Utility Bar */}
          <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 font-tech-meta text-[10px] text-silver/80">
            <span>EXPERIMENTAL LUXURY &amp; STREETWEAR</span>
            <span className="hidden items-center gap-2 text-bone sm:flex">
              MOVE CURSOR · SCROLL TO MORPH <MoveDown className="h-3 w-3 text-acid" />
            </span>
            <span>{Math.round(heroScroll * 100).toString().padStart(2, "0")}%</span>
          </div>
        </motion.div>
      </section>

      {/* Ticker Marquee */}
      <EditorialMarquee
        items={[
          "WEAR YOUR PERSPECTIVE",
          "METAMORPHOSIS / 04",
          "ARCHITECTURAL OUTERWEAR",
          "INTERACTIVE 3D ARCHIVE",
          "YOUR STYLE. YOUR RULES.",
        ]}
        className="bg-void text-bone"
      />

      {/* ================================================================= */}
      {/* 2. IMMERSIVE CAMPAIGN SPLIT-SCREEN SECTION                        */}
      {/* ================================================================= */}
      <section className="relative mx-auto max-w-[1680px] px-4 py-24 sm:px-6 lg:px-10 lg:py-36">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
            <div>
              <p className="font-tech-meta text-acid">CAMPAIGN 04 — EDITORIAL</p>
              <SplitRevealText
                text="SHAPED FOR STILLNESS AND VELOCITY"
                className="mt-4 font-display text-4xl uppercase leading-[0.92] text-bone sm:text-5xl lg:text-6xl"
              />
              <p className="mt-6 font-editorial-serif text-2xl italic text-silver sm:text-3xl">
                Where brutalist concrete meets liquid chrome.
              </p>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-silver/80 sm:text-base">
                {SEED_CAMPAIGNS[0].summary}
              </p>
            </div>

            <div className="mt-10 space-y-6">
              <div className="grid grid-cols-2 gap-6 border-t border-hairline pt-6 font-tech-meta text-[10px]">
                <div>
                  <span className="text-mist">Location</span>
                  <p className="mt-1 text-bone">Berlin / Tokyo</p>
                </div>
                <div>
                  <span className="text-mist">Discipline</span>
                  <p className="mt-1 text-bone">3L Ripstop · Wool · Steel</p>
                </div>
              </div>
              <Link
                href="/campaigns/metamorphosis-04"
                className="editorial-link inline-flex items-center gap-2 font-tech-meta text-bone hover:text-acid"
              >
                Read Full Campaign Story <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 sm:gap-6 lg:col-span-7">
            <div className="col-span-7 pt-0">
              <ClipImageReveal
                src={MEDIA.campaignSplit1}
                alt="Editorial portrait in architectural black wool coat"
                className="aspect-[3/4] border border-hairline"
                imgClassName="monarch-photo"
              />
              <p className="mt-2 font-tech-meta text-[9px] text-mist">FIG. 01 — SILHOUETTE-09</p>
            </div>
            <div className="col-span-5 pt-16 sm:pt-28">
              <ParallaxFrame
                src={MEDIA.campaignSplit2}
                alt="Monochrome hardware and fabric detail"
                className="aspect-[3/4] border border-hairline"
                imgClassName="monarch-photo"
                speed={32}
              />
              <p className="mt-2 font-tech-meta text-[9px] text-mist">FIG. 02 — CHROME DETAIL</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. ASYMMETRIC COLLECTION SHOWCASE                                 */}
      {/* ================================================================= */}
      <section className="border-t border-hairline bg-void py-24 lg:py-32">
        <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-tech-meta text-acid">SELECTED GARMENTS / CONCEPT DROP</p>
              <SplitRevealText
                text="COLLECTION 04"
                className="mt-2 font-display text-4xl uppercase text-bone sm:text-6xl lg:text-7xl"
              />
            </div>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-3 border border-hairline px-6 py-3.5 font-tech-meta text-bone transition-colors hover:border-acid hover:bg-acid hover:text-obsidian"
            >
              View Full Catalogue ({catalogProducts.length})
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Asymmetric staggered product layout */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            {featuredProducts.map((product, idx) => (
              <div
                key={product.id}
                className={cn(
                  idx === 1 && "lg:mt-16",
                  idx === 4 && "lg:mt-12",
                  idx === 3 && "lg:-mt-6"
                )}
              >
                <ProductCard
                  product={product}
                  aspectClass={idx % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/5]"}
                />
              </div>
            ))}
          </div>

          {/* Collection Quick Links */}
          <div className="mt-24 grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-4">
            {SEED_COLLECTIONS.map((col, idx) => (
              <Link
                key={col.id}
                href={`/shop/collections/${col.slug}`}
                className="group flex flex-col justify-between bg-obsidian p-6 transition-colors hover:bg-charcoal"
              >
                <div className="flex items-center justify-between font-tech-meta text-[10px] text-mist">
                  <span>0{idx + 1} / {col.season}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-acid" />
                </div>
                <div className="mt-10">
                  <h3 className="font-display text-xl uppercase text-bone group-hover:text-acid">
                    {col.name}
                  </h3>
                  <p className="mt-1 text-xs text-silver/75">{col.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. SIGNATURE INTERACTIVE 3D PRODUCT SHOWCASE                      */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden border-t border-hairline bg-obsidian py-24 lg:py-36">
        <div className="monarch-grid-bg pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
          <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-tech-meta text-acid">
                <Box className="h-3.5 w-3.5" /> SIGNATURE 3D LAB
              </p>
              <SplitRevealText
                text="INSPECT EVERY SURFACE"
                className="mt-3 font-display text-4xl uppercase text-bone sm:text-6xl lg:text-7xl"
              />
            </div>
            <p className="max-w-md text-sm leading-relaxed text-silver/80 lg:col-span-5 lg:justify-self-end">
              Real-time procedural 3D hardware studies. Orbit 360°, switch anodized colorways, compare surface coatings, toggle wireframe geometry, and inspect CNC specifications.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Object Selector List */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-4">
              <div className="divide-y divide-hairline border-y border-hairline">
                {STUDIO_3D_OBJECTS.map((obj, idx) => {
                  const active = idx === activeObjectIdx;
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => setActiveObjectIdx(idx)}
                      className={cn(
                        "flex w-full items-start justify-between gap-4 py-6 text-left transition-colors",
                        active ? "text-bone" : "text-mist hover:text-bone/85"
                      )}
                    >
                      <div>
                        <span
                          className={cn(
                            "font-mono text-[10px] tracking-[0.14em]",
                            active ? "text-acid" : "text-mist"
                          )}
                        >
                          {obj.code}
                        </span>
                        <h3 className="mt-1 font-display text-2xl uppercase">{obj.name}</h3>
                        <p className="mt-1 text-xs text-silver/75">{obj.subtitle}</p>
                        {active && (
                          <p className="mt-3 max-w-sm text-sm leading-relaxed text-silver/85">
                            {obj.note}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-xs">
                        {formatPrice(obj.price_cents)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => active3DProduct && addToCart(active3DProduct)}
                  className="flex-1 bg-acid px-6 py-4 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone"
                >
                  Add to Bag — {formatPrice(active3DObject.price_cents)}
                </button>
                <Link
                  href={`/product/${active3DObject.slug}`}
                  className="flex items-center justify-center border border-hairline px-5 py-4 font-tech-meta text-bone transition-colors hover:border-acid hover:text-acid"
                >
                  Full Page <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* 3D Canvas Stage */}
            <div className="lg:col-span-8">
              <ProductViewer3D
                preset={active3DObject.preset}
                title={`${active3DObject.code} // ${active3DObject.name}`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. HORIZONTAL SCROLLING BRAND IDENTITY SECTION                    */}
      {/* ================================================================= */}
      <section ref={horizontalRef} className="relative h-[260vh] border-t border-hairline bg-void">
        <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden py-20 lg:py-24">
          <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between px-4 sm:px-6 lg:px-10">
            <div className="flex items-center gap-4">
              <MonarchWingMark className="h-9 w-12 text-bone" />
              <div>
                <p className="font-tech-meta text-acid">MANIFESTO / IDENTITY</p>
                <p className="font-mono text-xs text-mist">SCROLL TO TRAVERSE</p>
              </div>
            </div>
            <p className="hidden font-editorial-serif text-2xl italic text-silver/80 md:block">
              Independent. Experimental. Permanent.
            </p>
          </div>

          <motion.div
            style={{ x: horizX }}
            className="flex w-max items-stretch gap-8 px-4 sm:px-6 lg:gap-12 lg:px-10"
          >
            {/* Opening Oversized Slide */}
            <div className="flex w-[85vw] shrink-0 flex-col justify-center sm:w-[60vw] lg:w-[44vw]">
              <h2 className="font-editorial-display text-[clamp(3rem,8vw,7.5rem)] uppercase leading-[0.88] text-bone">
                DESIGN
                <br />
                <span className="text-stroke-bone">WITHOUT</span>
                <br />
                <span className="text-acid">PERMISSION</span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-silver/80 sm:text-base">
                MONARCH STUDIO exists at the intersection of luxury tailoring, brutalist architecture, and interactive digital craft.
              </p>
            </div>

            {IDENTITY_PILLARS.map((pillar) => (
              <div
                key={pillar.num}
                className="grid w-[86vw] shrink-0 grid-cols-1 overflow-hidden border border-hairline bg-obsidian sm:w-[70vw] md:grid-cols-2 lg:w-[52vw]"
              >
                <div className="relative h-60 overflow-hidden md:h-auto">
                  <img
                    src={pillar.image}
                    alt={pillar.title}
                    className="monarch-photo h-full w-full object-cover"
                    loading="eager"
                  />
                  <span className="absolute top-4 left-4 bg-obsidian/80 px-2.5 py-1 font-mono text-[10px] text-acid backdrop-blur-sm">
                    {pillar.num}
                  </span>
                </div>
                <div className="flex flex-col justify-between p-6 lg:p-10">
                  <div>
                    <p className="font-tech-meta text-mist">PILLAR {pillar.num}</p>
                    <h3 className="mt-2 font-display text-3xl uppercase text-bone lg:text-4xl">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 font-editorial-serif text-2xl italic text-acid">
                      {pillar.serif}
                    </p>
                  </div>
                  <p className="mt-6 text-sm leading-relaxed text-silver/80">{pillar.copy}</p>
                </div>
              </div>
            ))}
          </motion.div>

          <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10">
            <div className="h-px w-full bg-hairline">
              <motion.div
                style={{ scaleX: horizProgress }}
                className="h-full origin-left bg-acid"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. JOURNAL DISPATCHES                                             */}
      {/* ================================================================= */}
      <section className="border-t border-hairline bg-obsidian py-24 lg:py-32">
        <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-tech-meta text-acid">STUDIO JOURNAL</p>
              <h2 className="mt-2 font-display text-4xl uppercase text-bone sm:text-5xl">
                Field Notes &amp; Studies
              </h2>
            </div>
            <Link
              href="/journal"
              className="editorial-link font-tech-meta text-bone hover:text-acid"
            >
              All Articles <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {SEED_JOURNAL.map((article) => (
              <Link
                key={article.id}
                href={`/journal/${article.slug}`}
                className="group flex flex-col border-b border-hairline pb-6"
              >
                <div className="aspect-[16/10] overflow-hidden border border-hairline bg-charcoal">
                  <img
                    src={article.cover_image}
                    alt={article.title}
                    loading="eager"
                    className="monarch-photo h-full w-full object-cover group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-center gap-3 font-tech-meta text-[10px] text-mist">
                  <span className="text-acid">{article.category}</span>
                  <span>/</span>
                  <span>{article.read_time_minutes} MIN READ</span>
                </div>
                <h3 className="mt-2 font-display text-2xl uppercase leading-tight text-bone transition-colors group-hover:text-acid">
                  {article.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-silver/75">{article.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. FINAL CAMPAIGN CTA — "YOUR STYLE. YOUR RULES."                 */}
      {/* ================================================================= */}
      <section className="relative flex min-h-[82vh] items-center justify-center overflow-hidden border-t border-hairline py-24">
        <ParallaxFrame
          src={MEDIA.campaignFinal}
          alt="MONARCH STUDIO Campaign Finale"
          className="absolute inset-0 h-full w-full"
          speed={60}
        />
        <div className="pointer-events-none absolute inset-0 bg-obsidian/65" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/70" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
          <p className="font-tech-meta text-acid">END OF CHAPTER 04</p>
          <h2 className="mt-4 font-editorial-display text-[clamp(2.8rem,9vw,8.5rem)] font-bold uppercase leading-[0.88] text-bone">
            YOUR STYLE.
            <br />
            <span className="text-acid">YOUR RULES.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-lg font-editorial-serif text-xl italic text-bone/90 sm:text-2xl">
            Every silhouette is an argument against the ordinary.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/shop">
              <MagneticButton className="gap-3 bg-acid px-9 py-4 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone">
                Enter the Shop <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </Link>
            <Link
              href="/about"
              className="border border-bone/40 bg-obsidian/45 px-8 py-4 font-tech-meta text-bone backdrop-blur-md transition-colors hover:border-acid hover:text-acid"
            >
              Our Philosophy
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

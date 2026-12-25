import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MEDIA } from "@/lib/media";
import { ClipImageReveal, MonarchWingMark, SplitRevealText } from "@/components/motion/MotionPrimitives";

export const metadata = {
  title: "About MONARCH STUDIO",
  description: "Independent experimental fashion and architectural streetwear house.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <section className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <div className="border-b border-hairline pb-12">
          <div className="flex items-center gap-4">
            <MonarchWingMark className="h-10 w-14 text-bone" />
            <p className="font-tech-meta text-acid">ABOUT / STUDIO IDENTITY</p>
          </div>
          <SplitRevealText
            text="GARMENTS AS ARCHITECTURE"
            immediate
            as="h1"
            className="mt-6 font-editorial-display text-4xl uppercase text-bone sm:text-6xl lg:text-8xl"
          />
          <p className="mt-6 max-w-2xl font-editorial-serif text-2xl italic text-silver sm:text-3xl">
            Wear your perspective. Engineered between Berlin, Tokyo, and New York.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ClipImageReveal
              src={MEDIA.aboutAtelier}
              alt="MONARCH STUDIO Atelier"
              className="aspect-[16/10] border border-hairline"
              imgClassName="monarch-photo"
            />
          </div>
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="space-y-5 text-sm leading-relaxed text-silver/85 sm:text-base">
              <p>
                MONARCH STUDIO began as an independent material research lab obsessed with a single question: how can technical outerwear carry the emotional permanence of sculptural architecture?
              </p>
              <p>
                Every silhouette rejects seasonal clutter. We work in small numbered runs pairing high-density Japanese cotton, double-faced virgin wool, and 3-layer weatherproof ripstop with precision CNC hardware finished in brushed silver and matte obsidian.
              </p>
              <p>
                Our digital flagship mirrors our physical garments — direct, spatial, and stripped of conventional e-commerce templates.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-hairline pt-6 font-tech-meta text-[10px]">
              <div>
                <p className="text-acid">04</p>
                <p className="mt-1 text-mist">Collections</p>
              </div>
              <div>
                <p className="text-acid">620gsm</p>
                <p className="mt-1 text-mist">Core Fleece</p>
              </div>
              <div>
                <p className="text-acid">3D</p>
                <p className="mt-1 text-mist">Interactive Lab</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-px border border-hairline bg-hairline md:grid-cols-3">
          {[
            { num: "01", title: "Independent Form", text: "Zero trend-chasing cycles. Every block evolves organically across chapters." },
            { num: "02", title: "Tactile Brutalism", text: "Raw seam exposure, articulated pleats, and high-contrast bone-to-obsidian palettes." },
            { num: "03", title: "Digital Craft", text: "Real-time 3D inspection lets wearers study surface finish and hardware before production." },
          ].map((item) => (
            <div key={item.num} className="bg-void p-8 lg:p-10">
              <p className="font-mono text-xs text-acid">{item.num}</p>
              <h2 className="mt-4 font-display text-2xl uppercase text-bone">{item.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-silver/80">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border border-hairline bg-void p-8 sm:p-12">
          <div>
            <p className="font-tech-meta text-acid">NEXT CHAPTER</p>
            <h2 className="mt-2 font-display text-3xl uppercase text-bone sm:text-4xl">
              Explore Collection 04
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-acid px-7 py-4 font-tech-meta font-semibold text-obsidian hover:bg-bone"
          >
            Enter Shop <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

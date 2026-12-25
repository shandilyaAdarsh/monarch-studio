import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getAllCampaigns } from "@/lib/repository";

export const metadata = {
  title: "Campaigns",
  description: "Visual campaigns and seasonal studies from MONARCH STUDIO.",
};

export default function CampaignsPage() {
  const campaigns = getAllCampaigns();
  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <div className="mb-14 border-b border-hairline pb-8">
          <p className="font-tech-meta text-acid">VISUAL ARCHIVE</p>
          <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-6xl lg:text-7xl">
            CAMPAIGNS
          </h1>
        </div>

        <div className="space-y-16">
          {campaigns.map((cmp, idx) => (
            <Link
              key={cmp.id}
              href={`/campaigns/${cmp.slug}`}
              className="group grid grid-cols-1 gap-8 border-b border-hairline pb-16 lg:grid-cols-12"
            >
              <div className={`lg:col-span-7 ${idx % 2 === 1 ? "lg:order-2" : ""}`}>
                <div className="aspect-[16/10] overflow-hidden border border-hairline bg-charcoal">
                  <img
                    src={cmp.hero_image}
                    alt={cmp.title}
                    className="monarch-photo h-full w-full object-cover group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="font-tech-meta text-acid">0{idx + 1} / {cmp.season}</p>
                  <h2 className="mt-3 font-display text-3xl uppercase text-bone transition-colors group-hover:text-acid sm:text-5xl">
                    {cmp.title}
                  </h2>
                  <p className="mt-3 font-editorial-serif text-2xl italic text-silver">
                    {cmp.tagline}
                  </p>
                  <p className="mt-5 text-sm leading-relaxed text-silver/80">{cmp.summary}</p>
                </div>
                <div className="mt-8 flex items-center justify-between font-tech-meta text-[10px] text-mist">
                  <span>{cmp.location}</span>
                  <span className="inline-flex items-center gap-1 text-bone group-hover:text-acid">
                    Explore <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

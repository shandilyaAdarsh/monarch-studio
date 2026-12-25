import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getAllCampaigns, getCampaignBySlug } from "@/lib/repository";

export function generateStaticParams() {
  return getAllCampaigns().map((c) => ({ slug: c.slug }));
}

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);
  if (!campaign) notFound();

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <Link href="/campaigns" className="mb-8 inline-flex items-center gap-2 font-tech-meta text-[10px] text-mist hover:text-acid">
          <ArrowLeft className="h-3.5 w-3.5" /> All Campaigns
        </Link>

        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-tech-meta text-acid">{campaign.season} · {campaign.location}</p>
            <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-6xl lg:text-8xl">
              {campaign.title}
            </h1>
          </div>
          <div className="font-tech-meta text-[10px] text-mist lg:col-span-4 lg:text-right">
            <p>Photography</p>
            <p className="mt-1 text-bone">{campaign.photographer}</p>
          </div>
        </div>

        <div className="aspect-[16/9] overflow-hidden border border-hairline bg-charcoal">
          <img src={campaign.hero_image} alt={campaign.title} className="monarch-photo h-full w-full object-cover" />
        </div>

        <p className="mt-12 max-w-3xl font-editorial-serif text-2xl italic leading-snug text-bone sm:text-4xl">
          &ldquo;{campaign.tagline}&rdquo;
        </p>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-silver/85">
          {campaign.summary}
        </p>

        <div className="mt-16 space-y-16">
          {campaign.body_sections.map((sec, i) => (
            <div key={sec.heading} className="grid grid-cols-1 items-center gap-10 border-t border-hairline pt-12 lg:grid-cols-12">
              <div className={`lg:col-span-5 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                <h2 className="font-display text-3xl uppercase text-bone">{sec.heading}</h2>
                <p className="mt-4 text-sm leading-relaxed text-silver/80 sm:text-base">{sec.copy}</p>
              </div>
              {sec.image && (
                <div className="lg:col-span-7">
                  <div className="aspect-[4/3] overflow-hidden border border-hairline">
                    <img src={sec.image} alt={sec.heading} className="monarch-photo h-full w-full object-cover" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {campaign.gallery.map((src, i) => (
            <div key={src} className="aspect-[3/4] overflow-hidden border border-hairline bg-charcoal">
              <img src={src} alt={`${campaign.title} plate ${i + 1}`} className="monarch-photo h-full w-full object-cover" />
            </div>
          ))}
        </div>

        <div className="mt-16 flex justify-end">
          <Link
            href={`/shop/collections/${campaign.slug}`}
            className="inline-flex items-center gap-3 bg-acid px-8 py-4 font-tech-meta font-semibold text-obsidian hover:bg-bone"
          >
            Shop This Campaign <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

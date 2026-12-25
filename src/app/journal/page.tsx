import Link from "next/link";
import { getAllJournalArticles } from "@/lib/repository";

export const metadata = {
  title: "Journal",
  description: "Material research, architecture essays, and field dispatches.",
};

export default function JournalPage() {
  const articles = getAllJournalArticles();
  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <div className="mb-14 border-b border-hairline pb-8">
          <p className="font-tech-meta text-acid">EDITORIAL &amp; RESEARCH</p>
          <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-6xl lg:text-7xl">
            JOURNAL
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {articles.map((art) => (
            <Link key={art.id} href={`/journal/${art.slug}`} className="group flex flex-col border-b border-hairline pb-8">
              <div className="aspect-[4/3] overflow-hidden border border-hairline bg-charcoal">
                <img
                  src={art.cover_image}
                  alt={art.title}
                  className="monarch-photo h-full w-full object-cover group-hover:scale-105"
                />
              </div>
              <div className="mt-5 flex items-center gap-3 font-tech-meta text-[10px] text-mist">
                <span className="text-acid">{art.category}</span>
                <span>/</span>
                <span>{art.read_time_minutes} MIN READ</span>
              </div>
              <h2 className="mt-2 font-display text-2xl uppercase leading-tight text-bone group-hover:text-acid">
                {art.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-silver/80">{art.excerpt}</p>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-mist">
                By {art.author}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

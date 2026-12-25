import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAllJournalArticles, getJournalBySlug } from "@/lib/repository";

export function generateStaticParams() {
  return getAllJournalArticles().map((a) => ({ slug: a.slug }));
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getJournalBySlug(slug);
  if (!article) notFound();

  return (
    <article className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
        <Link href="/journal" className="mb-8 inline-flex items-center gap-2 font-tech-meta text-[10px] text-mist hover:text-acid">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Journal
        </Link>

        <div className="flex items-center gap-3 font-tech-meta text-[10px] text-mist">
          <span className="text-acid">{article.category}</span>
          <span>/</span>
          <span>{article.read_time_minutes} MIN READ</span>
          <span>/</span>
          <span>{article.author}</span>
        </div>

        <h1 className="mt-4 font-display text-4xl uppercase leading-[0.95] text-bone sm:text-5xl lg:text-6xl">
          {article.title}
        </h1>
        <p className="mt-5 font-editorial-serif text-2xl italic text-silver">
          {article.excerpt}
        </p>

        <div className="mt-10 aspect-[16/10] overflow-hidden border border-hairline bg-charcoal">
          <img src={article.cover_image} alt={article.title} className="monarch-photo h-full w-full object-cover" />
        </div>

        <div className="mt-12 space-y-6 text-base leading-relaxed text-silver/90">
          {article.content.map((block, idx) => {
            if (block.type === "heading") {
              return (
                <h2 key={idx} className="pt-6 font-display text-2xl uppercase text-bone sm:text-3xl">
                  {block.text}
                </h2>
              );
            }
            if (block.type === "quote") {
              return (
                <blockquote
                  key={idx}
                  className="my-8 border-l-2 border-acid pl-6 font-editorial-serif text-2xl italic text-bone sm:text-3xl"
                >
                  &ldquo;{block.text}&rdquo;
                </blockquote>
              );
            }
            return <p key={idx}>{block.text}</p>;
          })}
        </div>
      </div>
    </article>
  );
}

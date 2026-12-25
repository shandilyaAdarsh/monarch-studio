import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 pt-24 text-center">
      <p className="font-tech-meta text-acid">ERROR 404</p>
      <h1 className="mt-3 font-editorial-display text-6xl uppercase text-bone sm:text-9xl">
        VOID
      </h1>
      <p className="mt-4 max-w-md text-sm text-mist">
        The garment or campaign plate you requested is outside the active archive.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 bg-acid px-7 py-3.5 font-tech-meta font-semibold text-obsidian hover:bg-bone"
      >
        Return Home <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

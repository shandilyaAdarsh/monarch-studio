export const metadata = {
  title: "Terms of Use",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
        <p className="font-tech-meta text-acid">LEGAL / 02</p>
        <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-6xl">
          TERMS OF USE
        </h1>
        <div className="mt-12 space-y-8 border-t border-hairline pt-10 text-sm leading-relaxed text-silver/85">
          <section>
            <h2 className="font-display text-2xl uppercase text-bone">Concept Showcase Disclaimer</h2>
            <p className="mt-2">
              MONARCH STUDIO merchandise, SKU identifiers, stock counts, and prices displayed in this preview environment represent concept editions and placeholder catalog data until commercial inventory is released.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl uppercase text-bone">Orders &amp; Payments</h2>
            <p className="mt-2">
              No payment is processed or charged unless a live payment provider confirms authorization. Demo orders generate local reference codes strictly for testing checkout flows and order history interfaces.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl uppercase text-bone">Intellectual Property</h2>
            <p className="mt-2">
              All typography compositions, interactive 3D procedural objects, shaders, and editorial code architecture remain property of MONARCH STUDIO.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

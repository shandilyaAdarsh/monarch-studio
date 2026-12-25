export const metadata = {
  title: "Shipping & Returns",
};

export default function ShippingReturnsPage() {
  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
        <p className="font-tech-meta text-acid">CLIENT POLICIES</p>
        <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-6xl">
          SHIPPING &amp; RETURNS
        </h1>
        <div className="mt-12 space-y-10 border-t border-hairline pt-10 text-sm leading-relaxed text-silver/85">
          <section>
            <h2 className="font-display text-2xl uppercase text-bone">Global Dispatch</h2>
            <p className="mt-3">
              Orders placed during production drops ship from our Berlin fulfillment studio within 2 business days. Complimentary Standard Courier applies automatically on all orders over $400 USD.
            </p>
          </section>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { title: "Standard Courier", time: "4–6 Business Days", price: "$15 / Free $400+" },
              { title: "Express Priority", time: "2–3 Business Days", price: "$30" },
              { title: "Atelier Direct", time: "Next Business Day", price: "$45" },
            ].map((tier) => (
              <div key={tier.title} className="border border-hairline bg-void p-5">
                <p className="font-tech-meta text-[10px] text-acid">{tier.title}</p>
                <p className="mt-2 text-bone">{tier.time}</p>
                <p className="mt-1 font-mono text-xs text-mist">{tier.price}</p>
              </div>
            ))}
          </section>
          <section>
            <h2 className="font-display text-2xl uppercase text-bone">Returns &amp; Exchanges</h2>
            <p className="mt-3">
              Unworn garments retaining all original woven tags, hardware protective film, and rigid dust bags may be returned within 14 days of delivery for full refund or size exchange. Footwear must show zero sole wear.
            </p>
          </section>
          <section className="border border-acid/40 bg-void p-5 text-xs">
            <strong className="text-acid">Concept Preview Note:</strong> This storefront is a design and engineering showcase using concept editions. No live shipments or charges are generated unless payment and fulfillment credentials are connected.
          </section>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
        <p className="font-tech-meta text-acid">LEGAL / 01</p>
        <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-6xl">
          PRIVACY POLICY
        </h1>
        <div className="mt-12 space-y-8 border-t border-hairline pt-10 text-sm leading-relaxed text-silver/85">
          <section>
            <h2 className="font-display text-2xl uppercase text-bone">Data Collection</h2>
            <p className="mt-2">
              In production deployments with Supabase Auth and PostgreSQL enabled, MONARCH STUDIO stores account credentials securely via Supabase Auth and limits database reads and writes strictly through Row Level Security (RLS) policies scoped to the authenticated user.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl uppercase text-bone">Local Demo Storage</h2>
            <p className="mt-2">
              When external database credentials are omitted, shopping bag contents, wishlist selections, and demo checkout records are persisted solely inside your browser&apos;s local storage and are never transmitted to third-party servers.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl uppercase text-bone">Payment Security</h2>
            <p className="mt-2">
              Secret keys are never exposed to client bundles. Live test-mode card transactions, when configured, are handled directly on Stripe-hosted Checkout infrastructure.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

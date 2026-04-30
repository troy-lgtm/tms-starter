import Link from 'next/link';

const BRAND = process.env.TMS_BRAND_NAME || 'Your Logistics Co';

export default function HomePage() {
  return (
    <div>
      <section className="py-16">
        <h1 className="text-4xl font-semibold tracking-tight">
          Ship freight under the {BRAND} brand.
        </h1>
        <p className="mt-4 text-neutral-400 max-w-2xl">
          Quote LTL and FTL in seconds, book against the Warp network, and track every shipment from one
          dashboard. Powered by the Warp freight rails — pricing, capacity, and execution all live.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href="/quote"
            className="px-5 py-3 rounded-md bg-[var(--accent)] text-black font-medium hover:opacity-90"
          >
            Get a quote
          </Link>
          <Link
            href="/bot"
            className="px-5 py-3 rounded-md border border-[var(--border)] hover:bg-[var(--muted)]"
          >
            Ask the assistant
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4 mt-8">
        {tiles.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="rounded-xl border border-[var(--border)] bg-[var(--muted)] p-5 hover:border-neutral-500 transition"
          >
            <div className="text-sm text-neutral-400">{t.kicker}</div>
            <div className="mt-1 text-lg font-medium">{t.title}</div>
            <div className="mt-3 text-sm text-neutral-500">{t.body}</div>
          </Link>
        ))}
      </section>
    </div>
  );
}

const tiles = [
  {
    kicker: 'Rate',
    title: 'Quote a shipment',
    body: 'LTL pallets, dimensions, accessorials. Live rates from the Warp network.',
    href: '/quote',
  },
  {
    kicker: 'Track',
    title: 'Active shipments',
    body: 'Real-time status, ETAs, and proof of delivery for every load.',
    href: '/shipments',
  },
  {
    kicker: 'Ask',
    title: 'Cluster assistant',
    body: 'A vertical-trained assistant your customers can talk to. Powered by Warp data.',
    href: '/bot',
  },
];

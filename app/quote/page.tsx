'use client';

import { useState } from 'react';

type Quote = { carrier: string; total: number; transitDays: number; serviceLevel: string };

export default function QuotePage() {
  const [form, setForm] = useState({
    originZip: '90001',
    destinationZip: '10001',
    pallets: 2,
    weightPerPallet: 500,
    liftgateDelivery: false,
    residentialDelivery: false,
  });
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [bookingUrl, setBookingUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setQuotes(null);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Quote failed');
      setQuotes(json.quotes);
      setBookingUrl(json.bookingUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quote failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-10">
      <div>
        <h1 className="text-2xl font-semibold">Quote LTL</h1>
        <p className="text-sm text-neutral-400 mt-1">Live rates from the Warp network.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Origin ZIP" value={form.originZip} onChange={(v) => setForm({ ...form, originZip: v })} />
            <Field label="Destination ZIP" value={form.destinationZip} onChange={(v) => setForm({ ...form, destinationZip: v })} />
            <Field
              label="Pallets"
              type="number"
              value={String(form.pallets)}
              onChange={(v) => setForm({ ...form, pallets: Number(v) })}
            />
            <Field
              label="Weight per pallet (lbs)"
              type="number"
              value={String(form.weightPerPallet)}
              onChange={(v) => setForm({ ...form, weightPerPallet: Number(v) })}
            />
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <Toggle
              label="Liftgate at delivery"
              checked={form.liftgateDelivery}
              onChange={(v) => setForm({ ...form, liftgateDelivery: v })}
            />
            <Toggle
              label="Residential delivery"
              checked={form.residentialDelivery}
              onChange={(v) => setForm({ ...form, residentialDelivery: v })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-5 py-3 rounded-md bg-[var(--accent)] text-black font-medium hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Pricing…' : 'Get rates'}
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-sm uppercase tracking-wider text-neutral-500">Results</h2>
        {error && <div className="mt-4 p-3 rounded border border-red-800 bg-red-950/40 text-red-200 text-sm">{error}</div>}
        {!quotes && !error && <div className="mt-4 text-neutral-500 text-sm">Enter shipment details to see live rates.</div>}
        {quotes && quotes.length === 0 && (
          <div className="mt-4 text-neutral-400 text-sm">No coverage on that lane right now.</div>
        )}
        {quotes && quotes.length > 0 && (
          <ul className="mt-4 space-y-2">
            {quotes.map((q, i) => (
              <li key={i} className="rounded-lg border border-[var(--border)] bg-[var(--muted)] p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-neutral-400">{q.serviceLevel}</div>
                  <div className="font-semibold">${q.total.toFixed(2)}</div>
                </div>
                {q.transitDays > 0 && (
                  <div className="text-xs text-neutral-500 mt-1">
                    {q.transitDays} business day{q.transitDays === 1 ? '' : 's'} transit
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {bookingUrl && (
          <a
            href={bookingUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block px-5 py-3 rounded-md border border-[var(--border)] hover:bg-[var(--muted)] text-sm"
          >
            Book this shipment →
          </a>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-neutral-500">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full px-3 py-2 rounded bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-neutral-400"
      />
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-[var(--accent)]"
      />
      <span>{label}</span>
    </label>
  );
}

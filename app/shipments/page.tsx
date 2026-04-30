type Shipment = {
  id: string;
  origin: string;
  destination: string;
  status: 'Booked' | 'Picked up' | 'In transit' | 'Out for delivery' | 'Delivered';
  carrier: string;
  eta: string;
};

const PLACEHOLDER: Shipment[] = [
  { id: 'WRP-1042', origin: 'Los Angeles, CA', destination: 'New York, NY', status: 'In transit', carrier: 'Network LTL', eta: 'Apr 30' },
  { id: 'WRP-1041', origin: 'Dallas, TX', destination: 'Atlanta, GA', status: 'Out for delivery', carrier: 'Box truck', eta: 'Today' },
  { id: 'WRP-1040', origin: 'Seattle, WA', destination: 'Portland, OR', status: 'Delivered', carrier: 'Cargo van', eta: 'Apr 28' },
];

export default function ShipmentsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Shipments</h1>
      <p className="text-sm text-neutral-400 mt-1">
        Live status from the Warp network. Updates flow in via the{' '}
        <code className="text-xs px-1 py-0.5 rounded bg-[var(--muted)] border border-[var(--border)]">/api/webhooks</code>{' '}
        endpoint.
      </p>

      <table className="w-full mt-8 text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-neutral-500 border-b border-[var(--border)]">
            <th className="py-3 pr-4">Shipment</th>
            <th className="py-3 pr-4">Lane</th>
            <th className="py-3 pr-4">Carrier</th>
            <th className="py-3 pr-4">Status</th>
            <th className="py-3 pr-4">ETA</th>
          </tr>
        </thead>
        <tbody>
          {PLACEHOLDER.map((s) => (
            <tr key={s.id} className="border-b border-[var(--border)] hover:bg-[var(--muted)]">
              <td className="py-3 pr-4 font-medium">{s.id}</td>
              <td className="py-3 pr-4 text-neutral-400">
                {s.origin} → {s.destination}
              </td>
              <td className="py-3 pr-4 text-neutral-400">{s.carrier}</td>
              <td className="py-3 pr-4">
                <StatusPill status={s.status} />
              </td>
              <td className="py-3 pr-4 text-neutral-400">{s.eta}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="text-xs text-neutral-500 mt-6">
        These are placeholder rows. Wire <code className="px-1 py-0.5 rounded bg-[var(--muted)] border border-[var(--border)]">/api/webhooks</code> to a database
        to persist real shipment events.
      </p>
    </div>
  );
}

function StatusPill({ status }: { status: Shipment['status'] }) {
  const color =
    status === 'Delivered' ? 'bg-green-900/40 text-green-200 border-green-800'
    : status === 'Out for delivery' ? 'bg-orange-900/40 text-orange-200 border-orange-800'
    : status === 'In transit' ? 'bg-blue-900/40 text-blue-200 border-blue-800'
    : 'bg-neutral-800 text-neutral-300 border-neutral-700';
  return <span className={`text-xs px-2 py-0.5 rounded-full border ${color}`}>{status}</span>;
}

'use client';

import { useState } from 'react';
import { CLUSTERS, type ClusterId } from '@/lib/clusters';

function ToolCallPill({ event }: { event: ToolEvent }) {
  const result = event.result as { cheapest?: { total: number; transitDays: number }; optionCount?: number; bookingUrl?: string; note?: string; error?: string };
  const summary = result?.error
    ? `Quote API error: ${result.error}`
    : result?.note
      ? result.note
      : result?.cheapest
        ? `${result.optionCount} options, cheapest $${result.cheapest.total.toFixed(2)}${result.cheapest.transitDays ? `, ${result.cheapest.transitDays}d transit` : ''}`
        : 'Quoted';
  return (
    <div className="text-xs text-neutral-400 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--muted)] inline-flex items-center gap-2">
      <span className="text-[var(--accent)]">→</span>
      <span>Called <code className="text-neutral-300">{event.name}</code></span>
      <span className="text-neutral-500">·</span>
      <span>{summary}</span>
    </div>
  );
}

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  toolEvents?: ToolEvent[];
};

type ToolEvent = {
  type: 'tool_use';
  name: string;
  input: Record<string, unknown>;
  result: unknown;
};

const ENABLED: ClusterId[] = ['cross_country_ltl', 'ecommerce', 'local_ltl'];

export default function BotPage() {
  const [cluster, setCluster] = useState<ClusterId>('cross_country_ltl');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const next = [...messages, { role: 'user' as const, content: text }];
    setMessages(next);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cluster, messages: next }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Bot request failed');
      setMessages([...next, { role: 'assistant', content: json.reply, toolEvents: json.toolEvents }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bot request failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid md:grid-cols-[220px_1fr] gap-8">
      <aside>
        <h2 className="text-xs uppercase tracking-wider text-neutral-500">Cluster</h2>
        <div className="mt-3 space-y-1">
          {ENABLED.map((id) => {
            const c = CLUSTERS[id];
            const active = id === cluster;
            return (
              <button
                key={id}
                onClick={() => {
                  setCluster(id);
                  setMessages([]);
                }}
                className={`w-full text-left px-3 py-2 rounded-md text-sm border ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--muted)]'
                    : 'border-transparent hover:bg-[var(--muted)]'
                }`}
              >
                <div className="font-medium">{c.label}</div>
                <div className="text-xs text-neutral-500 mt-0.5">{c.tagline}</div>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="min-h-[60vh] flex flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto">
          {messages.length === 0 && (
            <div className="space-y-4">
              <div className="text-neutral-400 text-sm">
                Ask the <span className="text-neutral-200">{CLUSTERS[cluster].label.toLowerCase()}</span>{' '}
                assistant about lanes, accessorials, transit times, or capacity. Examples customers
                actually ask:
              </div>
              <div className="space-y-3">
                {CLUSTERS[cluster].demoExchanges.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(ex.question)}
                    className="w-full text-left rounded-lg border border-[var(--border)] bg-[var(--muted)] p-4 hover:border-neutral-500 transition"
                  >
                    <div className="text-sm font-medium">{ex.question}</div>
                    <div className="text-xs text-neutral-500 mt-2 line-clamp-2">{ex.answer}</div>
                    <div className="text-xs text-[var(--accent)] mt-2">Click to try →</div>
                  </button>
                ))}
              </div>
              <div className="text-xs text-neutral-600 pt-2">
                Live answers require <code className="px-1 py-0.5 rounded bg-[var(--muted)] border border-[var(--border)]">ANTHROPIC_API_KEY</code>{' '}
                in your environment. The example answers above are static — once you add the key, real
                answers come from Claude with the cluster system prompt and live calls to the Warp rate
                API.
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'ml-auto max-w-[80%]' : 'mr-auto max-w-[80%]'}>
              {m.toolEvents && m.toolEvents.length > 0 && (
                <div className="mb-2 space-y-1">
                  {m.toolEvents.map((ev, j) => (
                    <ToolCallPill key={j} event={ev} />
                  ))}
                </div>
              )}
              <div
                className={`px-4 py-3 rounded-lg ${
                  m.role === 'user'
                    ? 'bg-[var(--accent)] text-black'
                    : 'bg-[var(--muted)] border border-[var(--border)]'
                }`}
              >
                <div className="text-sm whitespace-pre-wrap">{m.content}</div>
              </div>
            </div>
          ))}
          {loading && <div className="text-sm text-neutral-500">Thinking…</div>}
          {error && (
            <div className="p-3 rounded border border-red-800 bg-red-950/40 text-red-200 text-sm">{error}</div>
          )}
        </div>

        <form onSubmit={send} className="mt-6 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask the ${CLUSTERS[cluster].label.toLowerCase()} assistant…`}
            className="flex-1 px-3 py-3 rounded-md bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-neutral-400"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-3 rounded-md bg-[var(--accent)] text-black font-medium hover:opacity-90 disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { CLUSTERS, type ClusterId } from '@/lib/clusters';

export const runtime = 'nodejs';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY is not set. Add it in your environment to enable the assistant.' },
      { status: 503 },
    );
  }

  let body: { cluster?: ClusterId; messages?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const clusterId = (body.cluster ?? 'cross_country_ltl') as ClusterId;
  const cluster = CLUSTERS[clusterId];
  if (!cluster) {
    return NextResponse.json({ error: `Unknown cluster: ${clusterId}` }, { status: 400 });
  }

  const messages = (body.messages ?? []).filter(
    (m): m is ChatMessage =>
      m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.length > 0,
  );
  if (messages.length === 0) {
    return NextResponse.json({ error: 'messages array is empty' }, { status: 400 });
  }

  const brand = process.env.TMS_BRAND_NAME || 'Your Logistics Co';
  const client = new Anthropic({ apiKey });

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-7',
      max_tokens: 1024,
      system: cluster.systemPrompt(brand),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });

    const textBlocks = response.content.filter((b) => b.type === 'text');
    const reply = textBlocks.map((b) => (b as { type: 'text'; text: string }).text).join('\n');

    return NextResponse.json({ reply, cluster: cluster.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Bot request failed';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

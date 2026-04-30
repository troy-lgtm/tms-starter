import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { CLUSTERS, type ClusterId } from '@/lib/clusters';
import { quoteLtl, buildBookingDeepLink, type LtlQuoteRequest } from '@/lib/warp-client';

export const runtime = 'nodejs';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

type ToolEvent = {
  type: 'tool_use';
  name: string;
  input: Record<string, unknown>;
  result: unknown;
};

const QUOTE_TOOL = {
  name: 'quote_ltl',
  description:
    'Get live LTL freight rates from the Warp network for a specific shipment. Use whenever the user asks about pricing, transit time, or service availability for a specific origin/destination/weight. Always prefer this over guessing prices from memory.',
  input_schema: {
    type: 'object' as const,
    properties: {
      originZip: { type: 'string', description: '5-digit US ZIP code for pickup' },
      destinationZip: { type: 'string', description: '5-digit US ZIP code for delivery' },
      pallets: { type: 'integer', description: 'Number of pallets, 1-12', minimum: 1, maximum: 12 },
      weightPerPallet: {
        type: 'integer',
        description: 'Weight per pallet in pounds, 50-5000',
        minimum: 50,
        maximum: 5000,
      },
      liftgateDelivery: { type: 'boolean', description: 'Liftgate at delivery' },
      residentialDelivery: { type: 'boolean', description: 'Residential delivery' },
    },
    required: ['originZip', 'destinationZip', 'pallets', 'weightPerPallet'],
  },
};

async function executeTool(name: string, input: Record<string, unknown>) {
  if (name !== 'quote_ltl') {
    return { error: `Unknown tool: ${name}` };
  }
  try {
    const req: LtlQuoteRequest = {
      originZip: String(input.originZip),
      destinationZip: String(input.destinationZip),
      pallets: Number(input.pallets),
      weightPerPallet: Number(input.weightPerPallet),
      liftgateDelivery: Boolean(input.liftgateDelivery),
      residentialDelivery: Boolean(input.residentialDelivery),
    };
    const quotes = await quoteLtl(req);
    if (quotes.length === 0) {
      return { quotes: [], note: 'No coverage on that lane right now.' };
    }
    const cheapest = quotes[0];
    return {
      cheapest: {
        total: Number(cheapest.total.toFixed(2)),
        transitDays: cheapest.transitDays,
        serviceLevel: cheapest.serviceLevel,
      },
      optionCount: quotes.length,
      bookingUrl: buildBookingDeepLink(req),
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Quote failed' };
  }
}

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

  // Run an agentic loop: model can call tools, we execute them, feed results back.
  const apiMessages: Anthropic.MessageParam[] = messages.map((m) => ({ role: m.role, content: m.content }));
  const toolEvents: ToolEvent[] = [];
  let finalText = '';

  for (let turn = 0; turn < 5; turn++) {
    let response: Anthropic.Message;
    try {
      response = await client.messages.create({
        model: 'claude-opus-4-7',
        max_tokens: 1024,
        system: cluster.systemPrompt(brand),
        tools: [QUOTE_TOOL],
        messages: apiMessages,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bot request failed';
      return NextResponse.json({ error: message }, { status: 502 });
    }

    const toolUses = response.content.filter((b) => b.type === 'tool_use');
    const textBlocks = response.content.filter((b) => b.type === 'text');

    if (response.stop_reason === 'tool_use' && toolUses.length > 0) {
      apiMessages.push({ role: 'assistant', content: response.content });

      const toolResultsContent: Anthropic.ToolResultBlockParam[] = [];
      for (const tu of toolUses) {
        const block = tu as Anthropic.ToolUseBlock;
        const result = await executeTool(block.name, block.input as Record<string, unknown>);
        toolEvents.push({ type: 'tool_use', name: block.name, input: block.input as Record<string, unknown>, result });
        toolResultsContent.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: JSON.stringify(result),
        });
      }

      apiMessages.push({ role: 'user', content: toolResultsContent });
      continue;
    }

    finalText = textBlocks.map((b) => (b as Anthropic.TextBlock).text).join('\n');
    break;
  }

  return NextResponse.json({
    reply: finalText || '(no response)',
    cluster: cluster.id,
    toolEvents,
  });
}

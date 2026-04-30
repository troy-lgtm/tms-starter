import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

type WarpWebhookEvent = {
  type: 'shipment.created' | 'shipment.picked_up' | 'shipment.in_transit' | 'shipment.delivered' | 'shipment.exception';
  shipmentId: string;
  occurredAt: string;
  data: Record<string, unknown>;
};

export async function POST(req: Request) {
  const secret = process.env.WARP_WEBHOOK_SECRET;
  if (secret) {
    const incoming = req.headers.get('x-warp-signature');
    if (incoming !== secret) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }
  }

  let event: WarpWebhookEvent;
  try {
    event = (await req.json()) as WarpWebhookEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // TODO: persist event to your database. Examples:
  //   await db.insert('shipment_events', { ...event });
  //   await broadcastToOpsChannel(event);
  console.log('[warp-webhook]', event.type, event.shipmentId);

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: true, hint: 'POST shipment events here' });
}

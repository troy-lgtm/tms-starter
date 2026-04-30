import { NextResponse } from 'next/server';
import { z } from 'zod';
import { quoteLtl, buildBookingDeepLink } from '@/lib/warp-client';

export const runtime = 'nodejs';

const InputSchema = z.object({
  originZip: z.string().regex(/^\d{5}$/),
  destinationZip: z.string().regex(/^\d{5}$/),
  pallets: z.number().int().min(1).max(12),
  weightPerPallet: z.number().int().min(50).max(5000),
  length: z.number().int().min(1).max(120).optional(),
  width: z.number().int().min(1).max(120).optional(),
  height: z.number().int().min(1).max(120).optional(),
  liftgatePickup: z.boolean().optional(),
  liftgateDelivery: z.boolean().optional(),
  residentialDelivery: z.boolean().optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const quotes = await quoteLtl(parsed.data);
    const bookingUrl = buildBookingDeepLink(parsed.data);
    return NextResponse.json({ quotes, bookingUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Quote failed';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

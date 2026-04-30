const QUOTE_URL = 'https://gw.wearewarp.com/api/v1/p/customer-cli/freight-quote/search';
const PUBLIC_QUOTE_KEY = 'warp-public-freight-quote@wearewarp.com';

export type LtlQuoteRequest = {
  originZip: string;
  destinationZip: string;
  pallets: number;
  weightPerPallet: number;
  length?: number;
  width?: number;
  height?: number;
  liftgatePickup?: boolean;
  liftgateDelivery?: boolean;
  residentialDelivery?: boolean;
};

export type LtlQuoteOption = {
  carrier: string;
  total: number;
  transitDays: number;
  serviceLevel: string;
};

const DEFAULT_DIMS = { length: 48, width: 40, height: 48 };

function nextBusinessDay(): string {
  const now = new Date();
  const day = now.getDay();
  let add = 1;
  if (day === 5) add = 3;
  else if (day === 6) add = 2;
  const d = new Date(now);
  d.setDate(d.getDate() + add);
  return d.toISOString().slice(0, 10);
}

export async function quoteLtl(input: LtlQuoteRequest): Promise<LtlQuoteOption[]> {
  const length = input.length ?? DEFAULT_DIMS.length;
  const width = input.width ?? DEFAULT_DIMS.width;
  const height = input.height ?? DEFAULT_DIMS.height;
  const pallets = Math.max(1, Math.min(12, Math.round(input.pallets)));
  const weightPerUnit = Math.max(50, Math.min(5000, Math.round(input.weightPerPallet)));

  const pickupServices: string[] = [];
  const dropoffServices: string[] = [];
  if (input.liftgatePickup) pickupServices.push('LIFTGATE');
  if (input.liftgateDelivery) dropoffServices.push('LIFTGATE');
  if (input.residentialDelivery) dropoffServices.push('RESIDENTIAL');

  const apiKey = process.env.WARP_API_KEY || PUBLIC_QUOTE_KEY;

  const body = {
    key: apiKey,
    pickZipcode: input.originZip,
    pickZipcodeCity: '',
    dropZipcode: input.destinationZip,
    dropZipcodeCity: '',
    pickDate: nextBusinessDay(),
    packaging: {
      ltlItems: [
        {
          name: '1',
          length,
          width,
          height,
          qty: pallets,
          qtyUnit: 'Pallet',
          weightPerUnit,
          weightUnit: 'lbs',
          weightTotal: pallets * weightPerUnit,
        },
      ],
    },
    isHazardous: false,
    isTemperatureControlled: false,
    pickupServices,
    dropoffServices,
    shipmentType: 'LTL',
  };

  const res = await fetch(QUOTE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Warp quote API ${res.status}`);
  }

  const json = (await res.json()) as Record<string, unknown>;
  const data = json.data as Record<string, unknown> | undefined;
  const quotes = Array.isArray(data?.quote) ? (data.quote as Array<Record<string, unknown>>) : [];

  const options: LtlQuoteOption[] = [];
  for (const q of quotes) {
    let price: number | null = null;

    const warpQuote = q.warpQuote as Record<string, unknown> | undefined;
    const option = warpQuote?.option as Record<string, unknown> | undefined;
    const rate = option?.rate as Record<string, unknown> | undefined;
    if (typeof rate?.avg === 'number') price = rate.avg;

    if (price === null) {
      const total = q.total_charge as Record<string, unknown> | undefined;
      if (typeof total?.value === 'number' && total.unit === 'US_cent') {
        price = total.value / 100;
      }
    }

    if (price === null) {
      for (const field of ['price', 'total_charge_usd', 'total_usd', 'quoted_total_usd']) {
        if (typeof q[field] === 'number') {
          price = q[field] as number;
          break;
        }
      }
    }

    if (price === null) continue;

    let transitDays = 0;
    const eta = q.eta as Record<string, unknown> | undefined;
    if (typeof eta?.days === 'number') transitDays = eta.days;
    else if (typeof q.estimatedTransitDays === 'number') transitDays = q.estimatedTransitDays as number;

    options.push({
      carrier: 'Warp network',
      total: price,
      transitDays,
      serviceLevel: 'Standard LTL',
    });
  }

  options.sort((a, b) => a.total - b.total);
  return options;
}

export function buildBookingDeepLink(input: LtlQuoteRequest): string {
  const params = new URLSearchParams({
    pickZip: input.originZip,
    dropZip: input.destinationZip,
    pallets: String(input.pallets),
    weight: String(input.weightPerPallet * input.pallets),
    utm_source: 'tms-starter',
    utm_medium: 'fork',
    code: 'Warp2026',
  });
  return `https://wearewarp.com/quote?${params.toString()}`;
}

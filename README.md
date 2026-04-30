# tms-starter

**Run a freight brokerage from a Vercel deployment.** Fork this repo, paste an API key, and you have a working Transportation Management System (TMS) — quote, book, track, and answer customer questions — under your own brand. The freight rails are the [Warp](https://wearewarp.com) network. You own the customer relationship.

```
Quote LTL  →  Book on Warp  →  Track shipments  →  Cluster-trained AI assistant
```

Free to fork. Free to deploy. You only pay for shipments you actually move. No platform fee, no per-seat license, no contract.

---

## Who is this for?

- **3PLs and freight brokers** who don't have engineering and can't afford a $50K-$500K proprietary TMS
- **Mid-market shippers** tired of logging into 5 carrier portals — give your team one branded internal tool
- **Software founders** building a vertical SaaS (TMS for ecommerce brands, food distributors, contract manufacturers) — fork once, customize the verticals, ship in a week
- **Curious devs** who want to play with a live freight API — quoting works without any auth

If you don't know what a TMS is: it's the software a freight broker uses to quote shipments, book carriers, and track loads. Today most TMS systems cost six figures and take months to deploy. This template is two minutes of work and zero dollars.

---

## Deploy in 5 minutes

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/troy-lgtm/tms-starter)

That button forks this repo, deploys it on Vercel, and prompts you for environment variables. You can also clone it locally first and run `npm install && npm run dev` to play with it before going live.

### Required environment variables

| Variable | Required for | How to get it |
|---|---|---|
| `WARP_API_KEY` | Booking and tracking | Sign up at [wearewarp.com](https://wearewarp.com) — free, takes 2 minutes |
| `ANTHROPIC_API_KEY` | The cluster assistant | [console.anthropic.com](https://console.anthropic.com) — pay-as-you-go |

### Optional environment variables

| Variable | Default | What it does |
|---|---|---|
| `TMS_BRAND_NAME` | `Your Logistics Co` | Shown in the header, footer, page title, and bot responses |
| `TMS_CLUSTERS` | all three | Comma-separated: `cross_country_ltl`, `ecommerce`, `local_ltl` |
| `WARP_WEBHOOK_SECRET` | none | If set, `/api/webhooks` requires this in `x-warp-signature` header |

You can deploy with NO environment variables. Quoting still works (uses Warp's public quote endpoint). Booking, tracking, and the bot will be inert until you add keys.

---

## What you get

| Route | What it does |
|---|---|
| `/` | Branded landing |
| `/quote` | LTL quoting form. Live rates from the Warp network |
| `/shipments` | Tracking dashboard (placeholder until you wire `/api/webhooks` to a database) |
| `/bot` | Vertical-specialized AI assistant. Pick a cluster, talk to your customers |
| `POST /api/quote` | Server proxy to the Warp rate engine |
| `POST /api/webhooks` | Receives shipment-event webhooks |
| `POST /api/bot` | Claude completion with the selected cluster's system prompt |

---

## Why the bot matters (the moat)

Anyone can copy a Next.js app. The defensibility is the **clusters** — domain-specialized assistants pre-trained on Warp's operational data and curated prompts.

- **`cross_country_ltl`** — long-haul palletized freight, 1500-3000 mile lanes, 3-7 day transit. Knows reweigh/reclass risk, linear-feet rules, partial-truckload breakeven points.
- **`ecommerce`** — DTC brands, marketplace sellers, FC-to-retail-DC, residential delivery. Knows pick-pack timing, retailer routing guides, returns workflows.
- **`local_ltl`** — regional and metro freight on Warp's box-truck and cargo-van network. Knows same-day cutoffs, downtown access constraints, cargo-van weight limits.

Your customers ask questions. The bot answers with real domain knowledge and **calls the Warp rate API directly via tool-use** — when someone asks "how much for 4 pallets from LA to Dallas?", the bot pulls a live quote and replies with real numbers, transit times, and a booking link. No hallucination, no "I'll have to check with our team."

---

## Customize it

See [CUSTOMIZE.md](CUSTOMIZE.md) for the full menu. The five things you'll definitely want:

1. Set `TMS_BRAND_NAME` and your accent color (`--accent` in `app/globals.css`)
2. Pick your clusters and tweak their system prompts in `lib/clusters.ts`
3. Add your markup logic in `lib/warp-client.ts`
4. Wire `/api/webhooks` to a database so `/shipments` shows real data
5. Plug in [Resend](https://resend.com) for booking confirmation emails

That gets you from "demo" to "actually usable for one customer" in an afternoon.

---

## How the money works

- **You** set your margin on top of Warp's rate. Customer sees one price.
- **Warp** runs the network: 30 LTL carriers, 9000+ box trucks and cargo vans, 20K+ FTL.
- **No platform fee**, no per-seat license. You pay for shipments you move.

Out of scope for the Warp network: hazmat, flatbed, oversized/open-deck. Route those to a specialty 3PL.

---

## Local development

```bash
git clone https://github.com/troy-lgtm/tms-starter
cd tms-starter
cp .env.example .env.local
# fill in keys (optional for quoting)
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Where this is going

See [ROADMAP.md](ROADMAP.md) for what's coming after v1: bot tool-use (transactional chat), a hosted version for non-devs, a community cluster marketplace, integration plug-ins for Stripe / QuickBooks / Shopify.

---

## License

MIT. Do whatever you want with it.

Issues and PRs welcome at [github.com/troy-lgtm/tms-starter](https://github.com/troy-lgtm/tms-starter).

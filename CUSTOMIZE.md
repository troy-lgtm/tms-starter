# Customization guide

After you've deployed `tms-starter`, here's everything you can change. Roughly ordered from "you'll definitely want this" to "advanced."

---

## 1. Branding (5 minutes)

**Company name**
- Set `TMS_BRAND_NAME` in your environment. Shown in the header, footer, page title, and bot responses.

**Accent color**
- Edit `--accent` in [app/globals.css](app/globals.css). Default is Warp orange (`#ff6a00`). Replace with your hex.

**Logo**
- Drop a logo file into [public/](public/), then replace the text logo in [app/layout.tsx](app/layout.tsx) header with `<Image src="/your-logo.svg" ... />`.

**Domain**
- Point your domain at the Vercel deployment in Vercel's dashboard.

---

## 2. Verticals you serve (5 minutes)

**Pick which clusters appear**
- Set `TMS_CLUSTERS` to a comma-separated list: `cross_country_ltl,ecommerce,local_ltl`. Omit any cluster you don't serve.

**Add a custom cluster**
- Edit [lib/clusters.ts](lib/clusters.ts). Add a new entry with its own `id`, `label`, `tagline`, and `systemPrompt`. The bot picker auto-discovers it.

**Modify an existing cluster's expertise**
- The `systemPrompt(brand)` function in [lib/clusters.ts](lib/clusters.ts) is a string literal. Edit it directly to add your domain knowledge, common questions, or escalation rules.

---

## 3. Pricing and margin (15 minutes)

**Add your markup**
- Currently the quote page shows raw Warp network rates. To add your margin, edit `quoteLtl()` in [lib/warp-client.ts](lib/warp-client.ts) — multiply each `price` by your markup factor (e.g. `price * 1.12` for 12%).
- Pro tip: pull your markup from an env var like `TMS_MARKUP_PCT=12` so you don't have to redeploy to change it.

**Hide expensive options**
- In [lib/warp-client.ts](lib/warp-client.ts), filter the `options` array before returning. E.g. `options.slice(0, 3)` to show only the 3 cheapest.

**Add a promo code**
- Pass a `code` param when building the booking URL in [lib/warp-client.ts](lib/warp-client.ts) `buildBookingDeepLink`. The Warp checkout flow reads it. Default is `Warp2026` ($50 flat off per shipment).

---

## 4. Tracking (the real work)

**Persist webhook events to a database**
- [app/api/webhooks/route.ts](app/api/webhooks/route.ts) currently just logs incoming events. Wire it to your DB:
  ```ts
  await db.insert('shipment_events', { ...event });
  ```
- Recommended: Postgres on Neon, Supabase, or Vercel Postgres. SQLite via Turso also works.

**Show real shipments**
- [app/shipments/page.tsx](app/shipments/page.tsx) is currently hardcoded placeholder rows. Replace `PLACEHOLDER` with a server-side query against your DB.

**Customer-facing tracking links**
- Add a route like `app/track/[id]/page.tsx` that customers can hit without auth. Send them a link like `yourdomain.com/track/WRP-1042` after booking.

---

## 5. The bot (where the moat is)

**Change the model**
- [app/api/bot/route.ts](app/api/bot/route.ts) uses `claude-opus-4-7` by default. Swap to `claude-sonnet-4-6` for faster/cheaper, or `claude-haiku-4-5-20251001` for fastest.

**Bot already calls `quote_ltl` for live rates** (shipped in v1.1)
- The bot has tool-use enabled by default. When a user asks for pricing, transit, or service availability for a specific lane, the bot calls `quoteLtl()` and returns real network rates. See [app/api/bot/route.ts](app/api/bot/route.ts) — the `QUOTE_TOOL` schema and `executeTool()` function are where you'd add more tools (e.g., `book_ltl`, `track_shipment`).

**Cluster-specific knowledge base (RAG)**
- Add a vector store (Pinecone, pgvector, Supabase Vector). Index your shipping FAQs, lane documentation, accessorial pricing. Look up relevant chunks before each bot call.

**Per-customer memory**
- Pass a `customerId` from your auth layer. Store conversation history per customer so the bot remembers their typical lanes, equipment preferences, dock hours.

---

## 6. Auth and accounts

**Add customer accounts**
- Drop in [Clerk](https://clerk.com) or [NextAuth](https://authjs.dev). Wrap your routes in middleware.
- Per-customer rate views, saved addresses, booking history.

**Magic-link tracking**
- For low-friction tracking without forcing signup. Each booking returns a unique URL the customer can bookmark.

---

## 7. Notifications

**Email** — [Resend](https://resend.com) is the easiest. 100 emails/day free.
**SMS** — Twilio. Costs ~$0.008/message US.
**Slack** — your ops team gets a ping when shipments hit milestones. Use [Slack incoming webhooks](https://api.slack.com/messaging/webhooks).

Trigger from `/api/webhooks` after persisting the event.

---

## 8. Billing

**Charge customers** — [Stripe](https://stripe.com/docs/payments) for one-off shipment payments or monthly subscriptions.
**Invoice automation** — push paid bookings to QuickBooks, Xero, or Wave.

---

## 9. Integrations

Common forker integrations:
- **ShipStation / ShipBob** — pull pending fulfillment orders, auto-quote and book them
- **Shopify / WooCommerce** — embed quoting on the checkout page
- **HubSpot / Salesforce** — log every quote/booking as a CRM event
- **NetSuite / SAP** — enterprise customers will ask for this

Each is a `/api/integrations/<vendor>/route.ts` away.

---

## 10. Multi-tenant mode (advanced)

If you're a 3PL who wants to give YOUR enterprise customers their own sub-branded portals:

- Add a `tenants` table
- Subdomain or path-based tenant resolution (`acme.yourdomain.com` or `yourdomain.com/acme`)
- Per-tenant `TMS_BRAND_NAME`, accent, logo, clusters, markup
- Each tenant gets their own slice of the bot's training context

This is a bigger lift but it's how you scale from "Sarah's TMS" to "Sarah's TMS platform serving 50 ecommerce brands."

---

## What we recommend you do FIRST

1. Set `TMS_BRAND_NAME` and your accent color (15 min)
2. Pick your clusters and tweak their system prompts (30 min)
3. Add your markup logic (15 min)
4. Wire `/api/webhooks` to a database so `/shipments` shows real data (1-2 hours)
5. Plug in Resend for booking confirmation emails (30 min)

That gets you from "demo" to "actually usable for one customer" in a single afternoon.

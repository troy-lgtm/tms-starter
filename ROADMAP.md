# Roadmap

The v1 you cloned is the smallest useful thing: fork, deploy, customize, ship freight. Here's where this is going next, ordered by leverage.

---

## v1.1 — Bot tool-use (shipped)

The bot now has the `quote_ltl` tool. Customer says "ship 4 pallets from LA to Dallas" — bot calls the tool, gets live numbers from the Warp rate engine, and answers with real prices and transit times. No hallucination, no context-switch from chat to form.

**Still to ship:** a `book_ltl` tool that lets the bot complete the booking directly when the customer says "book the cheapest one." Probably another week of work — needs auth-bound `WARP_API_KEY` plumbing.

**Why it was leverage:** the bot is now an actual interface, not a Q&A surface. You can ship a chat-only TMS variant that's even simpler than the form-based one.

---

## v1.2 — Hosted version for non-devs (4-6 weeks)

Right now you have to know what GitHub and Vercel are. That filters out most freight brokers. The hosted version:

- Sign up at `tms.wearewarp.com`
- Pick a subdomain: `apex.tms.wearewarp.com`
- Set brand name, logo, accent color in a settings UI
- Pick clusters from a dropdown
- Done — no code, no deploy

Same capabilities as the fork. Pay-as-you-go on shipments, no monthly fee.

**Why it's leverage:** removes the entire engineering bar. Now any 3PL with a Stripe account can have a branded TMS by Tuesday.

---

## v1.3 — Cluster marketplace (6-10 weeks)

The three default clusters are a starter set. Real verticals are a long tail: HVAC equipment, frozen food, pharmaceutical cold chain, white-glove furniture, contract manufacturing inputs, automotive aftermarket, etc.

Open the cluster format. Anyone can submit a cluster:

- A system prompt
- A library of curated demo exchanges
- Optional vertical-specific rate filters

Forkers pick from a public directory. Cluster authors get attribution; high-traffic clusters earn revenue share.

**Why it's leverage:** every cluster makes the platform more valuable. Network effects on a content moat.

---

## v1.4 — Integrations and SDKs (parallel track)

First-party integrations so forkers don't have to build them:

- **Shopify / WooCommerce** — embed quoting at checkout
- **ShipStation / ShipBob** — pull pending orders, auto-quote
- **HubSpot / Salesforce** — log every quote/booking as a CRM event
- **Stripe** — billing for paid bot tiers, subscription customers
- **Slack** — ops notifications on shipment milestones

Plus an `@warpfreight/tms` npm package — components and helpers without forking the whole repo.

**Why it's leverage:** integrations are the difference between "neat template" and "this replaces our existing software."

---

## v2 — Multi-tenant mode (3-6 months out)

If you're a 3PL serving 50 enterprise customers, today you'd fork once and they all share your portal. v2 adds proper multi-tenancy:

- One deployment, many tenant accounts
- Per-tenant branding, clusters, markup, accessorials
- Per-tenant analytics
- White-label SSO for enterprise customers

**Why it's leverage:** turns the template into a platform. Forkers go from "I run a TMS" to "I run a TMS service."

---

## Long-tail experiments

Things we'll try if traffic justifies them:

- **Voice / SMS interface** — bot answers calls and texts, not just chat
- **Mobile app template** — Expo + same API
- **Embedded mode** — drop the quote widget into any website with one script tag
- **Analytics dashboard** — shipments, margins, bot interactions, lane heatmaps
- **Public API gateway** — formal REST docs, OpenAPI spec, versioning

---

## What we're NOT building

- A general carrier marketplace (this isn't a load board)
- Hazmat, flatbed, or oversized freight (out of network scope)
- A customer-facing Warp brand layer on top of forks (forkers own their customer relationship)

---

## Want to influence the roadmap?

Open an issue at [github.com/troy-lgtm/tms-starter/issues](https://github.com/troy-lgtm/tms-starter/issues) or drop a feature request labeled `proposal`. We weight by signal — actual forkers running real shipments get priority.

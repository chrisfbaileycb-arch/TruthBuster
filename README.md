# Truthbuster

Mobile-first web app that analyzes invoices and bank statements for spending
anomalies. Scan with your phone camera, upload a PDF, or **forward bills to your
private inbox** — Claude Vision extracts the data and the anomaly engine flags
price drift, cross-source mismatches, duplicate charges, and dormant
subscriptions. Every flag carries a confidence score, a persistent disclosure,
and a feedback button.

> **Analysis only.** Truthbuster never moves money, cancels subscriptions, or
> contacts vendors on your behalf. It surfaces findings — you decide what to do.

## Dual-mode

- **Individual view** — a clean, mobile dashboard with your personal flags, a
  gamified **Subscription Health Score**, realized-savings tracking, and a
  forward-to-audit inbox.
- **Practice Manager view** (accountants / firms) — a roster of every client,
  sorted by risk, highlighting who has **critical anomalies**.

The role is stored on `profiles.role` and the dashboard branches on it.

## Tech stack

| Layer        | Tool                                            |
| ------------ | ----------------------------------------------- |
| Framework    | Next.js 14 (App Router) — web-first, PWA-ready  |
| Backend      | Supabase (auth, Postgres, storage, RLS)         |
| AI / OCR     | Claude Vision (`claude-sonnet-4-6`)             |
| Payments     | Stripe (Checkout + webhooks)                     |
| Alerts       | Web Push (service worker) + SendGrid email       |
| Hosting      | Vercel                                           |

## Why server-side?

The extraction + anomaly engine run entirely on the server (Route Handlers).
The phone is just a fast viewer — no battery drain, detection logic stays
private, and the PWA service worker caches your last-audited data so the app
feels instant on a weak signal.

## Project layout

```
src/
  app/
    page.tsx                     Landing
    (auth)/login                 Magic-link sign in
    onboarding                   3-step explainer
    dashboard                    Dual-mode (individual | practice manager)
    scan                         Camera capture + PDF upload
    anomaly/[id]                 Anomaly detail + actions
    practice/[clientId]          Accountant → client anomalies
    history, settings/alerts, upgrade
    api/
      extract                    Claude Vision → persist → detect
      inbound-email              Forward-to-audit intake
      anomalies, feedback, scan-usage
      stripe/checkout, stripe/webhook
  components/                    AnomalyCard, ConfidenceBar, HealthScoreRing, …
  lib/
    claude/                      Extraction prompt + client
    anomaly/                     Detectors + engine (pure, unit-tested)
    plans.ts, gating.ts, health-score.ts, disclosures.ts
supabase/migrations/             Schema + RLS + triggers
public/                          PWA manifest + service worker
tests/                           Vitest unit tests (engine, health score)
```

## Getting started

```bash
cd truthbuster
cp .env.example .env.local        # fill in your keys
npm install
npm run test                      # engine + health-score unit tests (no network)
npm run dev                       # http://localhost:3000
```

### Supabase setup

1. Create a Supabase project; put the URL + keys in `.env.local`.
2. Run the migrations in `supabase/migrations/` (in order), then `seed.sql`.
3. RLS is enabled on every table — users only ever see their own rows, and
   accountants see only the clients actively linked to them.

### Environment variables

See [`.env.example`](./.env.example). Required to run the full pipeline:
`ANTHROPIC_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`. Stripe + SendGrid are optional until you wire up
payments and alerts.

## Anomaly types

`price_drift` · `cross_source_mismatch` · `duplicate_charge` ·
`dormant_subscription` · `billing_frequency_shift` · `unknown_vendor`

Free plan surfaces price drift, dormant subscriptions, and cross-source
mismatches; Pro/Team unlock all six plus alerts and export.

## Monetization

- **Free** — 3 scans/month, core detections.
- **Pro ($19/mo)** — unlimited scans, all anomaly types, alerts, export,
  forward-to-audit inbox, **savings guarantee** (find $20+/mo or it's free).
- **Team ($49/mo)** — Practice Manager, multi-client, white-label reports.

## Deployment (Vercel)

Truthbuster is a standard Next.js app and deploys to Vercel with zero config
beyond environment variables.

1. Import the repo at [vercel.com/new](https://vercel.com/new) — the framework
   is auto-detected (`vercel.json` pins it explicitly).
2. Add the environment variables from [`.env.example`](./.env.example) in
   **Project → Settings → Environment Variables** (at minimum `ANTHROPIC_API_KEY`,
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`).
3. Point the Stripe webhook at `https://<your-domain>/api/stripe/webhook` and the
   inbound-email parser at `https://<your-domain>/api/inbound-email`.

`vercel.json` raises the `extract` and `inbound-email` functions to a 60s
timeout (Claude Vision calls) and sets the service-worker cache headers.

## CI

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs on every push and
PR to `main`: **lint → typecheck → unit tests → build**. No secrets required.

## Notes

- `public/icons/` ships `icon-192.png` and `icon-512.png` (solid-color
  placeholders). Regenerate or replace them anytime with `npm run icons`
  (or drop in real branded icons before shipping).
- The inbound-email route is provider-agnostic (SendGrid Inbound Parse,
  Postmark, etc.); point your parser at `/api/inbound-email` with the
  `INBOUND_EMAIL_SECRET` header.

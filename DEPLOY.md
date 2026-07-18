# Deploying Truthbuster

A step-by-step runbook for getting Truthbuster live. You can complete the entire
**staging** setup today — none of it requires an LLC or EIN. Live Stripe payouts
are the only piece that waits for the legal entity + business bank account.

---

## What you need

| Service    | Needed for                        | Blocked by LLC/EIN?              |
| ---------- | --------------------------------- | -------------------------------- |
| Anthropic  | Document extraction (Claude)      | No                               |
| Supabase   | Auth, database, file storage      | No                               |
| Vercel     | Hosting                           | No                               |
| Stripe     | Subscriptions                     | **Test mode: No** · Live: Yes    |
| Email      | Magic-link login, forward inbox   | No                               |

---

## 1. Supabase (database + auth)

1. Create a project at [supabase.com](https://supabase.com). Pick a region close to you.
2. In **Project Settings → API**, copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose it)
3. Open **SQL Editor** and run, **in order**:
   - `supabase/migrations/0001_init.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/migrations/0003_functions.sql`
   - `supabase/migrations/0004_storage.sql`
   - then `supabase/seed.sql`
4. In **Authentication → Providers**, make sure **Email** is enabled (magic links).
5. In **Authentication → URL Configuration**, set the Site URL to your app URL
   (e.g. `http://localhost:3000` for now) and add `<your-url>/auth/callback` as a
   redirect URL. Update these to your real domain at launch.

## 2. Anthropic (extraction)

1. Get an API key at [console.anthropic.com](https://console.anthropic.com).
2. Set `ANTHROPIC_API_KEY`. (Optional: `ANTHROPIC_MODEL`, defaults to `claude-sonnet-4-6`.)

## 3. Run it locally

```bash
cp .env.example .env.local      # fill in the values from steps 1–2
npm install
npm run test                    # 14/14 should pass
npm run dev                     # http://localhost:3000
```

Sign in with a magic link, scan a sample invoice, and confirm anomalies appear.

## 4. Deploy to Vercel

1. Push your branch and import the repo at [vercel.com/new](https://vercel.com/new).
   The framework is auto-detected (`vercel.json` pins it).
2. In **Settings → Environment Variables**, add the same values from `.env.local`.
   At minimum: `ANTHROPIC_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
   `NEXT_PUBLIC_SITE_URL` (your Vercel URL).
3. Deploy. Then go back to **Supabase → Auth → URL Configuration** and update the
   Site URL + redirect URL to the deployed domain.

That's a fully working app. Stop here for staging.

---

## 5. Stripe — test mode now, live later

**Now (no EIN needed):**

1. Create a Stripe account; stay in **Test mode** (toggle, top-right).
2. Create two recurring **Products/Prices** — Pro ($19/mo) and Team ($49/mo) — and
   copy their price IDs into `STRIPE_PRICE_PRO` / `STRIPE_PRICE_TEAM`.
3. Copy your test **Secret key** → `STRIPE_SECRET_KEY`.
4. Add a webhook endpoint pointing at `<your-domain>/api/stripe/webhook`, listening
   for `checkout.session.completed` and `customer.subscription.deleted`. Copy its
   signing secret → `STRIPE_WEBHOOK_SECRET`.
5. Test the upgrade flow with card `4242 4242 4242 4242`, any future expiry/CVC.

**At launch (needs LLC + EIN + business bank account):**

- Activate your Stripe account with the business details, switch to **Live mode**,
  recreate the prices live, and swap the four `STRIPE_*` env vars for live values.
- Re-point the webhook to the live endpoint. Nothing else changes.

## 6. Inbound email (forward-to-audit) — optional

Point any inbound-email parser (SendGrid Inbound Parse, Postmark, etc.) at
`<your-domain>/api/inbound-email` and set a shared secret in `INBOUND_EMAIL_SECRET`
(sent as the `x-inbound-secret` header). Users forward bills to
`me-<token>@<your-domain>` and they're audited automatically.

---

## Go-live checklist

- [ ] Migrations + seed run on a production Supabase project
- [ ] Env vars set in Vercel (Supabase, Anthropic, `NEXT_PUBLIC_SITE_URL`)
- [ ] Supabase Auth Site URL + `/auth/callback` redirect point to the real domain
- [ ] Custom domain attached in Vercel
- [ ] Real PWA icons in `public/icons/` (`npm run icons` to regenerate placeholders)
- [ ] Privacy + Terms reviewed by an attorney; company name/contact filled in
- [ ] **At launch:** Stripe switched to live keys; webhook re-pointed
```

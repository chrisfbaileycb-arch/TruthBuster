-- Truthbuster schema: profiles, documents, anomalies, usage, accountant links,
-- and the SaaS vendor registry. Run in order, then seed.sql.

create extension if not exists "pgcrypto";

-- ── enums ────────────────────────────────────────────────────────────────
do $$ begin
  create type document_type as enum ('invoice', 'bank_statement');
exception when duplicate_object then null; end $$;

do $$ begin
  create type anomaly_type as enum (
    'price_drift',
    'cross_source_mismatch',
    'duplicate_charge',
    'dormant_subscription',
    'billing_frequency_shift',
    'unknown_vendor'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type severity as enum ('high', 'medium', 'low');
exception when duplicate_object then null; end $$;

do $$ begin
  create type anomaly_status as enum ('open', 'reviewed', 'dismissed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type feedback_kind as enum ('confirmed', 'incorrect', 'explained');
exception when duplicate_object then null; end $$;

do $$ begin
  create type plan_tier as enum ('free', 'pro', 'team');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_role as enum ('individual', 'accountant');
exception when duplicate_object then null; end $$;

do $$ begin
  create type link_status as enum ('pending', 'active', 'revoked');
exception when duplicate_object then null; end $$;

-- ── profiles ─────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  display_name     text,
  role             user_role not null default 'individual',
  plan             plan_tier not null default 'free',
  forward_token    text unique default encode(gen_random_bytes(8), 'hex'),
  realized_savings numeric not null default 0,
  stripe_customer_id text,
  created_at       timestamptz not null default now()
);

-- ── documents ────────────────────────────────────────────────────────────
create table if not exists public.documents (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references public.profiles (id) on delete cascade,
  type                  document_type not null,
  vendor_name           text,
  raw_file_url          text,
  extracted_data        jsonb,
  scan_date             date,
  period_month          text,
  extraction_confidence numeric,
  needs_review          boolean not null default false,
  created_at            timestamptz not null default now()
);
create index if not exists documents_user_scan_idx on public.documents (user_id, scan_date desc);

-- ── anomalies ────────────────────────────────────────────────────────────
create table if not exists public.anomalies (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  anomaly_type       anomaly_type not null,
  severity           severity not null,
  vendor_name        text,
  previous_amount    numeric,
  current_amount     numeric,
  delta_amount       numeric,
  delta_pct          numeric,
  confidence         numeric not null default 0,
  reasoning          text,
  source_document_ids uuid[],
  feedback           feedback_kind,
  feedback_note      text,
  status             anomaly_status not null default 'open',
  dedupe_key         text,
  created_at         timestamptz not null default now()
);
-- Prevents the same finding from being inserted twice (engine upsert target).
create unique index if not exists anomalies_user_dedupe_idx
  on public.anomalies (user_id, dedupe_key)
  where dedupe_key is not null;
create index if not exists anomalies_user_status_idx on public.anomalies (user_id, status);

-- ── scan usage (per month) ───────────────────────────────────────────────
create table if not exists public.scan_usage (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  month      text not null,
  scans_used integer not null default 0,
  plan       plan_tier not null default 'free',
  unique (user_id, month)
);

-- ── accountant ↔ client links ────────────────────────────────────────────
create table if not exists public.accountant_clients (
  id            uuid primary key default gen_random_uuid(),
  accountant_id uuid not null references public.profiles (id) on delete cascade,
  client_id     uuid not null references public.profiles (id) on delete cascade,
  client_label  text,
  status        link_status not null default 'pending',
  created_at    timestamptz not null default now(),
  unique (accountant_id, client_id)
);

-- ── vendor registry (seeded) ─────────────────────────────────────────────
create table if not exists public.vendor_registry (
  id                       uuid primary key default gen_random_uuid(),
  vendor_normalized        text unique not null,
  common_names             text[] not null default '{}',
  merchant_string_patterns text[] not null default '{}',
  category                 text,
  typical_billing          text
);

-- ── new-user trigger: create a profile row on signup ─────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', new.email))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

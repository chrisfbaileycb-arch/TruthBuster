-- Row-level security: users only ever see their own rows, and accountants see
-- only the clients actively linked to them. The vendor registry is read-only
-- reference data for any authenticated user.

alter table public.profiles          enable row level security;
alter table public.documents         enable row level security;
alter table public.anomalies         enable row level security;
alter table public.scan_usage        enable row level security;
alter table public.accountant_clients enable row level security;
alter table public.vendor_registry   enable row level security;

-- Is auth.uid() an accountant actively linked to :client_id ?
create or replace function public.is_linked_accountant(client uuid)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.accountant_clients
    where accountant_id = auth.uid()
      and client_id = client
      and status = 'active'
  );
$$;

-- ── profiles ──────────────────────────────────────────────────────────────
drop policy if exists profiles_self_select on public.profiles;
create policy profiles_self_select on public.profiles
  for select using (id = auth.uid() or public.is_linked_accountant(id));

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- ── documents ───────────────────────────────────────────────────────────
drop policy if exists documents_owner_all on public.documents;
create policy documents_owner_all on public.documents
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists documents_accountant_read on public.documents;
create policy documents_accountant_read on public.documents
  for select using (public.is_linked_accountant(user_id));

-- ── anomalies ──────────────────────────────────────────────────────────────
drop policy if exists anomalies_owner_all on public.anomalies;
create policy anomalies_owner_all on public.anomalies
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists anomalies_accountant_read on public.anomalies;
create policy anomalies_accountant_read on public.anomalies
  for select using (public.is_linked_accountant(user_id));

-- ── scan usage ──────────────────────────────────────────────────────────
drop policy if exists scan_usage_owner_all on public.scan_usage;
create policy scan_usage_owner_all on public.scan_usage
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ── accountant ↔ client links ────────────────────────────────────────────
drop policy if exists links_accountant_all on public.accountant_clients;
create policy links_accountant_all on public.accountant_clients
  for all using (accountant_id = auth.uid()) with check (accountant_id = auth.uid());

drop policy if exists links_client_read on public.accountant_clients;
create policy links_client_read on public.accountant_clients
  for select using (client_id = auth.uid());

-- ── vendor registry (read-only reference) ─────────────────────────────────
drop policy if exists vendor_registry_read on public.vendor_registry;
create policy vendor_registry_read on public.vendor_registry
  for select using (auth.role() = 'authenticated');

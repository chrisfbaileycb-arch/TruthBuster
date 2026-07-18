-- Atomic scan-usage counter. Inserts the month row if missing, increments it
-- otherwise, and returns the new count. Called from lib/gating.ts via rpc().

create or replace function public.increment_scan_usage(p_user_id uuid, p_month text)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  v_used integer;
  v_plan plan_tier;
begin
  select plan into v_plan from public.profiles where id = p_user_id;

  insert into public.scan_usage (user_id, month, scans_used, plan)
  values (p_user_id, p_month, 1, coalesce(v_plan, 'free'))
  on conflict (user_id, month)
  do update set scans_used = public.scan_usage.scans_used + 1,
                plan = coalesce(v_plan, public.scan_usage.plan)
  returning scans_used into v_used;

  return v_used;
end;
$$;

-- Set a user's plan (used by the Stripe webhook via the service-role client).
create or replace function public.set_user_plan(p_user_id uuid, p_plan plan_tier)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  update public.profiles set plan = p_plan where id = p_user_id;
  update public.scan_usage
    set plan = p_plan
    where user_id = p_user_id
      and month = to_char(now(), 'YYYY-MM');
end;
$$;

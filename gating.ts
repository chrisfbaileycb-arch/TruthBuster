// Server-side scan-quota gating. Reads the user's plan + current usage and
// (optionally) increments the counter atomically via the SQL function.

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Plan } from './types';
import { PLAN_LIMITS, scansRemaining } from './plans';
import { periodMonth } from './utils';

export interface UsageStatus {
  plan: Plan;
  scansUsed: number;
  scansRemaining: number;
  canScan: boolean;
  month: string;
}

export async function getUsageStatus(
  supabase: SupabaseClient,
  userId: string,
): Promise<UsageStatus> {
  const month = periodMonth();
  const { data } = await supabase
    .from('scan_usage')
    .select('scans_used, plan')
    .eq('user_id', userId)
    .eq('month', month)
    .maybeSingle();

  const plan: Plan = (data?.plan as Plan) ?? (await currentPlan(supabase, userId));
  const scansUsed = data?.scans_used ?? 0;
  const remaining = scansRemaining(plan, scansUsed);

  return {
    plan,
    scansUsed,
    scansRemaining: remaining,
    canScan: remaining > 0,
    month,
  };
}

/** Look up the user's plan from the most recent usage row (default 'free'). */
async function currentPlan(supabase: SupabaseClient, userId: string): Promise<Plan> {
  const { data } = await supabase
    .from('scan_usage')
    .select('plan')
    .eq('user_id', userId)
    .order('month', { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.plan as Plan) ?? 'free';
}

/**
 * Atomically record a scan. Returns the new count, or null if the user has hit
 * their monthly limit (caller should refuse the scan).
 */
export async function consumeScan(
  supabase: SupabaseClient,
  userId: string,
): Promise<number | null> {
  const status = await getUsageStatus(supabase, userId);
  if (!status.canScan) return null;

  const { data, error } = await supabase.rpc('increment_scan_usage', {
    p_user_id: userId,
    p_month: status.month,
  });
  if (error) throw error;

  const used = data as number;
  // Guard against a race that pushed us over the limit between read + write.
  if (used > PLAN_LIMITS[status.plan].scansPerMonth) return null;
  return used;
}

import type { AnomalyType, Plan } from './types';

export interface PlanLimits {
  scansPerMonth: number; // Infinity for unlimited
  anomalyTypes: AnomalyType[] | 'all';
  alertsEnabled: boolean;
  exportEnabled: boolean;
  multiUser?: boolean;
  whiteLabel?: boolean;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    scansPerMonth: 3,
    anomalyTypes: ['price_drift', 'dormant_subscription', 'cross_source_mismatch'],
    alertsEnabled: false,
    exportEnabled: false,
  },
  pro: {
    scansPerMonth: Infinity,
    anomalyTypes: 'all',
    alertsEnabled: true,
    exportEnabled: true,
  },
  team: {
    scansPerMonth: Infinity,
    anomalyTypes: 'all',
    alertsEnabled: true,
    exportEnabled: true,
    multiUser: true,
    whiteLabel: true,
  },
};

export const PRICING: Record<Plan, string> = {
  free: '$0',
  pro: '$19/month',
  team: '$49/month',
};

/** Anomaly types this plan is allowed to surface to the user. */
export function allowedAnomalyTypes(plan: Plan): AnomalyType[] {
  const limits = PLAN_LIMITS[plan];
  if (limits.anomalyTypes === 'all') {
    return [
      'price_drift',
      'cross_source_mismatch',
      'duplicate_charge',
      'dormant_subscription',
      'billing_frequency_shift',
      'unknown_vendor',
    ];
  }
  return limits.anomalyTypes;
}

export function canScan(plan: Plan, scansUsed: number): boolean {
  return scansUsed < PLAN_LIMITS[plan].scansPerMonth;
}

export function scansRemaining(plan: Plan, scansUsed: number): number {
  const max = PLAN_LIMITS[plan].scansPerMonth;
  if (max === Infinity) return Infinity;
  return Math.max(0, max - scansUsed);
}

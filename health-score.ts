// Financial Health Score — a 0-100 gamified score for individual users.
//
// It rewards users for staying on top of their subscriptions: resolving
// flagged anomalies, having few open criticals, and realizing savings. The
// score is intentionally simple + explainable (no black box).

import type { AnomalyRow } from './types';

export interface HealthScoreInput {
  anomalies: Pick<AnomalyRow, 'severity' | 'status' | 'feedback'>[];
  realizedSavings: number; // confirmed monthly $ saved
}

export interface HealthScoreResult {
  score: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D';
  openHighCount: number;
  reviewedCount: number;
  realizedSavings: number;
  tips: string[];
}

export function computeHealthScore(input: HealthScoreInput): HealthScoreResult {
  const { anomalies, realizedSavings } = input;

  const open = anomalies.filter((a) => a.status === 'open');
  const openHigh = open.filter((a) => a.severity === 'high').length;
  const openMed = open.filter((a) => a.severity === 'medium').length;
  const reviewed = anomalies.filter((a) => a.status !== 'open').length;

  // Start healthy, subtract for unresolved risk, add for engagement + savings.
  let score = 100;
  score -= openHigh * 12;
  score -= openMed * 5;
  score += Math.min(reviewed, 10) * 1.5; // reward triage, capped
  score += Math.min(realizedSavings / 5, 15); // up to +15 for $75/mo saved

  score = Math.round(Math.max(0, Math.min(100, score)));

  const tips: string[] = [];
  if (openHigh > 0) tips.push(`Resolve ${openHigh} high-severity flag(s) to recover your score fastest.`);
  if (openMed > 0) tips.push(`${openMed} medium flag(s) are waiting for your review.`);
  if (realizedSavings <= 0) tips.push('Cancel or renegotiate one flagged charge to start banking savings.');
  if (tips.length === 0) tips.push('Nicely audited — no open flags. Keep forwarding bills as they arrive.');

  return {
    score,
    grade: score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 50 ? 'C' : 'D',
    openHighCount: openHigh,
    reviewedCount: reviewed,
    realizedSavings,
    tips,
  };
}

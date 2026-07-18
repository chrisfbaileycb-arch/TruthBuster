// The anomaly engine: runs every detector over the user's recent documents,
// applies plan gating, dedupes, and sorts by severity. Pure + unit-tested.

import type { DetectedAnomaly, DocumentRow, Plan, Severity } from '../types';
import { allowedAnomalyTypes } from '../plans';
import {
  detectBillingFrequencyShift,
  detectCrossSourceMismatch,
  detectDormantSubscription,
  detectDuplicateCharge,
  detectPriceDrift,
  detectUnknownVendor,
} from './detectors';

export interface DetectOptions {
  plan: Plan;
  /** Known vendor keys (normalised) for unknown-vendor detection. */
  knownVendors?: Set<string>;
}

const SEVERITY_RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

export function detectAnomalies(
  docs: DocumentRow[],
  opts: DetectOptions,
): DetectedAnomaly[] {
  const allowed = new Set(allowedAnomalyTypes(opts.plan));

  const all: DetectedAnomaly[] = [
    ...detectPriceDrift(docs),
    ...detectCrossSourceMismatch(docs),
    ...detectDuplicateCharge(docs),
    ...detectDormantSubscription(docs),
    ...detectBillingFrequencyShift(docs),
    ...(opts.knownVendors ? detectUnknownVendor(docs, opts.knownVendors) : []),
  ];

  // Plan gating — only surface anomaly types this plan unlocks.
  const gated = all.filter((a) => allowed.has(a.anomaly_type));

  // Dedupe by dedupe_key (the same finding can surface from overlapping windows).
  const seen = new Set<string>();
  const deduped: DetectedAnomaly[] = [];
  for (const a of gated) {
    if (a.dedupe_key) {
      if (seen.has(a.dedupe_key)) continue;
      seen.add(a.dedupe_key);
    }
    deduped.push(a);
  }

  // Most severe (then most confident) first.
  deduped.sort(
    (a, b) =>
      SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] ||
      b.confidence - a.confidence,
  );

  return deduped;
}

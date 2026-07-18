import Link from 'next/link';
import type { AnomalyRow } from '@/lib/types';
import { formatCurrency, formatPct } from '@/lib/utils';
import { SeverityBadge, TypeBadge } from './SeverityBadge';
import { ConfidenceBar } from './ConfidenceBar';
import { PerAnomalyDisclosure } from './Disclosure';
import { FeedbackButtons } from './FeedbackButtons';

/**
 * The anomaly card. Every card shows: vendor + source type, type badge,
 * previous → current with delta, plain-English reasoning, confidence bar,
 * a persistent per-card disclosure, and feedback buttons.
 */
export function AnomalyCard({ anomaly, href }: { anomaly: AnomalyRow; href?: string }) {
  const hasAmounts = anomaly.previous_amount !== null || anomaly.current_amount !== null;

  const body = (
    <div className="card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            {anomaly.vendor_name ?? 'Unknown vendor'}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <TypeBadge type={anomaly.anomaly_type} />
            <SeverityBadge severity={anomaly.severity} />
          </div>
        </div>
        {anomaly.delta_pct !== null && (
          <span
            className={`text-sm font-bold tabular-nums ${
              anomaly.delta_pct > 0 ? 'text-red-600' : 'text-emerald-600'
            }`}
          >
            {formatPct(anomaly.delta_pct)}
          </span>
        )}
      </div>

      {hasAmounts && (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <span className="text-slate-500 line-through">
            {formatCurrency(anomaly.previous_amount)}
          </span>
          <span className="text-slate-400">→</span>
          <span className="font-semibold text-slate-900">
            {formatCurrency(anomaly.current_amount)}
          </span>
          {anomaly.delta_amount !== null && anomaly.delta_amount !== 0 && (
            <span className="ml-auto text-xs text-slate-400">
              {formatCurrency(Math.abs(anomaly.delta_amount))} difference
            </span>
          )}
        </div>
      )}

      {anomaly.reasoning && (
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{anomaly.reasoning}</p>
      )}

      <div className="mt-3">
        <ConfidenceBar confidence={anomaly.confidence} />
      </div>

      <PerAnomalyDisclosure />

      {/* Feedback buttons live on the card itself per spec. */}
      <FeedbackButtons anomalyId={anomaly.id} initial={anomaly.feedback} />
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {body}
      </Link>
    );
  }
  return body;
}

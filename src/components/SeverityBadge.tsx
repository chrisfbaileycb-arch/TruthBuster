import type { AnomalyType, Severity } from '@/lib/types';
import { cn } from '@/lib/utils';

const STYLES: Record<Severity, string> = {
  high: 'bg-red-100 text-red-700 ring-red-600/20',
  medium: 'bg-amber-100 text-amber-700 ring-amber-600/20',
  low: 'bg-blue-100 text-blue-700 ring-blue-600/20',
};

const TYPE_LABELS: Record<AnomalyType, string> = {
  price_drift: 'Price drift',
  cross_source_mismatch: 'Source mismatch',
  duplicate_charge: 'Duplicate charge',
  dormant_subscription: 'Dormant subscription',
  billing_frequency_shift: 'Billing shift',
  unknown_vendor: 'Unknown vendor',
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide ring-1 ring-inset',
        STYLES[severity],
      )}
    >
      {severity}
    </span>
  );
}

export function TypeBadge({ type }: { type: AnomalyType }) {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      {TYPE_LABELS[type]}
    </span>
  );
}

export { TYPE_LABELS };

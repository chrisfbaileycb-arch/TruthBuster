import { PER_ANOMALY_DISCLOSURE, PRIMARY_DISCLOSURE } from '@/lib/disclosures';

/** Persistent primary disclosure — shown at the top of every findings screen. */
export function PrimaryDisclosure() {
  return (
    <div className="rounded-xl border border-brand/20 bg-brand/5 px-3 py-2 text-xs leading-relaxed text-brand-dark">
      {PRIMARY_DISCLOSURE}
    </div>
  );
}

/** Per-card disclosure line — shown at the bottom of every anomaly card. */
export function PerAnomalyDisclosure() {
  return (
    <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] leading-relaxed text-slate-400">
      {PER_ANOMALY_DISCLOSURE}
    </p>
  );
}

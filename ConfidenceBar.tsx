import { clamp01 } from '@/lib/utils';

/** Visual confidence indicator (not just a number) per the card spec. */
export function ConfidenceBar({ confidence }: { confidence: number }) {
  const pct = Math.round(clamp01(confidence) * 100);
  const color = pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-slate-400';

  return (
    <div className="flex items-center gap-2">
      <div
        className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"
        role="meter"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Detection confidence"
      >
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-10 text-right text-xs font-medium tabular-nums text-slate-500">
        {pct}%
      </span>
    </div>
  );
}

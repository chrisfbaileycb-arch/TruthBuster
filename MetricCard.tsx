import { cn } from '@/lib/utils';

export function MetricCard({
  label,
  value,
  sublabel,
  tone = 'neutral',
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  tone?: 'neutral' | 'danger' | 'success' | 'warning';
}) {
  const toneClass = {
    neutral: 'text-slate-900',
    danger: 'text-red-600',
    success: 'text-emerald-600',
    warning: 'text-amber-600',
  }[tone];

  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={cn('mt-1 text-2xl font-bold tabular-nums', toneClass)}>{value}</p>
      {sublabel && <p className="mt-0.5 text-xs text-slate-400">{sublabel}</p>}
    </div>
  );
}

import { clamp01 } from '@/lib/utils';

/** Gamified Subscription Health Score dial (0-100). */
export function HealthScoreRing({
  score,
  grade,
}: {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D';
}) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamp01(score / 100));
  const color = score >= 85 ? '#10b981' : score >= 70 ? '#0f766e' : score >= 50 ? '#d97706' : '#dc2626';

  return (
    <div className="relative h-32 w-32">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 600ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tabular-nums text-slate-900">{score}</span>
        <span className="text-xs font-medium text-slate-500">Grade {grade}</span>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';
import { TruthbusterMark } from './TruthbusterMark';

/**
 * Truthbuster wordmark lockup — icon tile + "Truthbuster" (Space Grotesk 700,
 * −0.025em tracking), with an optional tagline. Horizontal by default; stacked
 * + centered when `stacked`. Geometry follows the brand handoff.
 */
export function Wordmark({
  tileSize = 48,
  stacked = false,
  tagline = false,
  className,
}: {
  tileSize?: number;
  stacked?: boolean;
  tagline?: boolean;
  className?: string;
}) {
  const tile = (
    <span
      className="flex shrink-0 items-center justify-center bg-[#0A1413] text-white"
      style={{ height: tileSize, width: tileSize, borderRadius: tileSize * 0.24 }}
    >
      <TruthbusterMark size={Math.round(tileSize * 0.6)} />
    </span>
  );

  const word = (
    <span
      className="font-bold tracking-[-0.025em] text-slate-900"
      style={{ fontSize: tileSize * 0.5 }}
    >
      Truthbuster
    </span>
  );

  if (stacked) {
    return (
      <div className={cn('flex flex-col items-center gap-3', className)}>
        {tile}
        {word}
        {tagline && (
          <p className="text-sm text-slate-500">Catch the charge you’d have missed.</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center" style={{ gap: tileSize * 0.3 }}>
        {tile}
        {word}
      </div>
      {tagline && <p className="text-sm text-slate-500">Catch the charge you’d have missed.</p>}
    </div>
  );
}

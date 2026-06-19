'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AnomalyStatus } from '@/lib/types';

/** Mark an anomaly reviewed/dismissed. Analysis-only: never acts on a vendor. */
export function AnomalyActions({
  anomalyId,
  status,
}: {
  anomalyId: string;
  status: AnomalyStatus;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [current, setCurrent] = useState<AnomalyStatus>(status);

  async function update(next: AnomalyStatus) {
    setBusy(true);
    await fetch('/api/anomalies', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: anomalyId, status: next }),
    });
    setCurrent(next);
    setBusy(false);
    router.refresh();
  }

  if (current !== 'open') {
    return (
      <div className="card text-center text-sm text-slate-500">
        Marked as <span className="font-semibold capitalize">{current}</span>.
        <button
          onClick={() => update('open')}
          disabled={busy}
          className="ml-2 font-medium text-brand disabled:opacity-50"
        >
          Reopen
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <button onClick={() => update('reviewed')} disabled={busy} className="btn-primary flex-1">
        Mark reviewed
      </button>
      <button onClick={() => update('dismissed')} disabled={busy} className="btn-ghost flex-1">
        Dismiss
      </button>
    </div>
  );
}

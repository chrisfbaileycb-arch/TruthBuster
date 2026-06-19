'use client';

import { useState } from 'react';
import type { Severity } from '@/lib/types';

/**
 * Threshold configuration for anomaly alerts (Pro). Persisted client-side for
 * now; wire to a `notification_settings` table when the alerts worker ships.
 */
export function AlertSettingsForm() {
  const [minSeverity, setMinSeverity] = useState<Severity>('medium');
  const [minDeltaPct, setMinDeltaPct] = useState(5);
  const [channels, setChannels] = useState({ push: true, email: true });
  const [saved, setSaved] = useState(false);

  function save() {
    // Placeholder persistence — replace with a POST to /api/alert-settings.
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        'tb_alert_settings',
        JSON.stringify({ minSeverity, minDeltaPct, channels }),
      );
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <label className="block text-sm font-medium text-slate-700">Minimum severity to alert</label>
        <div className="flex gap-2">
          {(['low', 'medium', 'high'] as Severity[]).map((s) => (
            <button
              key={s}
              onClick={() => setMinSeverity(s)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold capitalize ${
                minSeverity === s
                  ? 'border-brand bg-brand/10 text-brand'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <label className="block text-sm font-medium text-slate-700">
          Alert on price changes above {minDeltaPct}%
        </label>
        <input
          type="range"
          min={1}
          max={50}
          value={minDeltaPct}
          onChange={(e) => setMinDeltaPct(Number(e.target.value))}
          className="mt-3 w-full accent-brand"
        />
      </div>

      <div className="card space-y-2">
        <p className="text-sm font-medium text-slate-700">Channels</p>
        {(['push', 'email'] as const).map((c) => (
          <label key={c} className="flex items-center justify-between text-sm capitalize text-slate-600">
            {c} notifications
            <input
              type="checkbox"
              checked={channels[c]}
              onChange={(e) => setChannels((prev) => ({ ...prev, [c]: e.target.checked }))}
              className="h-5 w-5 accent-brand"
            />
          </label>
        ))}
      </div>

      <button onClick={save} className="btn-primary w-full">
        {saved ? 'Saved!' : 'Save alert settings'}
      </button>
    </div>
  );
}

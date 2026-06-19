'use client';

import { useState } from 'react';
import { FEEDBACK_PROMPT } from '@/lib/disclosures';
import type { Feedback } from '@/lib/types';

/** "Was this accurate?" — records feedback on every anomaly card. */
export function FeedbackButtons({
  anomalyId,
  initial,
}: {
  anomalyId: string;
  initial?: Feedback | null;
}) {
  const [choice, setChoice] = useState<Feedback | null>(initial ?? null);
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);
  const [saving, setSaving] = useState(false);

  async function send(feedback: Feedback, withNote?: string) {
    setSaving(true);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: anomalyId, feedback, note: withNote }),
      });
      setChoice(feedback);
    } finally {
      setSaving(false);
    }
  }

  if (choice) {
    return (
      <p className="mt-3 text-xs font-medium text-emerald-600">
        Thanks — your feedback ({choice}) helps improve accuracy.
      </p>
    );
  }

  return (
    <div className="mt-3">
      <p className="mb-2 text-xs font-medium text-slate-600">{FEEDBACK_PROMPT}</p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => send('confirmed')}
          className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 disabled:opacity-50"
        >
          ✓ Yes
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => setShowNote((v) => !v)}
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
        >
          ✗ No — here&apos;s what happened
        </button>
      </div>
      {showNote && (
        <div className="mt-2 space-y-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Tell us what actually happened (optional)"
            className="w-full rounded-lg border border-slate-200 p-2 text-xs"
            rows={2}
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => send('incorrect', note)}
            className="btn-primary w-full text-xs"
          >
            Submit feedback
          </button>
        </div>
      )}
    </div>
  );
}

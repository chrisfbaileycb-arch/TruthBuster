'use client';

import { useState } from 'react';
import type { Plan } from '@/lib/types';

/** Starts a Stripe Checkout session for a paid plan. */
export function UpgradeButton({ plan, label }: { plan: Plan; label: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error ?? 'Could not start checkout.');
        setLoading(false);
      }
    } catch {
      setError('Could not start checkout.');
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={checkout} disabled={loading} className="btn-primary w-full disabled:opacity-50">
        {loading ? 'Redirecting…' : label}
      </button>
      {error && <p className="mt-2 text-center text-xs text-red-600">{error}</p>}
    </div>
  );
}

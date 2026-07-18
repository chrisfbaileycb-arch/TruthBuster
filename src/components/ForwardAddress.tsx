'use client';

import { useState } from 'react';

const DOMAIN = 'in.truthbuster.app';

/** The "Forward your bills here" zero-effort intake address. */
export function ForwardAddress({ token }: { token: string | null }) {
  const [copied, setCopied] = useState(false);
  if (!token) return null;
  const address = `me-${token}@${DOMAIN}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        Forward bills here
      </p>
      <button
        type="button"
        onClick={copy}
        className="mt-1 flex w-full items-center justify-between gap-2 text-left"
      >
        <code className="truncate text-sm font-semibold text-brand">{address}</code>
        <span className="shrink-0 text-xs font-medium text-slate-400">
          {copied ? 'Copied!' : 'Tap to copy'}
        </span>
      </button>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">
        Forward any invoice email to this address and Truthbuster audits it automatically.
      </p>
    </div>
  );
}

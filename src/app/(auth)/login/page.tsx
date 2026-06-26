'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { TruthbusterMark } from '@/components/TruthbusterMark';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setError(null);

    const supabase = createClient();
    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ??
      (typeof window !== 'undefined' ? window.location.origin : '');

    const { error: err } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });

    if (err) {
      setError(err.message);
      setStatus('error');
    } else {
      setStatus('sent');
    }
  }

  return (
    <main className="app-shell flex min-h-screen flex-col justify-center space-y-6">
      <header className="space-y-1 text-center">
        <span className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A1413] text-white">
          <TruthbusterMark size={34} />
        </span>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">Truthbuster</p>
        <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
        <p className="text-sm text-slate-600">We’ll email you a magic link — no password.</p>
      </header>

      {status === 'sent' ? (
        <div className="card text-center">
          <p className="text-2xl">📬</p>
          <p className="mt-2 font-semibold text-slate-900">Check your inbox</p>
          <p className="mt-1 text-sm text-slate-600">
            We sent a sign-in link to <span className="font-medium">{email}</span>.
          </p>
        </div>
      ) : (
        <form onSubmit={sendMagicLink} className="card space-y-3">
          <label htmlFor="email" className="block text-sm font-medium text-slate-700">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
          />
          <button type="submit" disabled={status === 'sending'} className="btn-primary w-full disabled:opacity-50">
            {status === 'sending' ? 'Sending…' : 'Send magic link'}
          </button>
          {error && <p className="text-center text-sm text-red-600">{error}</p>}
        </form>
      )}

      <p className="text-center text-xs text-slate-400">
        New here?{' '}
        <Link href="/onboarding" className="font-medium text-brand">
          See how it works
        </Link>
      </p>
    </main>
  );
}

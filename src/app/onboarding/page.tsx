import Link from 'next/link';
import { ANALYSIS_ONLY_NOTE } from '@/lib/disclosures';

const STEPS = [
  {
    n: 1,
    title: 'Capture a document',
    body: 'Scan an invoice with your camera, upload a PDF, or forward a bill to your private audit inbox.',
  },
  {
    n: 2,
    title: 'We read and compare',
    body: 'Claude Vision extracts the details and the anomaly engine compares it against your history.',
  },
  {
    n: 3,
    title: 'You decide',
    body: 'Every flag carries a confidence score and a plain-English reason. Truthbuster never acts for you.',
  },
];

export default function OnboardingPage() {
  return (
    <main className="app-shell space-y-6">
      <header className="space-y-1 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">How it works</p>
        <h1 className="text-2xl font-bold text-slate-900">Three steps to your first audit</h1>
      </header>

      <ol className="space-y-3">
        {STEPS.map((s) => (
          <li key={s.n} className="card flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">
              {s.n}
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">{s.title}</h2>
              <p className="text-sm text-slate-600">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="rounded-xl border border-brand/20 bg-brand/5 px-3 py-2 text-xs leading-relaxed text-brand-dark">
        {ANALYSIS_ONLY_NOTE}
      </p>

      <Link href="/login" className="btn-primary w-full">
        Continue to sign in
      </Link>
    </main>
  );
}

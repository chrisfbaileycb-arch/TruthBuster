import Link from 'next/link';
import { ANALYSIS_ONLY_NOTE } from '@/lib/disclosures';
import { TruthbusterMark } from '@/components/TruthbusterMark';

const FEATURES = [
  ['📷', 'Scan or forward', 'Snap a photo, upload a PDF, or forward a bill to your private inbox.'],
  ['🔍', 'Claude Vision reads it', 'Vendor, amount, dates, and line items extracted automatically.'],
  ['🚩', 'Anomalies surfaced', 'Price drift, duplicate charges, dormant subscriptions — each with a confidence score.'],
];

export default function LandingPage() {
  return (
    <main className="app-shell space-y-8">
      <section className="space-y-3 pt-6 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0A1413] text-white">
          <TruthbusterMark size={40} />
        </span>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">Truthbuster</p>
        <h1 className="text-3xl font-bold leading-tight text-slate-900">
          Catch the charge you’d have missed.
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          Mobile-first analysis of your invoices and bank statements for spending
          anomalies — price drift, duplicate charges, and forgotten subscriptions.
        </p>
        <div className="flex flex-col gap-2 pt-2">
          <Link href="/onboarding" className="btn-primary">
            Get started
          </Link>
          <Link href="/login" className="btn-ghost">
            I already have an account
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        {FEATURES.map(([icon, title, body]) => (
          <div key={title} className="card flex gap-3">
            <span className="text-2xl">{icon}</span>
            <div>
              <h2 className="font-semibold text-slate-900">{title}</h2>
              <p className="text-sm text-slate-600">{body}</p>
            </div>
          </div>
        ))}
      </section>

      <p className="rounded-xl border border-brand/20 bg-brand/5 px-3 py-2 text-xs leading-relaxed text-brand-dark">
        {ANALYSIS_ONLY_NOTE}
      </p>

      <footer className="pt-2 text-center text-xs text-slate-400">
        <Link href="/privacy" className="font-medium text-brand">
          Privacy
        </Link>
        {' · '}
        <Link href="/terms" className="font-medium text-brand">
          Terms
        </Link>
      </footer>
    </main>
  );
}

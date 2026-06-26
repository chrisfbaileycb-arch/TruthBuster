import Link from 'next/link';

export const metadata = { title: 'Terms of Service — Truthbuster' };

const UPDATED = 'June 26, 2026';

export default function TermsPage() {
  return (
    <main className="app-shell space-y-6">
      <Link href="/" className="text-sm font-medium text-brand">
        ← Back
      </Link>

      <header>
        <h1 className="text-2xl font-bold text-slate-900">Terms of Service</h1>
        <p className="mt-1 text-sm text-slate-500">Last updated {UPDATED}</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed text-slate-600">
        <p>
          By using Truthbuster you agree to these terms. Please read them carefully.
        </p>
      </section>

      <Section title="What Truthbuster does — and doesn’t">
        <p>
          Truthbuster analyzes the documents you provide and surfaces potential anomalies.
          It is an <strong>analysis-only</strong> tool: it never moves money, cancels
          subscriptions, makes payments, or contacts vendors on your behalf. Any action you
          take in response to a finding is your decision.
        </p>
      </Section>

      <Section title="Not financial or legal advice">
        <p>
          Findings are pattern-based estimates, not professional advice or guarantees of
          accuracy. Not every flagged item is an error. Always verify a finding against your
          actual vendor account and statements before acting on it.
        </p>
      </Section>

      <Section title="Your responsibilities">
        <ul className="list-disc space-y-1 pl-5">
          <li>Only upload documents you have the right to analyze.</li>
          <li>Keep your account credentials secure.</li>
          <li>Don’t misuse, reverse-engineer, or attempt to disrupt the service.</li>
        </ul>
      </Section>

      <Section title="Plans and billing">
        <p>
          Paid plans (Pro and Team) are billed through Stripe on a recurring basis until
          canceled. You can cancel at any time; access continues through the end of the
          current billing period. Free-plan scan limits reset monthly.
        </p>
      </Section>

      <Section title="No warranty">
        <p>
          The service is provided “as is,” without warranties of any kind. We do not warrant
          that every anomaly will be detected or that every flagged item is incorrect.
        </p>
      </Section>

      <Section title="Limitation of liability">
        <p>
          To the maximum extent permitted by law, Truthbuster is not liable for any indirect,
          incidental, or consequential damages, or for decisions you make based on findings.
          Our total liability is limited to the amount you paid us in the preceding twelve
          months.
        </p>
      </Section>

      <Section title="Termination">
        <p>
          You may stop using Truthbuster and delete your account at any time. We may suspend
          accounts that violate these terms.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about these terms? Email{' '}
          <a className="font-medium text-brand" href="mailto:support@truthbuster.app">support@truthbuster.app</a>.
        </p>
      </Section>

      <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-700">
        This document is a starting template, not legal advice. Have it reviewed by a
        qualified attorney before launch, and update the company name and governing-law
        details once your entity is registered.
      </p>

      <p className="pt-2 text-center text-xs text-slate-400">
        See also our{' '}
        <Link href="/privacy" className="font-medium text-brand">
          Privacy Policy
        </Link>
        .
      </p>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <div className="text-sm leading-relaxed text-slate-600">{children}</div>
    </section>
  );
}

import Link from 'next/link';

export const metadata = { title: 'Privacy Policy — Truthbuster' };

const UPDATED = 'June 26, 2026';

export default function PrivacyPage() {
  return (
    <main className="app-shell space-y-6">
      <Link href="/" className="text-sm font-medium text-brand">
        ← Back
      </Link>

      <header>
        <h1 className="text-2xl font-bold text-slate-900">Privacy Policy</h1>
        <p className="mt-1 text-sm text-slate-500">Last updated {UPDATED}</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed text-slate-600">
        <p>
          Truthbuster (“we”, “us”) analyzes invoices and bank statements to surface
          potential spending anomalies. This policy explains what we collect, how we
          use it, and the choices you have. Truthbuster is <strong>analysis only</strong>
          — we never move money, cancel subscriptions, or contact vendors on your behalf.
        </p>
      </section>

      <Section title="What we collect">
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Account data</strong> — your email address and profile (display name, role, plan).</li>
          <li><strong>Documents you provide</strong> — invoices and statements you scan, upload, or forward to your audit inbox.</li>
          <li><strong>Extracted financial data</strong> — vendor names, amounts, dates, and line items read from those documents.</li>
          <li><strong>Usage data</strong> — scan counts and basic activity needed to operate the service and enforce plan limits.</li>
        </ul>
      </Section>

      <Section title="How we use it">
        <p>
          We use your documents and extracted data solely to detect anomalies and show
          you findings. We do not sell your data, and we never share it with the vendors
          who issued your bills.
        </p>
      </Section>

      <Section title="AI processing">
        <p>
          To read your documents, the file contents are sent to our AI provider
          (Anthropic’s Claude) for extraction. They process the data to return structured
          results and do not use your content to train their models. Detection itself runs
          on our own servers.
        </p>
      </Section>

      <Section title="Where your data lives">
        <p>
          Your data is stored with our infrastructure providers (database and file storage
          on Supabase; hosting on Vercel). Row-level security ensures users only ever access
          their own rows; accountants see only the clients actively linked to them. Data is
          encrypted in transit.
        </p>
      </Section>

      <Section title="Service providers">
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Anthropic</strong> — AI document extraction.</li>
          <li><strong>Supabase</strong> — authentication, database, and file storage.</li>
          <li><strong>Vercel</strong> — application hosting.</li>
          <li><strong>Stripe</strong> — subscription billing (we never see your full card number).</li>
          <li><strong>Email provider</strong> — magic-link sign-in and the forward-to-audit inbox.</li>
        </ul>
      </Section>

      <Section title="Your choices">
        <p>
          You can access and export your data, and request deletion of your account and its
          contents, at any time by contacting us. Deleting your account removes your
          documents and detected anomalies.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about privacy? Email <a className="font-medium text-brand" href="mailto:privacy@truthbuster.app">privacy@truthbuster.app</a>.
        </p>
      </Section>

      <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-700">
        This document is a starting template, not legal advice. Have it reviewed by a
        qualified attorney before launch, and update the company name and contact details
        once your entity is registered.
      </p>

      <p className="pt-2 text-center text-xs text-slate-400">
        See also our{' '}
        <Link href="/terms" className="font-medium text-brand">
          Terms of Service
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

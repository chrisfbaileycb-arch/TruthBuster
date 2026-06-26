import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getProfile } from '@/lib/data';
import { PRICING } from '@/lib/plans';
import { formatCurrency } from '@/lib/utils';
import { ForwardAddress } from '@/components/ForwardAddress';
import { SignOutButton } from '@/components/SignOutButton';
import { BottomNav } from '@/components/BottomNav';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  return (
    <>
      <main className="app-shell space-y-4">
        <header>
          <h1 className="text-xl font-bold text-slate-900">Account</h1>
          <p className="text-sm text-slate-500">Your profile, plan, and audit inbox.</p>
        </header>

        <div className="card space-y-3">
          <Row label="Name" value={profile.display_name ?? '—'} />
          <Row label="Role" value={profile.role === 'accountant' ? 'Practice Manager' : 'Individual'} />
          <Row label="Plan" value={`${capitalize(profile.plan)} · ${PRICING[profile.plan]}`} />
          <Row label="Realized savings" value={formatCurrency(profile.realized_savings)} />
        </div>

        <ForwardAddress token={profile.forward_token} />

        <Link href="/upgrade" className="btn-primary w-full">
          {profile.plan === 'free' ? 'Upgrade plan' : 'Manage plan'}
        </Link>

        <SignOutButton />

        <p className="pt-2 text-center text-xs text-slate-400">
          <Link href="/privacy" className="font-medium text-brand">
            Privacy
          </Link>
          {' · '}
          <Link href="/terms" className="font-medium text-brand">
            Terms
          </Link>
        </p>
      </main>
      <BottomNav />
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-900">{value}</span>
    </div>
  );
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

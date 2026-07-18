import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/data';
import { PRICING } from '@/lib/plans';
import { UpgradeButton } from '@/components/UpgradeButton';
import { BottomNav } from '@/components/BottomNav';

const TIERS = [
  {
    plan: 'pro' as const,
    name: 'Pro',
    tagline: 'For individuals who want every flag.',
    perks: [
      'Unlimited scans',
      'All six anomaly types',
      'Push + email alerts',
      'Export & forward-to-audit inbox',
      'Savings guarantee — find $20+/mo or it’s free',
    ],
  },
  {
    plan: 'team' as const,
    name: 'Team',
    tagline: 'For accountants & firms.',
    perks: [
      'Everything in Pro',
      'Practice Manager (multi-client)',
      'Clients sorted by risk',
      'White-label reports',
    ],
  },
];

export const dynamic = 'force-dynamic';

export default async function UpgradePage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  return (
    <>
      <main className="app-shell space-y-4">
        <header>
          <h1 className="text-xl font-bold text-slate-900">Upgrade</h1>
          <p className="text-sm text-slate-500">
            You’re on the <span className="font-semibold capitalize">{profile.plan}</span> plan.
          </p>
        </header>

        {TIERS.map((tier) => {
          const current = profile.plan === tier.plan;
          return (
            <div key={tier.plan} className="card space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-bold text-slate-900">{tier.name}</h2>
                <span className="text-sm font-semibold text-brand">{PRICING[tier.plan]}</span>
              </div>
              <p className="text-sm text-slate-600">{tier.tagline}</p>
              <ul className="space-y-1 text-sm text-slate-600">
                {tier.perks.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="text-brand">✓</span>
                    {p}
                  </li>
                ))}
              </ul>
              {current ? (
                <p className="rounded-xl bg-slate-100 py-2 text-center text-sm font-medium text-slate-500">
                  Your current plan
                </p>
              ) : (
                <UpgradeButton plan={tier.plan} label={`Upgrade to ${tier.name}`} />
              )}
            </div>
          );
        })}
      </main>
      <BottomNav />
    </>
  );
}

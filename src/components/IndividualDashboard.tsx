import Link from 'next/link';
import type { AnomalyRow } from '@/lib/types';
import type { Profile } from '@/lib/data';
import { computeHealthScore } from '@/lib/health-score';
import { formatCurrency } from '@/lib/utils';
import { MetricCard } from './MetricCard';
import { HealthScoreRing } from './HealthScoreRing';
import { AnomalyCard } from './AnomalyCard';
import { PrimaryDisclosure } from './Disclosure';
import { ForwardAddress } from './ForwardAddress';

export function IndividualDashboard({
  profile,
  anomalies,
}: {
  profile: Profile;
  anomalies: AnomalyRow[];
}) {
  const open = anomalies.filter((a) => a.status === 'open');
  const openHigh = open.filter((a) => a.severity === 'high').length;
  const health = computeHealthScore({
    anomalies,
    realizedSavings: profile.realized_savings,
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <Link href="/account" className="-m-1 rounded-lg p-1">
          <p className="text-sm text-slate-500">Welcome back</p>
          <h1 className="text-xl font-bold text-slate-900">
            {profile.display_name ?? 'there'}
          </h1>
        </Link>
        <Link href="/scan" className="btn-primary text-sm">
          + Scan
        </Link>
      </header>

      <PrimaryDisclosure />

      {/* Health score + savings */}
      <div className="card flex items-center gap-4">
        <HealthScoreRing score={health.score} grade={health.grade} />
        <div className="flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Subscription Health
          </p>
          <p className="mt-1 text-sm text-slate-600">{health.tips[0]}</p>
          <p className="mt-2 text-sm font-semibold text-emerald-600">
            {formatCurrency(profile.realized_savings)} saved so far
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label="Open flags"
          value={open.length}
          tone={open.length > 0 ? 'warning' : 'success'}
        />
        <MetricCard
          label="High severity"
          value={openHigh}
          tone={openHigh > 0 ? 'danger' : 'success'}
        />
      </div>

      <ForwardAddress token={profile.forward_token} />

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Recent anomalies</h2>
          <Link href="/history" className="text-xs font-medium text-brand">
            See all
          </Link>
        </div>
        {open.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">
            No open anomalies. Scan or forward a bill to start auditing.
          </div>
        ) : (
          <div className="space-y-3">
            {open.slice(0, 5).map((a) => (
              <AnomalyCard key={a.id} anomaly={a} href={`/anomaly/${a.id}`} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

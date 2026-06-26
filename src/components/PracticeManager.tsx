import Link from 'next/link';
import type { ClientSummary, Profile } from '@/lib/data';
import { MetricCard } from './MetricCard';
import { PrimaryDisclosure } from './Disclosure';
import { cn } from '@/lib/utils';

/** Accountant / firm "Practice Manager" view — a roster of clients by risk. */
export function PracticeManager({
  profile,
  clients,
}: {
  profile: Profile;
  clients: ClientSummary[];
}) {
  const critical = clients.filter((c) => c.openHigh > 0);
  const totalOpen = clients.reduce((sum, c) => sum + c.openTotal, 0);

  return (
    <div className="space-y-4">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">Practice Manager</p>
          <h1 className="text-xl font-bold text-slate-900">
            {profile.display_name ?? 'Your firm'}
          </h1>
        </div>
        <Link href="/account" className="text-sm font-medium text-brand">
          Account
        </Link>
      </header>

      <PrimaryDisclosure />

      <div className="grid grid-cols-3 gap-3">
        <MetricCard label="Clients" value={clients.length} />
        <MetricCard
          label="Critical"
          value={critical.length}
          tone={critical.length > 0 ? 'danger' : 'success'}
        />
        <MetricCard label="Open flags" value={totalOpen} tone={totalOpen > 0 ? 'warning' : 'success'} />
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Clients by risk</h2>
        {clients.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">
            No clients linked yet. Invite a client to start monitoring their spending.
          </div>
        ) : (
          <div className="space-y-2">
            {clients.map((c) => (
              <Link
                key={c.clientId}
                href={`/practice/${c.clientId}`}
                className="card flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900">{c.label}</p>
                  <p className="text-xs text-slate-500">{c.openTotal} open flag(s)</p>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-semibold',
                    c.openHigh > 0
                      ? 'bg-red-100 text-red-700'
                      : c.openTotal > 0
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700',
                  )}
                >
                  {c.openHigh > 0
                    ? `${c.openHigh} critical`
                    : c.openTotal > 0
                      ? 'Review'
                      : 'Clear'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

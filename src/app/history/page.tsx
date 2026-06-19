import { redirect } from 'next/navigation';
import { getAnomalies, getProfile } from '@/lib/data';
import { AnomalyCard } from '@/components/AnomalyCard';
import { PrimaryDisclosure } from '@/components/Disclosure';
import { BottomNav } from '@/components/BottomNav';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  const anomalies = await getAnomalies();

  return (
    <>
      <main className="app-shell space-y-4">
        <header>
          <h1 className="text-xl font-bold text-slate-900">History</h1>
          <p className="text-sm text-slate-500">Every anomaly Truthbuster has surfaced for you.</p>
        </header>

        <PrimaryDisclosure />

        {anomalies.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">
            Nothing here yet. Scan or forward a bill to start auditing.
          </div>
        ) : (
          <div className="space-y-3">
            {anomalies.map((a) => (
              <AnomalyCard key={a.id} anomaly={a} href={`/anomaly/${a.id}`} />
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </>
  );
}

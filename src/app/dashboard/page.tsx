import { redirect } from 'next/navigation';
import { getAnomalies, getPracticeClients, getProfile } from '@/lib/data';
import { IndividualDashboard } from '@/components/IndividualDashboard';
import { PracticeManager } from '@/components/PracticeManager';
import { BottomNav } from '@/components/BottomNav';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  return (
    <>
      <main className="app-shell">
        {profile.role === 'accountant' ? (
          <PracticeManager profile={profile} clients={await getPracticeClients()} />
        ) : (
          <IndividualDashboard profile={profile} anomalies={await getAnomalies()} />
        )}
      </main>
      <BottomNav />
    </>
  );
}

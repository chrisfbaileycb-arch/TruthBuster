import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getProfile } from '@/lib/data';
import { PLAN_LIMITS } from '@/lib/plans';
import { AlertSettingsForm } from '@/components/AlertSettingsForm';
import { BottomNav } from '@/components/BottomNav';

export const dynamic = 'force-dynamic';

export default async function AlertSettingsPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  const alertsEnabled = PLAN_LIMITS[profile.plan].alertsEnabled;

  return (
    <>
      <main className="app-shell space-y-4">
        <header>
          <h1 className="text-xl font-bold text-slate-900">Alert settings</h1>
          <p className="text-sm text-slate-500">
            Get notified when a new anomaly crosses your threshold.
          </p>
        </header>

        {alertsEnabled ? (
          <AlertSettingsForm />
        ) : (
          <div className="card space-y-3 text-center">
            <p className="text-sm text-slate-600">
              Alerts are a Pro feature. Upgrade to get notified the moment a flag appears.
            </p>
            <Link href="/upgrade" className="btn-primary w-full">
              Upgrade to Pro
            </Link>
          </div>
        )}
      </main>
      <BottomNav />
    </>
  );
}

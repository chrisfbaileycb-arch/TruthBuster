import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/data';
import type { AnomalyRow } from '@/lib/types';
import { AnomalyCard } from '@/components/AnomalyCard';
import { AnomalyActions } from '@/components/AnomalyActions';
import { BottomNav } from '@/components/BottomNav';
import { PER_ANOMALY_DISCLOSURE } from '@/lib/disclosures';

export const dynamic = 'force-dynamic';

export default async function AnomalyDetailPage({ params }: { params: { id: string } }) {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  const supabase = createClient();
  const { data } = await supabase
    .from('anomalies')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (!data) notFound();
  const anomaly = data as AnomalyRow;

  return (
    <>
      <main className="app-shell space-y-4">
        <Link href="/dashboard" className="text-sm font-medium text-brand">
          ← Back
        </Link>

        <AnomalyCard anomaly={anomaly} />

        <AnomalyActions anomalyId={anomaly.id} status={anomaly.status} />

        <p className="px-1 text-xs leading-relaxed text-slate-400">{PER_ANOMALY_DISCLOSURE}</p>
      </main>
      <BottomNav />
    </>
  );
}

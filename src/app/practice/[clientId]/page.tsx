import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/data';
import type { AnomalyRow } from '@/lib/types';
import { AnomalyCard } from '@/components/AnomalyCard';
import { PrimaryDisclosure } from '@/components/Disclosure';
import { BottomNav } from '@/components/BottomNav';

export const dynamic = 'force-dynamic';

export default async function PracticeClientPage({
  params,
}: {
  params: { clientId: string };
}) {
  const profile = await getProfile();
  if (!profile) redirect('/login');
  if (profile.role !== 'accountant') redirect('/dashboard');

  const supabase = createClient();

  // Confirm this accountant is actively linked to the client (RLS also enforces).
  const { data: link } = await supabase
    .from('accountant_clients')
    .select('client_label, status, profiles!accountant_clients_client_id_fkey(display_name)')
    .eq('accountant_id', profile.id)
    .eq('client_id', params.clientId)
    .eq('status', 'active')
    .maybeSingle();

  if (!link) notFound();

  const linkRow = link as { client_label: string | null; profiles?: { display_name?: string } };
  const label = linkRow.client_label ?? linkRow.profiles?.display_name ?? 'Client';

  const { data: anomalies } = await supabase
    .from('anomalies')
    .select('*')
    .eq('user_id', params.clientId)
    .eq('status', 'open')
    .order('severity', { ascending: true });

  const rows = (anomalies as AnomalyRow[]) ?? [];

  return (
    <>
      <main className="app-shell space-y-4">
        <Link href="/dashboard" className="text-sm font-medium text-brand">
          ← All clients
        </Link>
        <header>
          <p className="text-sm text-slate-500">Client</p>
          <h1 className="text-xl font-bold text-slate-900">{label}</h1>
        </header>

        <PrimaryDisclosure />

        {rows.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">
            No open anomalies for this client.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((a) => (
              <AnomalyCard key={a.id} anomaly={a} />
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </>
  );
}

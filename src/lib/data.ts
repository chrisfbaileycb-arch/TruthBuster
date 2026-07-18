// Server-side data helpers for pages (Server Components).
import { createClient } from './supabase/server';
import type { AnomalyRow, DocumentRow, Plan } from './types';

export interface Profile {
  id: string;
  display_name: string | null;
  role: 'individual' | 'accountant';
  plan: Plan;
  forward_token: string | null;
  realized_savings: number;
}

export async function getProfile(): Promise<Profile | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('profiles')
    .select('id, display_name, role, plan, forward_token, realized_savings')
    .eq('id', user.id)
    .maybeSingle();

  if (!data) {
    // Profile trigger may not have run in local dev — return a sane default.
    return {
      id: user.id,
      display_name: user.email ?? null,
      role: 'individual',
      plan: 'free',
      forward_token: null,
      realized_savings: 0,
    };
  }
  return data as Profile;
}

export async function getAnomalies(opts?: { status?: string }): Promise<AnomalyRow[]> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  let query = supabase
    .from('anomalies')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (opts?.status) query = query.eq('status', opts.status);

  const { data } = await query;
  return (data as AnomalyRow[]) ?? [];
}

export async function getDocuments(): Promise<DocumentRow[]> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  return (data as DocumentRow[]) ?? [];
}

export interface ClientSummary {
  clientId: string;
  label: string;
  openHigh: number;
  openTotal: number;
}

/** For accountants: clients with their open-anomaly rollups. */
export async function getPracticeClients(): Promise<ClientSummary[]> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: links } = await supabase
    .from('accountant_clients')
    .select('client_id, client_label, status, profiles!accountant_clients_client_id_fkey(display_name)')
    .eq('accountant_id', user.id)
    .eq('status', 'active');

  if (!links || links.length === 0) return [];

  const summaries: ClientSummary[] = [];
  for (const link of links as Array<{ client_id: string; client_label: string | null; profiles?: { display_name?: string } }>) {
    const { data: anomalies } = await supabase
      .from('anomalies')
      .select('severity, status')
      .eq('user_id', link.client_id)
      .eq('status', 'open');

    const rows = (anomalies as { severity: string }[]) ?? [];
    summaries.push({
      clientId: link.client_id,
      label: link.client_label ?? link.profiles?.display_name ?? 'Client',
      openHigh: rows.filter((r) => r.severity === 'high').length,
      openTotal: rows.length,
    });
  }

  // Surface the most critical clients first.
  return summaries.sort((a, b) => b.openHigh - a.openHigh || b.openTotal - a.openTotal);
}

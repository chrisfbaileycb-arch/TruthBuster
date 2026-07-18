import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAnomalies } from '@/lib/data';
import type { AnomalyStatus } from '@/lib/types';

export const runtime = 'nodejs';

const VALID_STATUS: AnomalyStatus[] = ['open', 'reviewed', 'dismissed'];

export async function GET(request: Request) {
  const status = new URL(request.url).searchParams.get('status') ?? undefined;
  const anomalies = await getAnomalies(status ? { status } : undefined);
  return NextResponse.json({ anomalies });
}

export async function PATCH(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { id, status } = (await request.json()) as { id?: string; status?: AnomalyStatus };
  if (!id || !status || !VALID_STATUS.includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { error } = await supabase
    .from('anomalies')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUsageStatus } from '@/lib/gating';

export const runtime = 'nodejs';

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const status = await getUsageStatus(supabase, user.id);
  // scansRemaining can be Infinity (unlimited) — JSON serialises that to null.
  return NextResponse.json({
    ...status,
    scansRemaining: Number.isFinite(status.scansRemaining) ? status.scansRemaining : null,
  });
}

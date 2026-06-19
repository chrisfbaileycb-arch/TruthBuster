import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Feedback } from '@/lib/types';

export const runtime = 'nodejs';

const VALID_FEEDBACK: Feedback[] = ['confirmed', 'incorrect', 'explained'];

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { id, feedback, note } = (await request.json()) as {
    id?: string;
    feedback?: Feedback;
    note?: string;
  };

  if (!id || !feedback || !VALID_FEEDBACK.includes(feedback)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { error } = await supabase
    .from('anomalies')
    .update({ feedback, feedback_note: note ?? null })
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

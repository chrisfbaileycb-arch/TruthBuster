import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { extractDocument, type SupportedMediaType } from '@/lib/claude/extraction';
import { processExtractedDocument } from '@/lib/process-document';
import type { Plan } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

const SUPPORTED: SupportedMediaType[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
];

/** Extract the per-user forward token from an address like me-<token>@in.truthbuster.app. */
function tokenFromAddress(address: string | null): string | null {
  if (!address) return null;
  const local = address.split('@')[0] ?? '';
  const match = local.match(/me-([a-z0-9]+)/i);
  return match?.[1] ?? null;
}

/**
 * Provider-agnostic inbound email intake (SendGrid Inbound Parse, Postmark, …).
 * Authenticated with a shared secret header; resolves the user by forward token
 * and runs each attachment through the same pipeline as a manual scan.
 */
export async function POST(request: Request) {
  const secret = process.env.INBOUND_EMAIL_SECRET;
  if (secret && request.headers.get('x-inbound-secret') !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const form = await request.formData();
  const to = (form.get('to') as string | null) ?? (form.get('recipient') as string | null);
  const token = tokenFromAddress(to);
  if (!token) {
    return NextResponse.json({ error: 'Could not resolve forward token' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, plan')
    .eq('forward_token', token)
    .maybeSingle();

  if (!profile) {
    return NextResponse.json({ error: 'Unknown forward token' }, { status: 404 });
  }

  const attachments = form
    .getAll('attachments')
    .concat(form.getAll('attachment1'))
    .filter((a): a is File => a instanceof File && SUPPORTED.includes(a.type as SupportedMediaType));

  if (attachments.length === 0) {
    return NextResponse.json({ error: 'No supported attachments' }, { status: 400 });
  }

  const results = [];
  for (const file of attachments) {
    const base64 = Buffer.from(await file.arrayBuffer()).toString('base64');
    const extraction = await extractDocument({
      base64,
      mediaType: file.type as SupportedMediaType,
    });
    const result = await processExtractedDocument({
      supabase,
      userId: profile.id,
      plan: profile.plan as Plan,
      extraction,
      rawFileUrl: null,
    });
    results.push({ documentId: result.document.id, anomalies: result.anomalies.length });
  }

  return NextResponse.json({ processed: results.length, results });
}

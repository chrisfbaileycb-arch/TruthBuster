import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { consumeScan } from '@/lib/gating';
import { extractDocument, type SupportedMediaType } from '@/lib/claude/extraction';
import { processExtractedDocument } from '@/lib/process-document';
import { getProfile } from '@/lib/data';

export const runtime = 'nodejs';
export const maxDuration = 60;

const SUPPORTED: SupportedMediaType[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
];

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const profile = await getProfile();
  const plan = profile?.plan ?? 'free';

  // Validate the upload BEFORE consuming a scan, so a bad file never costs the
  // user one of their monthly scans.
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  const mediaType = file.type as SupportedMediaType;
  if (!SUPPORTED.includes(mediaType)) {
    return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 415 });
  }

  // Enforce the monthly scan quota before spending a Vision call.
  const used = await consumeScan(supabase, user.id);
  if (used === null) {
    return NextResponse.json(
      { error: 'Monthly scan limit reached. Upgrade for unlimited scans.' },
      { status: 402 },
    );
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString('base64');

  try {
    const extraction = await extractDocument({ base64, mediaType });
    const result = await processExtractedDocument({
      supabase,
      userId: user.id,
      plan,
      extraction,
      rawFileUrl: null,
    });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Extraction failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

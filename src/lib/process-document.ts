// Shared pipeline: persist an extracted document, re-run detection over the
// user's recent documents, and upsert any new anomalies. Used by both the
// camera/upload scan route and the inbound forward-email route.

import type { SupabaseClient } from '@supabase/supabase-js';
import type { DetectedAnomaly, DocumentRow, ExtractionResult, Plan } from './types';
import { detectAnomalies } from './anomaly/engine';
import { monthOf, normaliseVendor, periodMonth } from './utils';

const RECENT_WINDOW_DAYS = 90;

export interface ProcessResult {
  document: DocumentRow;
  anomalies: DetectedAnomaly[];
}

export async function processExtractedDocument(params: {
  supabase: SupabaseClient;
  userId: string;
  plan: Plan;
  extraction: ExtractionResult;
  rawFileUrl: string | null;
}): Promise<ProcessResult> {
  const { supabase, userId, plan, extraction, rawFileUrl } = params;

  const vendorName =
    extraction.invoice?.vendor_name ??
    extraction.bank_statement?.transactions?.[0]?.merchant_normalized ??
    null;
  const docDate = extraction.invoice?.invoice_date ?? null;

  // 1. Persist the document.
  const { data: inserted, error: insertErr } = await supabase
    .from('documents')
    .insert({
      user_id: userId,
      type: extraction.document_type,
      vendor_name: vendorName,
      raw_file_url: rawFileUrl,
      extracted_data: extraction,
      scan_date: docDate ?? new Date().toISOString().slice(0, 10),
      period_month: monthOf(docDate) ?? periodMonth(),
      extraction_confidence: extraction.confidence,
      needs_review: extraction.confidence < 0.6 || extraction.needs_verification.length > 0,
    })
    .select('*')
    .single();

  if (insertErr) throw insertErr;
  const document = inserted as DocumentRow;

  // 2. Gather recent documents for cross-document detection.
  const since = new Date(Date.now() - RECENT_WINDOW_DAYS * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const { data: recentDocs } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .gte('scan_date', since);

  const docs = (recentDocs as DocumentRow[]) ?? [document];

  // 3. Load known vendor keys for unknown-vendor detection.
  const { data: vendors } = await supabase.from('vendor_registry').select('vendor_normalized');
  const knownVendors = new Set(
    (vendors ?? []).map((v: { vendor_normalized: string }) => normaliseVendor(v.vendor_normalized)),
  );

  // 4. Detect.
  const detected = detectAnomalies(docs, { plan, knownVendors });

  // 5. Upsert anomalies (dedupe_key unique index prevents duplicates).
  if (detected.length > 0) {
    const rows = detected.map((a) => ({ ...a, user_id: userId }));
    await supabase
      .from('anomalies')
      .upsert(rows, { onConflict: 'user_id,dedupe_key', ignoreDuplicates: true });
  }

  return { document, anomalies: detected };
}

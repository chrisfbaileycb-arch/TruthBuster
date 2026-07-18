import type { DocumentRow, ExtractionResult } from '@/lib/types';

let counter = 0;
function id() {
  counter += 1;
  return `doc-${counter}`;
}

export function invoiceDoc(params: {
  vendor: string;
  amount: number;
  date: string; // YYYY-MM-DD
  seatCount?: number | null;
  billing?: 'monthly' | 'annual';
}): DocumentRow {
  const extracted: ExtractionResult = {
    document_type: 'invoice',
    confidence: 0.95,
    needs_verification: [],
    invoice: {
      vendor_name: params.vendor,
      amount_total: params.amount,
      invoice_date: params.date,
      billing_period: params.billing ?? 'monthly',
      line_items: [],
      seat_count: params.seatCount ?? null,
      plan_name: null,
    },
  };
  return baseDoc('invoice', params.vendor, params.date, extracted);
}

export function bankDoc(
  txns: Array<{ vendor: string; amount: number; date: string; saas?: boolean }>,
): DocumentRow {
  const extracted: ExtractionResult = {
    document_type: 'bank_statement',
    confidence: 0.9,
    needs_verification: [],
    bank_statement: {
      statement_period: null,
      transactions: txns.map((t) => ({
        date: t.date,
        merchant_raw: t.vendor.toUpperCase(),
        merchant_normalized: t.vendor,
        amount: t.amount,
        type: 'debit',
        likely_saas: t.saas ?? true,
      })),
    },
  };
  return baseDoc('bank_statement', null, txns[0]?.date ?? '2026-01-01', extracted);
}

function baseDoc(
  type: 'invoice' | 'bank_statement',
  vendor: string | null,
  date: string,
  extracted: ExtractionResult,
): DocumentRow {
  return {
    id: id(),
    user_id: 'user-1',
    type,
    vendor_name: vendor,
    raw_file_url: null,
    extracted_data: extracted,
    scan_date: date,
    period_month: date.slice(0, 7),
    extraction_confidence: extracted.confidence,
    needs_review: false,
    created_at: `${date}T00:00:00Z`,
  };
}

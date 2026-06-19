// Shared domain types for Truthbuster.

export type DocumentType = 'invoice' | 'bank_statement';

export type AnomalyType =
  | 'price_drift'
  | 'cross_source_mismatch'
  | 'duplicate_charge'
  | 'dormant_subscription'
  | 'billing_frequency_shift'
  | 'unknown_vendor';

export type Severity = 'high' | 'medium' | 'low';
export type AnomalyStatus = 'open' | 'reviewed' | 'dismissed';
export type Feedback = 'confirmed' | 'incorrect' | 'explained';
export type Plan = 'free' | 'pro' | 'team';

// ── Extraction shapes (what Claude Vision returns) ────────────────────────
export interface InvoiceLineItem {
  description: string;
  amount: number;
}

export interface InvoiceExtraction {
  vendor_name: string | null;
  amount_total: number | null;
  invoice_date: string | null; // YYYY-MM-DD
  billing_period: 'monthly' | 'annual' | 'unknown' | null;
  line_items: InvoiceLineItem[];
  seat_count: number | null;
  plan_name: string | null;
}

export interface BankTransaction {
  date: string; // YYYY-MM-DD
  merchant_raw: string;
  merchant_normalized: string;
  amount: number;
  type: 'debit' | 'credit';
  likely_saas: boolean;
}

export interface BankStatementExtraction {
  statement_period: string | null; // 'YYYY-MM to YYYY-MM'
  transactions: BankTransaction[];
}

export interface ExtractionResult {
  document_type: DocumentType;
  confidence: number; // 0.0 - 1.0
  needs_verification: { field: string; reason: string }[];
  invoice?: InvoiceExtraction;
  bank_statement?: BankStatementExtraction;
}

// ── Persisted rows ────────────────────────────────────────────────────────
export interface DocumentRow {
  id: string;
  user_id: string;
  type: DocumentType;
  vendor_name: string | null;
  raw_file_url: string | null;
  extracted_data: ExtractionResult | null;
  scan_date: string | null;
  period_month: string | null;
  extraction_confidence: number | null;
  needs_review: boolean;
  created_at: string;
}

export interface AnomalyRow {
  id: string;
  user_id: string;
  anomaly_type: AnomalyType;
  severity: Severity;
  vendor_name: string | null;
  previous_amount: number | null;
  current_amount: number | null;
  delta_amount: number | null;
  delta_pct: number | null;
  confidence: number;
  reasoning: string | null;
  source_document_ids: string[] | null;
  feedback: Feedback | null;
  feedback_note: string | null;
  status: AnomalyStatus;
  dedupe_key: string | null;
  created_at: string;
}

// A freshly detected anomaly before it is persisted.
export type DetectedAnomaly = Omit<
  AnomalyRow,
  'id' | 'user_id' | 'feedback' | 'feedback_note' | 'status' | 'created_at'
>;

export interface ScanUsageRow {
  id: string;
  user_id: string;
  month: string;
  scans_used: number;
  plan: Plan;
}

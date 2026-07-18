// Pure anomaly detectors. Each takes the user's recent documents and returns
// freshly-detected anomalies (not yet persisted). No I/O, no framework — these
// are unit-tested in isolation.

import type {
  BankTransaction,
  DetectedAnomaly,
  DocumentRow,
  InvoiceExtraction,
  Severity,
} from '../types';
import { monthOf, normaliseVendor, sameMonth } from '../utils';

// ── shared helpers ─────────────────────────────────────────────────────────

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function daysBetween(a: string, b: string): number {
  const ta = Date.parse(a);
  const tb = Date.parse(b);
  if (Number.isNaN(ta) || Number.isNaN(tb)) return Infinity;
  return Math.abs(tb - ta) / 86_400_000;
}

type AnomalyDraft = Omit<DetectedAnomaly, 'previous_amount' | 'current_amount'> & {
  previous_amount?: number | null;
  current_amount?: number | null;
};

function makeAnomaly(a: AnomalyDraft): DetectedAnomaly {
  return {
    previous_amount: a.previous_amount ?? null,
    current_amount: a.current_amount ?? null,
    ...a,
  };
}

interface InvoiceItem {
  doc: DocumentRow;
  inv: InvoiceExtraction;
}

function invoicesByVendor(docs: DocumentRow[]): Map<string, InvoiceItem[]> {
  const groups = new Map<string, InvoiceItem[]>();
  for (const doc of docs) {
    if (doc.type !== 'invoice') continue;
    const inv = doc.extracted_data?.invoice;
    if (!inv || inv.vendor_name == null) continue;
    const key = normaliseVendor(inv.vendor_name);
    if (!key) continue;
    const list = groups.get(key);
    if (list) list.push({ doc, inv });
    else groups.set(key, [{ doc, inv }]);
  }
  return groups;
}

interface TxnItem {
  doc: DocumentRow;
  t: BankTransaction;
}

function bankTransactions(docs: DocumentRow[]): TxnItem[] {
  const out: TxnItem[] = [];
  for (const doc of docs) {
    if (doc.type !== 'bank_statement') continue;
    for (const t of doc.extracted_data?.bank_statement?.transactions ?? []) {
      out.push({ doc, t });
    }
  }
  return out;
}

// ── price drift ────────────────────────────────────────────────────────────
// Same vendor billed more than 5% higher month-over-month. Confidence drops
// when a seat-count change plausibly explains the increase.

export function detectPriceDrift(docs: DocumentRow[]): DetectedAnomaly[] {
  const out: DetectedAnomaly[] = [];

  for (const [key, items] of invoicesByVendor(docs)) {
    if (items.length < 2) continue;
    items.sort((a, b) =>
      (a.inv.invoice_date ?? '').localeCompare(b.inv.invoice_date ?? ''),
    );

    for (let i = 1; i < items.length; i++) {
      const prev = items[i - 1];
      const cur = items[i];
      const p = prev.inv.amount_total;
      const c = cur.inv.amount_total;
      if (p == null || c == null || p === 0) continue;

      const deltaPct = ((c - p) / p) * 100;
      if (deltaPct <= 5) continue; // within tolerance, or a price drop

      const seatChanged = prev.inv.seat_count !== cur.inv.seat_count;
      const severity: Severity = deltaPct >= 20 ? 'high' : 'medium';
      const confidence = seatChanged ? 0.55 : 0.9;

      out.push(
        makeAnomaly({
          anomaly_type: 'price_drift',
          severity,
          vendor_name: cur.inv.vendor_name,
          previous_amount: p,
          current_amount: c,
          delta_amount: round(c - p),
          delta_pct: round(deltaPct),
          confidence,
          reasoning: seatChanged
            ? `${cur.inv.vendor_name} rose ${round(deltaPct)}% (${p} → ${c}), but your seat count also changed — the increase may be expected.`
            : `${cur.inv.vendor_name} increased ${round(deltaPct)}% (${p} → ${c}) with no seat change on record.`,
          source_document_ids: [prev.doc.id, cur.doc.id],
          dedupe_key: `price_drift:${key}:${cur.doc.period_month ?? monthOf(cur.inv.invoice_date)}`,
        }),
      );
    }
  }

  return out;
}

// ── cross-source mismatch ──────────────────────────────────────────────────
// The invoice amount and the matching bank charge disagree by more than $1.

export function detectCrossSourceMismatch(docs: DocumentRow[]): DetectedAnomaly[] {
  const TOLERANCE = 1; // dollars
  const txns = bankTransactions(docs);
  const out: DetectedAnomaly[] = [];

  for (const doc of docs) {
    if (doc.type !== 'invoice') continue;
    const inv = doc.extracted_data?.invoice;
    if (!inv || inv.vendor_name == null || inv.amount_total == null) continue;
    const key = normaliseVendor(inv.vendor_name);
    if (!key) continue;

    const match = txns.find(
      (bt) =>
        normaliseVendor(bt.t.merchant_normalized) === key &&
        sameMonth(inv.invoice_date, bt.t.date),
    );
    if (!match) continue;

    const invAmt = inv.amount_total;
    const bankAmt = match.t.amount;
    const gap = Math.abs(bankAmt - invAmt);
    if (gap <= TOLERANCE) continue;

    const severity: Severity = gap > 10 ? 'high' : gap > 3 ? 'medium' : 'low';

    out.push(
      makeAnomaly({
        anomaly_type: 'cross_source_mismatch',
        severity,
        vendor_name: inv.vendor_name,
        previous_amount: invAmt,
        current_amount: bankAmt,
        delta_amount: round(bankAmt - invAmt),
        delta_pct: invAmt ? round(((bankAmt - invAmt) / invAmt) * 100) : null,
        confidence: 0.91,
        reasoning: `Your ${inv.vendor_name} invoice shows ${invAmt} but the bank was charged ${bankAmt} — a ${round(gap)} difference.`,
        source_document_ids: [doc.id, match.doc.id],
        dedupe_key: `cross_source_mismatch:${key}:${monthOf(inv.invoice_date)}`,
      }),
    );
  }

  return out;
}

// ── duplicate charge ───────────────────────────────────────────────────────
// Same vendor + same amount charged twice inside a short window (not normal
// monthly recurrence).

export function detectDuplicateCharge(docs: DocumentRow[]): DetectedAnomaly[] {
  const WINDOW_DAYS = 7;
  const AMOUNT_TOLERANCE = 0.01;
  const txns = bankTransactions(docs);
  const out: DetectedAnomaly[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < txns.length; i++) {
    for (let j = i + 1; j < txns.length; j++) {
      const a = txns[i].t;
      const b = txns[j].t;
      const key = normaliseVendor(a.merchant_normalized);
      if (!key || key !== normaliseVendor(b.merchant_normalized)) continue;
      if (Math.abs(a.amount - b.amount) > AMOUNT_TOLERANCE) continue;
      if (daysBetween(a.date, b.date) > WINDOW_DAYS) continue;

      const [d1, d2] = [a.date, b.date].sort();
      const dedupe = `duplicate_charge:${key}:${a.amount}:${d1}:${d2}`;
      if (seen.has(dedupe)) continue;
      seen.add(dedupe);

      out.push(
        makeAnomaly({
          anomaly_type: 'duplicate_charge',
          severity: 'high',
          vendor_name: a.merchant_normalized,
          previous_amount: a.amount,
          current_amount: b.amount,
          delta_amount: 0,
          delta_pct: 0,
          confidence: 0.85,
          reasoning: `${a.merchant_normalized} was charged ${a.amount} twice within ${Math.round(daysBetween(d1, d2))} day(s) — possible duplicate.`,
          source_document_ids: [txns[i].doc.id, txns[j].doc.id],
          dedupe_key: dedupe,
        }),
      );
    }
  }

  return out;
}

// ── dormant subscription ───────────────────────────────────────────────────
// A recurring SaaS charge on the bank statement with no corresponding invoice
// on file — a subscription you may be paying for but no longer using.

export function detectDormantSubscription(docs: DocumentRow[]): DetectedAnomaly[] {
  const invoiceVendors = new Set(
    docs
      .filter((d) => d.type === 'invoice')
      .map((d) => normaliseVendor(d.extracted_data?.invoice?.vendor_name)),
  );

  const out: DetectedAnomaly[] = [];
  const flagged = new Set<string>();

  for (const { doc, t } of bankTransactions(docs)) {
    if (!t.likely_saas) continue;
    const key = normaliseVendor(t.merchant_normalized);
    if (!key || invoiceVendors.has(key) || flagged.has(key)) continue;
    flagged.add(key);

    out.push(
      makeAnomaly({
        anomaly_type: 'dormant_subscription',
        severity: 'medium',
        vendor_name: t.merchant_normalized,
        previous_amount: null,
        current_amount: t.amount,
        delta_amount: null,
        delta_pct: null,
        confidence: 0.6,
        reasoning: `Recurring ${t.merchant_normalized} charge with no recent invoice or activity on file — a possible forgotten subscription.`,
        source_document_ids: [doc.id],
        dedupe_key: `dormant_subscription:${key}`,
      }),
    );
  }

  return out;
}

// ── billing frequency shift ────────────────────────────────────────────────
// A vendor switched billing cadence (e.g. monthly → annual), which can mask a
// large up-front charge.

export function detectBillingFrequencyShift(docs: DocumentRow[]): DetectedAnomaly[] {
  const out: DetectedAnomaly[] = [];

  for (const [key, items] of invoicesByVendor(docs)) {
    if (items.length < 2) continue;
    items.sort((a, b) =>
      (a.inv.invoice_date ?? '').localeCompare(b.inv.invoice_date ?? ''),
    );

    for (let i = 1; i < items.length; i++) {
      const prev = items[i - 1].inv.billing_period;
      const cur = items[i].inv.billing_period;
      if (!prev || !cur || prev === 'unknown' || cur === 'unknown' || prev === cur) continue;

      out.push(
        makeAnomaly({
          anomaly_type: 'billing_frequency_shift',
          severity: 'medium',
          vendor_name: items[i].inv.vendor_name,
          previous_amount: items[i - 1].inv.amount_total,
          current_amount: items[i].inv.amount_total,
          delta_amount: null,
          delta_pct: null,
          confidence: 0.75,
          reasoning: `${items[i].inv.vendor_name} billing changed from ${prev} to ${cur}.`,
          source_document_ids: [items[i - 1].doc.id, items[i].doc.id],
          dedupe_key: `billing_frequency_shift:${key}:${items[i].doc.period_month}`,
        }),
      );
    }
  }

  return out;
}

// ── unknown vendor ─────────────────────────────────────────────────────────
// A likely-SaaS charge whose vendor isn't in the known registry — worth a look
// (could be a misread merchant string or a charge you don't recognise).

export function detectUnknownVendor(
  docs: DocumentRow[],
  knownVendors: Set<string>,
): DetectedAnomaly[] {
  const out: DetectedAnomaly[] = [];
  const flagged = new Set<string>();

  for (const { doc, t } of bankTransactions(docs)) {
    if (!t.likely_saas) continue;
    const key = normaliseVendor(t.merchant_normalized);
    if (!key || knownVendors.has(key) || flagged.has(key)) continue;
    flagged.add(key);

    out.push(
      makeAnomaly({
        anomaly_type: 'unknown_vendor',
        severity: 'low',
        vendor_name: t.merchant_normalized,
        previous_amount: null,
        current_amount: t.amount,
        delta_amount: null,
        delta_pct: null,
        confidence: 0.5,
        reasoning: `${t.merchant_normalized} isn't a recognised vendor — confirm this charge is one you expect.`,
        source_document_ids: [doc.id],
        dedupe_key: `unknown_vendor:${key}`,
      }),
    );
  }

  return out;
}

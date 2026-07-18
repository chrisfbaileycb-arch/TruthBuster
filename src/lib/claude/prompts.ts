// Extraction prompt for Claude Vision. The model receives an image/PDF page
// plus this instruction and must return ONLY valid JSON.

export const EXTRACTION_SYSTEM_PROMPT = `You are a precise financial-document extraction engine.
You analyse a photo or PDF of a financial document and return structured JSON.
You never invent values. When a field is unclear or missing, you set it to null
and record it in needs_verification. You output JSON only — no prose, no markdown.`;

export const EXTRACTION_PROMPT = `Determine whether this document is an INVOICE or a BANK STATEMENT, then extract.

If INVOICE, populate "invoice":
- vendor_name: company issuing the invoice
- amount_total: final amount charged (number)
- invoice_date: YYYY-MM-DD
- billing_period: "monthly" | "annual" | "unknown"
- line_items: array of { description, amount }
- seat_count: number of licenses/seats if mentioned, else null
- plan_name: subscription tier if mentioned, else null

If BANK STATEMENT, populate "bank_statement":
- statement_period: "YYYY-MM to YYYY-MM"
- transactions: array of {
    date: YYYY-MM-DD,
    merchant_raw: exact text as shown,
    merchant_normalized: clean company name,
    amount: number (positive),
    type: "debit" | "credit",
    likely_saas: true | false
  }

For any field that is unclear or ambiguous, set it to null and add an entry to
"needs_verification": [{ "field": "<name>", "reason": "<brief reason>" }].

Return a single JSON object with exactly this shape:
{
  "document_type": "invoice" | "bank_statement",
  "confidence": <number 0.0-1.0 reflecting overall extraction quality>,
  "needs_verification": [...],
  "invoice": { ... } | null,
  "bank_statement": { ... } | null
}

Return valid JSON only. No explanation, no markdown fences.`;

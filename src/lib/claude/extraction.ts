import Anthropic from '@anthropic-ai/sdk';
import { EXTRACTION_PROMPT, EXTRACTION_SYSTEM_PROMPT } from './prompts';
import type { ExtractionResult } from '../types';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

let _client: Anthropic | null = null;
function client(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not configured');
    _client = new Anthropic({ apiKey });
  }
  return _client;
}

export type SupportedMediaType =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'image/gif'
  | 'application/pdf';

export interface ExtractionInput {
  /** Base64-encoded file contents (no data: prefix). */
  base64: string;
  mediaType: SupportedMediaType;
}

/**
 * Send a document to Claude Vision and parse the structured extraction.
 * Throws on a hard API error; returns a low-confidence result if the model
 * replies with something that is not parseable JSON.
 */
export async function extractDocument(input: ExtractionInput): Promise<ExtractionResult> {
  const isPdf = input.mediaType === 'application/pdf';

  const documentBlock = isPdf
    ? {
        type: 'document' as const,
        source: { type: 'base64' as const, media_type: 'application/pdf' as const, data: input.base64 },
      }
    : {
        type: 'image' as const,
        source: { type: 'base64' as const, media_type: input.mediaType, data: input.base64 },
      };

  // PDF "document" blocks are accepted at runtime but aren't in the stable
  // content-block union for this SDK version, so cast the assembled content.
  const content = [
    documentBlock,
    { type: 'text' as const, text: EXTRACTION_PROMPT },
  ] as unknown as Anthropic.MessageParam['content'];

  const response = await client().messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [{ role: 'user', content }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('\n');

  return parseExtraction(text);
}

/** Tolerant JSON parser — strips markdown fences and trims to the JSON object. */
export function parseExtraction(raw: string): ExtractionResult {
  const cleaned = stripToJson(raw);
  try {
    const parsed = JSON.parse(cleaned) as ExtractionResult;
    return normaliseExtraction(parsed);
  } catch {
    return {
      document_type: 'invoice',
      confidence: 0,
      needs_verification: [
        { field: '_all', reason: 'Model response was not valid JSON; manual review required.' },
      ],
    };
  }
}

function stripToJson(raw: string): string {
  let s = raw.trim();
  // Remove ```json ... ``` fences if present.
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    s = s.slice(start, end + 1);
  }
  return s;
}

function normaliseExtraction(e: ExtractionResult): ExtractionResult {
  return {
    document_type: e.document_type === 'bank_statement' ? 'bank_statement' : 'invoice',
    confidence: typeof e.confidence === 'number' ? Math.max(0, Math.min(1, e.confidence)) : 0,
    needs_verification: Array.isArray(e.needs_verification) ? e.needs_verification : [],
    invoice: e.invoice ?? undefined,
    bank_statement: e.bank_statement ?? undefined,
  };
}

// Small framework-agnostic helpers shared across the app.

/** 'YYYY-MM' for a Date (defaults to now). */
export function periodMonth(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** 'YYYY-MM' for an ISO-ish date string, or null if unparseable. */
export function monthOf(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return periodMonth(d);
}

export function sameMonth(a: string | null, b: string | null): boolean {
  const ma = monthOf(a);
  const mb = monthOf(b);
  return ma !== null && ma === mb;
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatPct(pct: number | null | undefined): string {
  if (pct === null || pct === undefined || Number.isNaN(pct)) return '—';
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

/** Normalise a vendor/merchant string for grouping + matching. */
export function normaliseVendor(name: string | null | undefined): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/[*#].*$/, '') // drop card-network suffixes like "FIGMA *MONTHLY"
    .replace(/\b(inc|llc|ltd|co|corp|com|technologies|software)\b/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

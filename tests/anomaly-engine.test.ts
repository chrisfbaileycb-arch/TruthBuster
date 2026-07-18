import { describe, expect, it } from 'vitest';
import { detectAnomalies } from '@/lib/anomaly/engine';
import {
  detectCrossSourceMismatch,
  detectDuplicateCharge,
  detectPriceDrift,
} from '@/lib/anomaly/detectors';
import { bankDoc, invoiceDoc } from './fixtures';

describe('price drift', () => {
  it('flags a >5% increase with no seat change', () => {
    const docs = [
      invoiceDoc({ vendor: 'Figma', amount: 45, date: '2026-01-05' }),
      invoiceDoc({ vendor: 'Figma', amount: 60, date: '2026-02-05' }),
    ];
    const found = detectPriceDrift(docs);
    expect(found).toHaveLength(1);
    expect(found[0].anomaly_type).toBe('price_drift');
    expect(found[0].severity).toBe('high'); // 33% jump
    expect(found[0].current_amount).toBe(60);
    expect(found[0].confidence).toBeGreaterThan(0.8);
  });

  it('ignores changes within the 5% threshold', () => {
    const docs = [
      invoiceDoc({ vendor: 'Slack', amount: 100, date: '2026-01-05' }),
      invoiceDoc({ vendor: 'Slack', amount: 103, date: '2026-02-05' }),
    ];
    expect(detectPriceDrift(docs)).toHaveLength(0);
  });

  it('lowers confidence when a seat change explains the move', () => {
    const docs = [
      invoiceDoc({ vendor: 'Notion', amount: 80, date: '2026-01-05', seatCount: 8 }),
      invoiceDoc({ vendor: 'Notion', amount: 120, date: '2026-02-05', seatCount: 12 }),
    ];
    const found = detectPriceDrift(docs);
    expect(found).toHaveLength(1);
    expect(found[0].confidence).toBeLessThan(0.8);
  });
});

describe('cross-source mismatch', () => {
  it('flags an invoice vs bank gap above the $1 tolerance', () => {
    const docs = [
      invoiceDoc({ vendor: 'Adobe', amount: 52.99, date: '2026-03-10' }),
      bankDoc([{ vendor: 'Adobe', amount: 64.99, date: '2026-03-12' }]),
    ];
    const found = detectCrossSourceMismatch(docs);
    expect(found).toHaveLength(1);
    expect(found[0].severity).toBe('high'); // $12 gap (> $10)
    expect(found[0].confidence).toBeCloseTo(0.91);
  });

  it('does not flag when amounts match within tolerance', () => {
    const docs = [
      invoiceDoc({ vendor: 'Zoom', amount: 14.99, date: '2026-03-10' }),
      bankDoc([{ vendor: 'Zoom', amount: 15.0, date: '2026-03-11' }]),
    ];
    expect(detectCrossSourceMismatch(docs)).toHaveLength(0);
  });
});

describe('duplicate charge', () => {
  it('flags the same vendor + amount within the window', () => {
    const docs = [
      bankDoc([
        { vendor: 'GitHub', amount: 21, date: '2026-04-01' },
        { vendor: 'GitHub', amount: 21, date: '2026-04-03' },
      ]),
    ];
    const found = detectDuplicateCharge(docs);
    expect(found).toHaveLength(1);
    expect(found[0].anomaly_type).toBe('duplicate_charge');
  });

  it('ignores repeat charges outside the window (normal monthly billing)', () => {
    const docs = [
      bankDoc([
        { vendor: 'GitHub', amount: 21, date: '2026-04-01' },
        { vendor: 'GitHub', amount: 21, date: '2026-05-01' },
      ]),
    ];
    expect(detectDuplicateCharge(docs)).toHaveLength(0);
  });
});

describe('engine plan gating + sorting', () => {
  it('hides Pro-only anomaly types on the free plan', () => {
    const docs = [
      bankDoc([
        { vendor: 'GitHub', amount: 21, date: '2026-04-01' },
        { vendor: 'GitHub', amount: 21, date: '2026-04-02' },
      ]),
    ];
    // duplicate_charge is not in the free allow-list.
    const free = detectAnomalies(docs, { plan: 'free' });
    expect(free.some((a) => a.anomaly_type === 'duplicate_charge')).toBe(false);

    const pro = detectAnomalies(docs, { plan: 'pro' });
    expect(pro.some((a) => a.anomaly_type === 'duplicate_charge')).toBe(true);
  });

  it('sorts high severity before medium', () => {
    const docs = [
      invoiceDoc({ vendor: 'Figma', amount: 45, date: '2026-01-05' }),
      invoiceDoc({ vendor: 'Figma', amount: 90, date: '2026-02-05' }), // high drift
      bankDoc([{ vendor: 'Dropbox', amount: 12, date: '2026-02-10', saas: true }]), // dormant, medium
    ];
    const result = detectAnomalies(docs, { plan: 'pro' });
    expect(result.length).toBeGreaterThanOrEqual(2);
    expect(result[0].severity).toBe('high');
  });

  it('dedupes identical findings by dedupe_key', () => {
    const docs = [
      invoiceDoc({ vendor: 'Figma', amount: 45, date: '2026-01-05' }),
      invoiceDoc({ vendor: 'Figma', amount: 90, date: '2026-02-05' }),
    ];
    const result = detectAnomalies(docs, { plan: 'pro' });
    const keys = result.map((a) => a.dedupe_key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

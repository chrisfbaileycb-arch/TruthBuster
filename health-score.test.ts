import { describe, expect, it } from 'vitest';
import { computeHealthScore } from '@/lib/health-score';

describe('health score', () => {
  it('is high (grade A) when there are no open flags', () => {
    const r = computeHealthScore({ anomalies: [], realizedSavings: 0 });
    expect(r.score).toBe(100);
    expect(r.grade).toBe('A');
  });

  it('drops sharply for open high-severity flags', () => {
    const r = computeHealthScore({
      anomalies: [
        { severity: 'high', status: 'open', feedback: null },
        { severity: 'high', status: 'open', feedback: null },
      ],
      realizedSavings: 0,
    });
    expect(r.openHighCount).toBe(2);
    expect(r.score).toBeLessThan(100);
    expect(r.tips[0]).toMatch(/high-severity/i);
  });

  it('rewards realized savings', () => {
    const base = computeHealthScore({
      anomalies: [{ severity: 'medium', status: 'open', feedback: null }],
      realizedSavings: 0,
    });
    const withSavings = computeHealthScore({
      anomalies: [{ severity: 'medium', status: 'open', feedback: null }],
      realizedSavings: 75,
    });
    expect(withSavings.score).toBeGreaterThan(base.score);
  });

  it('clamps to the 0-100 range', () => {
    const r = computeHealthScore({
      anomalies: Array.from({ length: 20 }, () => ({
        severity: 'high' as const,
        status: 'open' as const,
        feedback: null,
      })),
      realizedSavings: 0,
    });
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });
});

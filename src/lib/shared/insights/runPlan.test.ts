import { describe, expect, it } from 'vitest';
import type { LifecycleBrief } from '@/lib/shared/lifecycle/types';
import { runPlan } from './runPlan';

const brief = (over: Partial<LifecycleBrief> = {}, end: string | null = '2026-12-16T23:59:00-05:00'): LifecycleBrief => ({
  id: 'e', title: 'Ad', explanation: 'x', provenance: 'observed', observedAt: '2026-12-02T14:00:00Z', currency: 'USD', timezone: 'America/New_York',
  configuration: { owner: 'Set', dailyBudget: 20, lifetimeBudget: null, platforms: [], audience: '', geography: '', planned: 280, projection: { results: 56, low: 40, high: 72, basis: 'x' } },
  media: [], since: '2026-11-03', until: '2026-12-02', affected: [{ id: 'a', level: 'ad', parent: null, campaign: null, name: 'Ad', configured: 'ACTIVE', effective: 'ACTIVE', end, start: null, dailyBudget: null, lifetimeBudget: null, targeting: null }],
  spend: null, results: null, cpr: null, days: [], limitations: [], ...over,
});

describe('runPlan', () => {
  it('counts today through the last day: $20 a day for 15 days is $300', () => {
    const plan = runPlan(brief())!;
    expect(plan).toMatchObject({ dailyBudget: 20, days: 15, endsOn: '2026-12-16', spend: 300 });
  });
  it('scales the saved projection to the full run', () => {
    const { results } = runPlan(brief())!;
    expect(results!.mid).toBeCloseTo(60, 5); // 56 results for $280 -> $300
    expect(results!.low).toBeLessThan(results!.mid);
    expect(results!.high).toBeGreaterThan(results!.mid);
  });
  it('shows no results when there is no projection, and no totals without an end date', () => {
    expect(runPlan(brief({ configuration: { ...brief().configuration!, projection: null } }))!.results).toBeNull();
    expect(runPlan(brief({}, null))).toEqual({ dailyBudget: 20, days: null, endsOn: null, spend: null, results: null });
  });
  it('has no plan without a daily budget, and ignores an end date in the past', () => {
    expect(runPlan(brief({ configuration: { ...brief().configuration!, dailyBudget: null } }))).toBeNull();
    expect(runPlan(brief({}, '2026-12-01T12:00:00-05:00'))!.days).toBeNull();
  });
});

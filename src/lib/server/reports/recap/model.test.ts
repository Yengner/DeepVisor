import { describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
import { buildReportFixture } from '@/lib/shared/reports/fixtures';
import { parseRecapPeriod } from '@/lib/shared/reports/recap';
import { toRecapView } from './model';

const today = '2026-10-19';
const period = parseRecapPeriod('week', '2026-10-12', today);
const run = (over: Partial<Parameters<typeof toRecapView>[0]> = {}) =>
  toRecapView({ payload: buildReportFixture(), previous: buildReportFixture(), work: [], period, today, ...over });

describe('toRecapView', () => {
  it('has one entry per day and leaves unobserved days null, not zero', () => {
    const view = run();
    expect(view.days).toHaveLength(7);
    // The fixture covers Oct 8–14; this week is Oct 12–18, so Oct 15–18 were never observed.
    expect(view.days.slice(0, 3).every((d) => d.results !== null)).toBe(true);
    expect(view.days.slice(3).every((d) => d.results === null && d.spend === null)).toBe(true);
    expect(view.days[0].day).toBe('2026-10-12');
  });
  it('compares only with a previous period that has spend and coverage', () => {
    const empty = buildReportFixture('empty');
    expect(run({ previous: null }).comparison).toBeNull();
    expect(run({ previous: empty }).comparison).toBeNull();
  });
  it('marks a period with no delivery empty', () => {
    expect(run({ payload: buildReportFixture('empty') }).empty).toBe(true);
    expect(run().empty).toBe(false);
  });
  it('navigates: previous key, and no next on the latest period', () => {
    const view = run();
    expect(view.prevKey).toBe('2026-10-05');
    expect(view.nextKey).toBeNull();
  });
  it('keeps work entries as given', () => {
    const work = [{ day: '2026-10-13', who: null, photoUrl: null, summary: 'Launched', linkUrl: null }];
    expect(run({ work }).work).toEqual(work);
  });
});

import { expect, it } from 'vitest';
import { buildHourlyTrend } from './hourlyTrend';
import { formatDayLong, formatDayShort, hourAxisLabel } from '@/lib/shared/utils/dayLabels';

const row = (hourOfDay: number, spend: number | null, results: number | null) => ({ dayKey: 'd', hourOfDay, spend, impressions: 0, clicks: 0, inlineLinkClicks: 0, results });

it('keeps running totals, stops today at the current hour and runs yesterday all day', () => {
  const points = buildHourlyTrend([row(9, 4, 1), row(10, 6, 1)], [row(9, 3, 1), row(20, 9, 2)], 10)!;
  expect(points).toHaveLength(24);
  expect(points[10].today).toEqual({ spend: 10, results: 2, costPerResult: 5 });
  expect(points[11].today).toEqual({ spend: null, results: null, costPerResult: null });
  expect(points[9].yesterday.spend).toBe(3);
  expect(points[23].yesterday).toEqual({ spend: 12, results: 3, costPerResult: 4 });
});
it('never turns an unknown into zero, and has nothing without saved hours', () => {
  expect(buildHourlyTrend([row(9, 4, null)], [], 12)![12].today.results).toBeNull();
  expect(buildHourlyTrend([], [], 12)).toBeNull();
});
it('writes days in words and hours like the dashboard', () => {
  expect(formatDayLong('2026-12-03')).toBe('December 3, 2026');
  expect(formatDayLong('2026-12-03', 'es')).toBe('3 de diciembre de 2026');
  expect(formatDayShort('2026-12-03')).toBe('Dec 3');
  expect(formatDayLong('nope')).toBe('nope');
  expect([0, 9, 12, 15].map(hourAxisLabel)).toEqual(['12AM', '9AM', '12PM', '3PM']);
});

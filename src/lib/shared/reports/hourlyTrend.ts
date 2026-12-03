import type { HourlyObservation } from './timeAnalysis';

export type HourlyTrendValues = { spend: number | null; results: number | null; costPerResult: number | null };
export type HourlyTrendPoint = { hour: number; today: HourlyTrendValues; yesterday: HourlyTrendValues };

const NONE: HourlyTrendValues = { spend: null, results: null, costPerResult: null };

/** Running totals through `hour`. Spend or results that are unknown in any row stay unknown, never zero. */
function through(rows: HourlyObservation[], hour: number): HourlyTrendValues {
  const part = rows.filter((row) => row.hourOfDay !== null && row.hourOfDay <= hour);
  const sum = (key: 'spend' | 'results') => (part.every((row) => row[key] !== null) ? part.reduce((n, row) => n + (row[key] ?? 0), 0) : null);
  const spend = part.length ? sum('spend') : 0;
  const results = part.length ? sum('results') : 0;
  return { spend, results, costPerResult: spend !== null && results !== null && results > 0 ? spend / results : null };
}

/**
 * Today so far against yesterday, hour by hour, as running totals (the same reading as the dashboard chart).
 * Today stops at the current hour; yesterday runs the whole day. Null when neither day has saved hours.
 */
export function buildHourlyTrend(today: HourlyObservation[], yesterday: HourlyObservation[], currentHour: number): HourlyTrendPoint[] | null {
  if (!today.length && !yesterday.length) return null;
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    today: hour <= currentHour ? through(today, hour) : NONE,
    yesterday: yesterday.length ? through(yesterday, hour) : NONE,
  }));
}

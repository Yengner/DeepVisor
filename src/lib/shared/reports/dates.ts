import type { ReportQueryInput } from '@/lib/server/reports/types';
import { accountToday, completedReportRange, isReportDate } from '@/lib/shared/time/days';

export function resolveReportDates(query: ReportQueryInput, timezones: Array<string | null>, now = new Date()) {
  if (!isReportDate(query.dateFrom) || !isReportDate(query.dateTo) || query.dateFrom > query.dateTo) throw new Error('Invalid report date range.');
  const zones = [...new Set(timezones)];
  const timezone = zones.length === 1 && accountToday(zones[0], now) ? zones[0] : null;
  const today = accountToday(timezone, now);
  if (query.presetDays && !today && timezones.length > 0) {
    throw new Error('Choose explicit report dates: a single valid account timezone is required for completed-day presets.');
  }
  const resolved = query.presetDays && today
    ? { ...query, ...completedReportRange(today, query.presetDays) }
    : { ...query };
  const partialDay = today !== null && resolved.dateFrom <= today && resolved.dateTo >= today;
  const reason = resolved.rangeMode === 'max' ? 'Max history has no equivalent previous period.'
    : !today ? 'Account timezone is unknown or mixed.'
    : resolved.dateTo >= today ? 'Comparison requires completed advertiser-local days.' : null;
  if (reason) resolved.compareMode = 'none';
  return { query: resolved, timezone, today, partialDay, comparisonDisabledReason: reason };
}

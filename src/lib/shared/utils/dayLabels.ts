import { isReportDate } from '@/lib/shared/reports/dates';

const intl = (locale: string) => (locale.startsWith('es') ? 'es-US' : 'en-US');

/** A report day (YYYY-MM-DD) in words: "December 3, 2026". Anything that is not a report day is returned as given. */
export function formatDayLong(day: string | null | undefined, locale = 'en'): string {
  if (!day || !isReportDate(day)) return day ?? '—';
  return new Intl.DateTimeFormat(intl(locale), { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));
}

/** The short form for chart axes: "Dec 3". */
export function formatDayShort(day: string | null | undefined, locale = 'en'): string {
  if (!day || !isReportDate(day)) return day ?? '—';
  return new Intl.DateTimeFormat(intl(locale), { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));
}

/** An hour on an axis, the way the dashboard chart names it: 3AM, 12PM. */
export const hourAxisLabel = (hour: number) => `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'AM' : 'PM'}`;

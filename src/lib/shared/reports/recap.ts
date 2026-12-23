/**
 * Weekly and monthly recap periods. Pure: only finished periods exist (Monday–Sunday weeks, calendar
 * months). A week's key is its Monday (YYYY-MM-DD), a month's key is YYYY-MM.
 */
import { isReportDate, shiftReportDay } from '@/lib/shared/time/days';

export type RecapKind = 'week' | 'month';
export type RecapPeriod = { kind: RecapKind; key: string; from: string; to: string };

const MAX_BACK_DAYS = 3 * 366;

function monday(day: string): string {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  return shiftReportDay(day, -((weekday + 6) % 7));
}
function monthEnd(first: string): string {
  const d = new Date(`${first}T00:00:00Z`);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
}
function monthShift(first: string, by: number): string {
  const d = new Date(`${first}T00:00:00Z`);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + by, 1)).toISOString().slice(0, 10);
}
function build(kind: RecapKind, start: string): RecapPeriod {
  return kind === 'week'
    ? { kind, key: start, from: start, to: shiftReportDay(start, 6) }
    : { kind, key: start.slice(0, 7), from: start, to: monthEnd(start) };
}

/** The most recent period that ended before `today`. */
export function lastCompleted(kind: RecapKind, today: string): RecapPeriod {
  if (kind === 'week') {
    const thisMonday = monday(today);
    // A week that ended yesterday (today is Monday) is complete; otherwise the one before this Monday.
    return build('week', shiftReportDay(thisMonday, -7));
  }
  return build('month', monthShift(`${today.slice(0, 7)}-01`, -1));
}

/** Parses a key; anything invalid, unfinished or too old falls back to the last finished period. */
export function parseRecapPeriod(kind: RecapKind, key: string | null | undefined, today: string): RecapPeriod {
  const fallback = lastCompleted(kind, today);
  if (!key) return fallback;
  let period: RecapPeriod;
  if (kind === 'week') {
    if (!isReportDate(key) || monday(key) !== key) return fallback;
    period = build('week', key);
  } else {
    if (!/^\d{4}-\d{2}$/.test(key) || !isReportDate(`${key}-01`)) return fallback;
    period = build('month', `${key}-01`);
  }
  if (period.to >= today) return fallback;
  const age = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${period.from}T00:00:00Z`)) / 86_400_000;
  return age > MAX_BACK_DAYS ? fallback : period;
}

export function previousPeriod(period: RecapPeriod): RecapPeriod {
  return period.kind === 'week'
    ? build('week', shiftReportDay(period.from, -7))
    : build('month', monthShift(period.from, -1));
}

/** The next period, or null when it has not finished yet. */
export function nextPeriod(period: RecapPeriod, today: string): RecapPeriod | null {
  const next = period.kind === 'week'
    ? build('week', shiftReportDay(period.from, 7))
    : build('month', monthShift(period.from, 1));
  return next.to >= today ? null : next;
}

/** Meta keeps adjusting the last few days, so recent periods carry a note. */
export function settling(period: RecapPeriod, today: string): boolean {
  return period.to >= shiftReportDay(today, -3);
}

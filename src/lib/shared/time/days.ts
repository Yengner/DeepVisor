/** Calendar-day (YYYY-MM-DD) helpers. Pure: no I/O. */

const DAY = 86_400_000;
export function isReportDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function shiftReportDay(day: string, offset: number): string {
  return new Date(new Date(`${day}T00:00:00Z`).getTime() + offset * DAY).toISOString().slice(0, 10);
}
export function reportDayCount(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY) + 1;
}
export function accountToday(timezone: string | null | undefined, now = new Date()): string | null {
  if (!timezone) return null;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(now);
    const part = (name: string) => parts.find(p => p.type === name)?.value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  } catch { return null; }
}
export function completedReportRange(today: string, days: number) {
  return { dateFrom: shiftReportDay(today, -days), dateTo: shiftReportDay(today, -1) };
}
export function previousReportRange(query: { dateFrom: string; dateTo: string }) {
  return {
    dateFrom: shiftReportDay(query.dateFrom, -reportDayCount(query.dateFrom, query.dateTo)),
    dateTo: shiftReportDay(query.dateFrom, -1),
  };
}

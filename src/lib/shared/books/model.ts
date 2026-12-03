/**
 * The operator's books: parsing and totals. Pure, no I/O. Amounts are whole cents; limits match
 * the `ledger_entries` table checks.
 */

export const CATEGORIES = ['monthly_fee', 'content', 'ad_spend', 'creative_pay', 'tools', 'other'] as const;
export const METHODS = ['zelle', 'cash', 'venmo', 'cashapp', 'card', 'bank', 'check', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];
export type Method = (typeof METHODS)[number];
export type Direction = 'in' | 'out';
export type Status = 'due' | 'paid';

/** Which categories make sense for each direction; the form offers only these. */
export const CATEGORIES_FOR: Record<Direction, readonly Category[]> = {
  in: ['monthly_fee', 'content', 'ad_spend', 'other'],
  out: ['creative_pay', 'ad_spend', 'tools', 'other'],
};

export type EntryInput = {
  direction: Direction; category: Category; businessId: string | null; creativeId: string | null; workLogId: string | null;
  amountCents: number; status: Status; entryOn: string; method: Method | null; note: string | null;
};
export type EntryError = 'amount' | 'date' | 'party' | 'category';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f-]{36}$/i;
const id = (value: unknown) => (typeof value === 'string' && UUID.test(value) ? value : null);

/** "$1,250.50", "1250.5" or 1250.5 → 125050 cents. Null for anything else, zero or too large. */
export function parseAmount(value: unknown): number | null {
  const raw = typeof value === 'number' ? String(value) : typeof value === 'string' ? value.replace(/[\s$,]/g, '') : '';
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(raw)) return null;
  const cents = Math.round(Number(raw) * 100);
  return cents >= 1 && cents <= 100_000_000 ? cents : null;
}

export function parseEntry(input: Record<string, unknown>, today: string): EntryInput | EntryError {
  const direction: Direction = input.direction === 'out' ? 'out' : 'in';
  const amountCents = parseAmount(input.amount);
  if (amountCents === null) return 'amount';
  const category = CATEGORIES_FOR[direction].find((item) => item === input.category);
  if (!category) return 'category';
  const entryOn = typeof input.entryOn === 'string' && DAY.test(input.entryOn) && !Number.isNaN(Date.parse(input.entryOn)) ? input.entryOn : null;
  if (!entryOn) return 'date';
  const status: Status = input.status === 'due' ? 'due' : 'paid';
  // A payment can't be dated in the future; an amount due can.
  if (status === 'paid' && entryOn > today) return 'date';
  const businessId = id(input.businessId);
  const creativeId = direction === 'out' ? id(input.creativeId) : null;
  if (direction === 'in' && !businessId) return 'party';
  if (category === 'creative_pay' && !creativeId) return 'party';
  const method = METHODS.find((item) => item === input.method) ?? null;
  const note = typeof input.note === 'string' ? input.note.trim().slice(0, 500) || null : null;
  return { direction, category, businessId, creativeId, workLogId: id(input.workLogId), amountCents, status, entryOn, method, note };
}

/** The first and last day of a `YYYY-MM` month, or of the month containing `today` when invalid. */
export function monthRange(month: unknown, today: string): { month: string; from: string; to: string; prev: string; next: string } {
  const value = typeof month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : today.slice(0, 7);
  const [year, mon] = value.split('-').map(Number);
  const last = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const shift = (by: number) => { const d = new Date(Date.UTC(year, mon - 1 + by, 1)); return d.toISOString().slice(0, 7); };
  return { month: value, from: `${value}-01`, to: `${value}-${String(last).padStart(2, '0')}`, prev: shift(-1), next: shift(1) };
}

export type SummaryEntry = { direction: Direction; status: Status; amountCents: number; entryOn: string; paidOn: string | null };
export type Summary = { receivedCents: number; paidOutCents: number; keptCents: number; owedToYouCents: number; youOweCents: number };

/**
 * One month: money received and paid out that month (by payment day), and everything still due
 * regardless of month, since an unpaid amount stays owed until it is marked paid.
 */
export function summarize(entries: SummaryEntry[], range: { from: string; to: string }): Summary {
  const inMonth = (day: string | null) => day !== null && day >= range.from && day <= range.to;
  let receivedCents = 0, paidOutCents = 0, owedToYouCents = 0, youOweCents = 0;
  for (const entry of entries) {
    if (entry.status === 'paid' && inMonth(entry.paidOn)) {
      if (entry.direction === 'in') receivedCents += entry.amountCents; else paidOutCents += entry.amountCents;
    }
    if (entry.status === 'due') {
      if (entry.direction === 'in') owedToYouCents += entry.amountCents; else youOweCents += entry.amountCents;
    }
  }
  return { receivedCents, paidOutCents, keptCents: receivedCents - paidOutCents, owedToYouCents, youOweCents };
}

export function formatCents(cents: number, locale: string, currency = 'USD'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
}

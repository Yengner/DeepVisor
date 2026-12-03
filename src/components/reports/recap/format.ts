/** Money for the recap: two decimals in the account currency; a missing value is a dash, never $0. */
export function formatMoney(value: number | null, currency: string | null, locale: string): string {
  if (value === null || !Number.isFinite(value) || !currency || currency === 'MIXED') return '—';
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}

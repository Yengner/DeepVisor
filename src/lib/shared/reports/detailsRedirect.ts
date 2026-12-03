const RECAP_KEYS = new Set(['view', 'period', 'demo']);

/**
 * `/reports` is the recap. Older links that carried detailed-workspace filters (dates, campaign,
 * scope…) go to `/reports/details` with the same query. Returns the target, or null to stay.
 */
export function detailsRedirect(params: Record<string, string | string[] | undefined>): string | null {
  const keys = Object.keys(params).filter((key) => params[key] !== undefined);
  if (!keys.some((key) => !RECAP_KEYS.has(key))) return null;
  const search = new URLSearchParams();
  for (const key of keys) for (const value of [params[key]].flat()) if (value !== undefined) search.append(key, value);
  return `/reports/details?${search.toString()}`;
}

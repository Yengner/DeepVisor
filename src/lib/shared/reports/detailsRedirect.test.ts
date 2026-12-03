import { expect, it } from 'vitest';
import { detailsRedirect } from './detailsRedirect';

it('keeps recap links on the recap', () => {
  expect(detailsRedirect({})).toBeNull();
  expect(detailsRedirect({ view: 'month', period: '2026-11', demo: '1' })).toBeNull();
});
it('sends old workspace links to the details page with the same filters', () => {
  expect(detailsRedirect({ date_from: '2026-11-01', campaign_id: 'c1' })).toBe('/reports/details?date_from=2026-11-01&campaign_id=c1');
  expect(detailsRedirect({ ad_id: ['a', 'b'] })).toBe('/reports/details?ad_id=a&ad_id=b');
});

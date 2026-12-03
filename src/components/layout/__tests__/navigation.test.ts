import { expect, it } from 'vitest';
import en from '../../../../messages/en.json';
import { secondaryNavItems, primaryNavItems, mobileBottomNavItems, isAppNavItemActive, primaryNavFor, mobileNavFor } from '../navigation';
it('places Reports after Campaigns and account links below the divider', () => {
  expect(primaryNavItems.map(item => item.route)).toEqual(['/dashboard', '/campaigns', '/reports', '/integration']);
  expect(secondaryNavItems.map(item => item.route)).toEqual(['/notifications', '/settings']);
  expect(mobileBottomNavItems.map(item => item.route)).toEqual(['/dashboard', '/campaigns', '/reports', '/notifications']);
  expect(mobileBottomNavItems.map(item => en.nav[item.shortKey])).toEqual(['Overview', 'Campaigns', 'Reports', 'Alerts']);
  expect(isAppNavItemActive('/reports', '/reports')).toBe(true);
  expect(isAppNavItemActive('/reports/archive/example', '/reports')).toBe(true);
  expect(isAppNavItemActive('/campaigns', '/reports')).toBe(false);
});

it('hides Agency Control unless the server enables it', () => {
  expect(primaryNavFor(false).some(item => item.route === '/agency')).toBe(false);
  expect(mobileNavFor().some(item => item.route === '/agency')).toBe(false);
  expect(primaryNavFor(true).map(item => item.route)).toEqual(['/dashboard', '/agency', '/campaigns', '/reports', '/integration']);
  // Agency Control lives in the Menu drawer on phones, so the bar stays four tabs plus Menu.
  expect(mobileNavFor().map(item => en.nav[item.shortKey])).toEqual(['Overview', 'Campaigns', 'Reports', 'Alerts']);
});

it('places decision review under Agency Control across desktop and mobile navigation', () => {
  const agency = primaryNavFor(true).find(item => item.route === '/agency');
  expect(agency && en.nav[agency.nameKey]).toBe('Agency Control');
  expect(mobileBottomNavItems.some(item => item.route === '/decisions')).toBe(false);
  expect(isAppNavItemActive('/decisions', '/agency')).toBe(true);
  expect(isAppNavItemActive('/decisions/example', '/agency')).toBe(true);
  expect(isAppNavItemActive('/agency', '/agency')).toBe(true);
  expect(isAppNavItemActive('/campaigns', '/agency')).toBe(false);
});

import type { Icon } from '@tabler/icons-react';
import { isManagerPage } from '@/lib/shared/business/viewerGuard';
import {
  IconBell,
  IconBuildingStore,
  IconSparkles,
  IconChartBar,
  IconHome2,
  IconMessageCircle,
  IconPresentation,
  IconPuzzle,
  IconSettings,
  IconReceipt,
  IconUsers,
  IconUsersGroup,
} from '@tabler/icons-react';

/** Message keys under `nav` in messages/*.json. */
export type NavKey = 'overview' | 'clients' | 'creatives' | 'books' | 'team' | 'leads' | 'agency' | 'agencyShort' | 'campaigns' | 'reports' | 'connections' | 'notifications' | 'notificationsShort' | 'profile' | 'settings';
export type AppNavItem = {
  nameKey: NavKey;
  shortKey: NavKey;
  icon: Icon;
  route: string;
};

/** Agency Control: shown only when the server enables it (`agencyEnabled`, DEEPVISOR_AGENCY). */
export const agencyNavItem: AppNavItem = { nameKey: 'agency', shortKey: 'agency', icon: IconSparkles, route: '/agency' };

/** All businesses: shown only to someone who manages client businesses. */
export const clientsNavItem: AppNavItem = { nameKey: 'clients', shortKey: 'clients', icon: IconBuildingStore, route: '/clients' };
/** Creatives: the operator's filmers, editors and ad people. Operators only. */
export const creativesNavItem: AppNavItem = { nameKey: 'creatives', shortKey: 'creatives', icon: IconUsersGroup, route: '/creatives' };
/** Books: money in from businesses and out to creatives. Operators only. */
export const booksNavItem: AppNavItem = { nameKey: 'books', shortKey: 'books', icon: IconReceipt, route: '/books' };
/** The operator's own tools, shown above everything about the business being viewed. */
export const adminNavItems: AppNavItem[] = [clientsNavItem, creativesNavItem, booksNavItem];
/** Your team: who works on this business and the work shared with its owner. Client businesses only. */
export const teamNavItem: AppNavItem = { nameKey: 'team', shortKey: 'team', icon: IconUsers, route: '/team' };

export const primaryNavItems: AppNavItem[] = [
  { nameKey: 'overview', shortKey: 'overview', icon: IconHome2, route: '/dashboard' },
  { nameKey: 'leads', shortKey: 'leads', icon: IconMessageCircle, route: '/leads' },
  { nameKey: 'campaigns', shortKey: 'campaigns', icon: IconPresentation, route: '/campaigns' },
  { nameKey: 'reports', shortKey: 'reports', icon: IconChartBar, route: '/reports' },
  { nameKey: 'connections', shortKey: 'connections', icon: IconPuzzle, route: '/integration' },
];

export const secondaryNavItems: AppNavItem[] = [
  { nameKey: 'notifications', shortKey: 'notificationsShort', icon: IconBell, route: '/notifications' },
  { nameKey: 'settings', shortKey: 'settings', icon: IconSettings, route: '/settings' },
];

/** Five equal tabs on phones. Connections, Profile and Settings stay in the menu drawer. */
export const mobileBottomNavItems: AppNavItem[] = [
  { nameKey: 'overview', shortKey: 'overview', icon: IconHome2, route: '/dashboard' },
  { nameKey: 'leads', shortKey: 'leads', icon: IconMessageCircle, route: '/leads' },
  { nameKey: 'campaigns', shortKey: 'campaigns', icon: IconPresentation, route: '/campaigns' },
  { nameKey: 'reports', shortKey: 'reports', icon: IconChartBar, route: '/reports' },
  { nameKey: 'notifications', shortKey: 'notificationsShort', icon: IconBell, route: '/notifications' },
];

/** Navigation with Agency Control inserted after Leads (desktop) or in Leads' tab (phones) when enabled.
 *  A view-only client login never sees management pages (Connections, Agency). */
export function primaryNavFor(agency: boolean, viewOnly = false): AppNavItem[] {
  const items = viewOnly || !agency ? primaryNavItems : (() => {
    const at = primaryNavItems.findIndex(item => item.route === '/leads') + 1;
    return [...primaryNavItems.slice(0, at), agencyNavItem, ...primaryNavItems.slice(at)];
  })();
  return viewOnly ? items.filter(item => !isManagerPage(item.route)) : items;
}
export function mobileNavFor(agency: boolean, viewOnly = false): AppNavItem[] {
  return agency && !viewOnly ? mobileBottomNavItems.map(item => item.route === '/leads' ? { ...agencyNavItem, shortKey: 'agencyShort' } : item) : mobileBottomNavItems;
}

export function isAppNavItemActive(pathname: string | null, route: string): boolean {
  if (!pathname) {
    return false;
  }

  if (route === '/agency' && (pathname === '/decisions' || pathname.startsWith('/decisions/'))) return true;

  if (route === '/dashboard') {
    return pathname === '/' || pathname === '/dashboard';
  }

  return pathname === route || pathname.startsWith(`${route}/`);
}

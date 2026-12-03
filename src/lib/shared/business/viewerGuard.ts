/**
 * Deny-by-default write guard for view-only client logins (`viewer`). The request proxy applies it
 * to every `/api` request that can change data. A viewer may only change its own personal state;
 * every other write is refused before any route runs, so a new route is safe without remembering
 * a role check. Server actions are checked inside each action (`requireManagerContext`).
 */

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Routes authenticated by their own secret or signature, never by a user session. */
const MACHINE_ROUTES = [
  /^\/api\/internal\//,
  /^\/api\/meta\/webhooks$/,
  /^\/api\/meta\/data-deletion$/,
  /^\/api\/integrations\/meta\/process-backfill-jobs$/,
  /^\/api\/sync\/scheduled-refresh$/,
];

/** The viewer's own state: what it has read or seen, its notification settings, and its own
 *  saved report views and report emails (both stored per person). */
const VIEWER_WRITES = [
  /^\/api\/notifications\/[^/]+\/read$/,
  /^\/api\/notifications\/preferences$/,
  /^\/api\/insights\/seen$/,
  /^\/api\/reports\/views(\/[^/]+)?$/,
  /^\/api\/reports\/subscriptions$/,
];

const trim = (pathname: string) => (pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname);

/** True when the request needs the viewer check: a session-authenticated API write. */
export function needsViewerCheck(method: string, pathname: string): boolean {
  const path = trim(pathname);
  if (!path.startsWith('/api/') || READ_METHODS.has(method.toUpperCase())) return false;
  return !MACHINE_ROUTES.some((route) => route.test(path));
}

/** A login whose only memberships are `viewer`. A login with no memberships is not a viewer. */
export function isViewerOnly(roles: readonly string[]): boolean {
  return roles.length > 0 && roles.every((role) => role === 'viewer');
}

export function viewerMayWrite(pathname: string): boolean {
  const path = trim(pathname);
  return VIEWER_WRITES.some((route) => route.test(path));
}

/** Management pages a view-only client is sent away from (to its overview). */
const MANAGER_PAGES = [
  '/agency', '/books', '/calendar', '/clients', '/creatives', '/decisions', '/integration', '/leads', '/onboarding', '/insights/preview',
  '/campaigns/create', '/campaigns/drafts', '/campaigns/intelligence', '/campaigns/organize',
  '/campaigns/quick', '/campaigns/rerun', '/campaigns/reviews',
];

export function isManagerPage(pathname: string): boolean {
  const path = trim(pathname);
  return MANAGER_PAGES.some((page) => path === page || path.startsWith(`${page}/`));
}

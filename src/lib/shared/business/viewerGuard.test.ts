import { describe, expect, it } from 'vitest';
import { isViewerOnly, needsViewerCheck, viewerMayWrite } from './viewerGuard';

describe('needsViewerCheck', () => {
  it('checks every session API write', () => {
    expect(needsViewerCheck('POST', '/api/campaigns/quick-ad')).toBe(true);
    expect(needsViewerCheck('delete', '/api/reports/views/abc')).toBe(true);
    expect(needsViewerCheck('PATCH', '/api/notifications/preferences/')).toBe(true);
  });
  it('lets reads, pages and machine routes through untouched', () => {
    expect(needsViewerCheck('GET', '/api/sync/refresh')).toBe(false);
    expect(needsViewerCheck('POST', '/dashboard')).toBe(false);
    expect(needsViewerCheck('POST', '/api/meta/webhooks')).toBe(false);
    expect(needsViewerCheck('POST', '/api/internal/decisions/limited-auto')).toBe(false);
    expect(needsViewerCheck('POST', '/api/integrations/meta/process-backfill-jobs')).toBe(false);
  });
});

describe('isViewerOnly', () => {
  it('is true only when every membership is viewer', () => {
    expect(isViewerOnly(['viewer'])).toBe(true);
    expect(isViewerOnly(['viewer', 'viewer'])).toBe(true);
    expect(isViewerOnly(['viewer', 'owner'])).toBe(false);
    expect(isViewerOnly([])).toBe(false);
  });
});

describe('viewerMayWrite', () => {
  it('allows only the viewer’s own read and seen state', () => {
    expect(viewerMayWrite('/api/notifications/123/read')).toBe(true);
    expect(viewerMayWrite('/api/notifications/preferences')).toBe(true);
    expect(viewerMayWrite('/api/insights/seen')).toBe(true);
    expect(viewerMayWrite('/api/reports/views/abc')).toBe(true);
    expect(viewerMayWrite('/api/reports/subscriptions')).toBe(true);
    expect(viewerMayWrite('/api/insights/ack')).toBe(false);
    expect(viewerMayWrite('/api/sync/refresh')).toBe(false);
    expect(viewerMayWrite('/api/notifications/123/read/extra')).toBe(false);
  });
});

describe('isManagerPage', () => {
  it('covers management pages and their children, not read pages', async () => {
    const { isManagerPage } = await import('./viewerGuard');
    expect(isManagerPage('/integration')).toBe(true);
    expect(isManagerPage('/clients/abc')).toBe(true);
    expect(isManagerPage('/creatives/abc')).toBe(true);
    expect(isManagerPage('/team')).toBe(false);
    expect(isManagerPage('/campaigns/quick')).toBe(true);
    expect(isManagerPage('/campaigns')).toBe(false);
    expect(isManagerPage('/campaigns/reports/abc')).toBe(false);
    expect(isManagerPage('/dashboard')).toBe(false);
    expect(isManagerPage('/reports')).toBe(false);
    expect(isManagerPage('/reports/details')).toBe(false);
    expect(isManagerPage('/clientsx')).toBe(false);
  });
});

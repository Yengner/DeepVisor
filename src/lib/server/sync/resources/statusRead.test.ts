import { expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/supabase/admin', () => ({ createAdminClient: vi.fn() }));
vi.mock('@/lib/server/integrations/simulation/meta', () => ({ assertSimulationEnabled: vi.fn() }));
vi.mock('../meta/normalization', () => ({ META_NORMALIZATION_VERSION: 2 }));
import { statusReadDue } from './coordinator';

const now = Date.parse('2026-12-02T21:00:00Z');
it('reads status when it never has been, or not for five minutes', () => {
  expect(statusReadDue(null, now)).toBe(true);
  expect(statusReadDue({ requested_at: '2026-12-02T20:54:00Z', last_success_at: '2026-12-02T20:54:30Z' }, now)).toBe(true);
});
it('does not read again inside five minutes, whichever of request or success is newer', () => {
  expect(statusReadDue({ requested_at: '2026-12-02T20:57:00Z', last_success_at: null }, now)).toBe(false);
  expect(statusReadDue({ requested_at: '2026-12-02T20:50:00Z', last_success_at: '2026-12-02T20:58:00Z' }, now)).toBe(false);
});

import { dispatchable } from './coordinator';
it('hands back the status read when it is the only queued job, so someone starts it', () => {
  const fresh = { status: 'skipped' as const, reason: 'fresh' };
  const queued = { status: 'queued' as const, reason: 'queued', jobId: 'events-job' };
  expect(dispatchable(fresh, queued)).toBe(queued);
  expect(dispatchable(fresh, null)).toBe(fresh);
  expect(dispatchable(fresh, { status: 'skipped', reason: 'pending_followup' })).toBe(fresh);
  // A job that already runs keeps the lead; the status read follows it.
  const performance = { status: 'queued' as const, reason: 'queued', jobId: 'perf-job' };
  expect(dispatchable(performance, queued)).toBe(performance);
});

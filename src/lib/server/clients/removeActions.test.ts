import { beforeEach, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: async () => ({ delete: vi.fn(), set: vi.fn() }), headers: async () => new Headers() }));
vi.mock('next-intl/server', () => ({ getLocale: async () => 'en' }));

const CLIENT = '33333333-3333-3333-3333-333333333333';
const OWN = '11111111-1111-1111-1111-111111111111';
const m = vi.hoisted(() => ({ operator: null as null | { organizationId: string; businessId: string }, endedAt: null as string | null, found: true, rpc: vi.fn(), update: vi.fn(), stop: vi.fn() }));

vi.mock('@/lib/server/actions/user/session', () => ({ requireUserId: async () => 'user-1' }));
vi.mock('@/lib/server/actions/business/context', () => ({ ACTIVE_BUSINESS_COOKIE: 'active', listUserBusinesses: async () => [] }));
vi.mock('@/lib/server/supabase/admin', () => ({
  createAdminClient: () => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { business_name: 'Alexa Styles Salon' }, error: null }) }) }) }) }),
}));
vi.mock('./operator', () => ({
  getOperator: async () => m.operator,
  clientsDb: () => ({
    rpc: m.rpc,
    from: () => ({
      select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: m.found ? { business_id: CLIENT, ended_at: m.endedAt } : null, error: null }) }) }) }),
      update: (values: unknown) => ({ eq: async () => { m.update(values); return { error: null }; } }),
    }),
  }),
}));
vi.mock('./sharedSync', () => ({ startClientSync: vi.fn(), stopClientSync: m.stop, syncedClientAccount: vi.fn() }));
vi.mock('./invites', () => ({ createInvite: vi.fn(), inviteUrl: vi.fn(), normalizeInviteEmail: vi.fn(), placeholderInviteEmail: vi.fn(), removeViewer: vi.fn(), revokeInvites: vi.fn() }));

import { archiveClient, deleteClient, restoreClient } from './actions';

beforeEach(() => {
  m.operator = { organizationId: 'op-org', businessId: OWN };
  m.endedAt = null; m.found = true;
  m.rpc.mockReset().mockResolvedValue({ error: null });
  m.update.mockReset(); m.stop.mockReset().mockResolvedValue(undefined);
});

it('is for the operator only, and never for their own business', async () => {
  m.operator = null;
  expect(await archiveClient(CLIENT)).toEqual({ ok: false, error: 'notAllowed' });
  m.operator = { organizationId: 'op-org', businessId: CLIENT };
  expect(await deleteClient(CLIENT, 'Alexa Styles Salon')).toEqual({ ok: false, error: 'notAllowed' });
  expect(m.rpc).not.toHaveBeenCalled();
});

it('archives an active client by stopping its sync and setting the end date', async () => {
  expect(await archiveClient(CLIENT)).toEqual({ ok: true, businessId: CLIENT });
  expect(m.stop).toHaveBeenCalledWith(CLIENT);
  expect(m.update).toHaveBeenCalledWith({ ended_at: expect.any(String) });
});

it('restores only an archived client', async () => {
  expect(await restoreClient(CLIENT)).toEqual({ ok: false, error: 'notAllowed' });
  m.endedAt = '2026-12-03T00:00:00Z';
  expect(await restoreClient(CLIENT)).toEqual({ ok: true, businessId: CLIENT });
  expect(m.update).toHaveBeenCalledWith({ ended_at: null });
});

it('deletes only after the name is typed back', async () => {
  expect(await deleteClient(CLIENT, 'Alexa')).toEqual({ ok: false, error: 'confirmName' });
  expect(m.rpc).not.toHaveBeenCalled();
  expect(await deleteClient(CLIENT, ' alexa styles  salon ')).toEqual({ ok: true });
  expect(m.rpc).toHaveBeenCalledWith('delete_client_business', { p_user: 'user-1', p_business: CLIENT });
});

it('reports a running sync as busy', async () => {
  m.rpc.mockResolvedValue({ error: { message: 'CLIENT_BUSY' } });
  expect(await deleteClient(CLIENT, 'Alexa Styles Salon')).toEqual({ ok: false, error: 'busy' });
});

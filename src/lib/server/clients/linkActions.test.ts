import { beforeEach, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: vi.fn(), headers: async () => new Headers({ host: 'example.test' }) }));
vi.mock('next-intl/server', () => ({ getLocale: async () => 'en' }));

const OWN = '11111111-1111-1111-1111-111111111111';
const CLIENT = '22222222-2222-2222-2222-222222222222';
const OTHER = '33333333-3333-3333-3333-333333333333';
const m = vi.hoisted(() => ({ operator: null as null | { organizationId: string; businessId: string }, engaged: new Set<string>(), createInvite: vi.fn() }));
vi.mock('@/lib/server/actions/user/session', () => ({ requireUserId: async () => 'user-1' }));
vi.mock('@/lib/server/actions/business/context', () => ({
  ACTIVE_BUSINESS_COOKIE: 'b',
  listUserBusinesses: async () => [OWN, CLIENT, OTHER].map((businessId) => ({ businessId, role: businessId === OTHER ? 'viewer' : 'owner' })),
}));
vi.mock('@/lib/server/supabase/admin', () => ({ createAdminClient: vi.fn() }));
vi.mock('./sharedSync', () => ({ startClientSync: vi.fn(), stopClientSync: vi.fn(), syncedClientAccount: vi.fn() }));
vi.mock('./operator', () => ({
  getOperator: async () => m.operator,
  clientsDb: () => ({ from: () => ({ select: () => ({ eq: (_c: string, id: string) => ({ eq: () => ({ is: () => ({ maybeSingle: async () => ({ data: m.engaged.has(id) ? { business_id: id } : null, error: null }) }) }) }) }) }) }),
}));
vi.mock('./invites', async (importOriginal) => ({ ...(await importOriginal<typeof import('./invites')>()), createInvite: m.createInvite }));

import { createClientInvite } from './actions';

beforeEach(() => {
  m.operator = { organizationId: 'op-org', businessId: OWN };
  m.engaged = new Set([CLIENT]);
  m.createInvite.mockReset().mockResolvedValue('t'.repeat(43));
});

it('makes a link for your own business, with no engagement needed', async () => {
  expect(await createClientInvite(OWN, 'mom@example.com')).toMatchObject({ ok: true, email: 'mom@example.com' });
  expect(m.createInvite).toHaveBeenCalledWith(expect.objectContaining({ businessId: OWN }));
});
it('still makes links for your clients', async () => {
  expect(await createClientInvite(CLIENT, 'owner@example.com')).toMatchObject({ ok: true });
});
it('refuses a business that is neither yours nor a client, and anyone who is not an operator', async () => {
  expect(await createClientInvite(OTHER, 'x@example.com')).toEqual({ ok: false, error: 'notAllowed' });
  m.operator = null;
  expect(await createClientInvite(OWN, 'x@example.com')).toEqual({ ok: false, error: 'notAllowed' });
  expect(m.createInvite).not.toHaveBeenCalled();
});

it('makes a link with no email, and still refuses one that is mistyped', async () => {
  const made = await createClientInvite(CLIENT, '   ');
  expect(made).toMatchObject({ ok: true });
  expect(m.createInvite).toHaveBeenCalledWith(expect.objectContaining({ email: expect.stringMatching(/@clients\.example\.com$/) }));
  expect(await createClientInvite(CLIENT, 'not-an-email')).toEqual({ ok: false, error: 'email' });
});

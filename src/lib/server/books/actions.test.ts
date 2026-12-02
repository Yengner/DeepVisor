import { beforeEach, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

const OWN = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
const CREATIVE = '33333333-3333-3333-3333-333333333333';
const m = vi.hoisted(() => ({ operator: null as null | { organizationId: string }, addEntry: vi.fn(), creativeBelongs: vi.fn(), markPaid: vi.fn() }));

vi.mock('@/lib/server/actions/user/session', () => ({ requireUserId: async () => 'user-1' }));
vi.mock('@/lib/server/clients/operator', () => ({ getOperator: async () => m.operator }));
vi.mock('@/lib/server/actions/business/context', () => ({
  listUserBusinesses: async () => [{ businessId: OWN, role: 'owner' }, { businessId: OTHER, role: 'viewer' }],
}));
vi.mock('./store', () => ({
  addEntry: m.addEntry, creativeBelongs: m.creativeBelongs, markPaid: m.markPaid,
  deleteEntry: vi.fn(async () => true), workLogBelongs: vi.fn(async () => true),
}));

import { markPaidAction, recordEntryAction } from './actions';

const today = new Date().toISOString().slice(0, 10);
beforeEach(() => {
  m.operator = { organizationId: 'op-org' };
  m.addEntry.mockReset().mockResolvedValue('entry-1');
  m.creativeBelongs.mockReset().mockResolvedValue(true);
  m.markPaid.mockReset().mockResolvedValue(true);
});

it('is for the operator only', async () => {
  m.operator = null;
  expect(await recordEntryAction({ direction: 'in', category: 'monthly_fee', amount: '300', businessId: OWN, entryOn: today })).toEqual({ ok: false, error: 'notAllowed' });
  expect(m.addEntry).not.toHaveBeenCalled();
});

it('records money in only from a business the operator owns', async () => {
  expect(await recordEntryAction({ direction: 'in', category: 'monthly_fee', amount: '300', businessId: OTHER, entryOn: today })).toEqual({ ok: false, error: 'notAllowed' });
  expect(await recordEntryAction({ direction: 'in', category: 'monthly_fee', amount: '300', businessId: OWN, entryOn: today })).toEqual({ ok: true });
  expect(m.addEntry).toHaveBeenCalledWith('op-org', expect.objectContaining({ amountCents: 30000, businessId: OWN }), 'user-1', today);
});

it('pays only the operator’s own creatives', async () => {
  m.creativeBelongs.mockResolvedValue(false);
  expect(await recordEntryAction({ direction: 'out', category: 'creative_pay', amount: '150', creativeId: CREATIVE, entryOn: today })).toEqual({ ok: false, error: 'notAllowed' });
  expect(m.addEntry).not.toHaveBeenCalled();
});

it('explains bad input and marks a due entry paid today', async () => {
  expect(await recordEntryAction({ direction: 'in', category: 'monthly_fee', amount: 'lots', businessId: OWN, entryOn: today })).toEqual({ ok: false, error: 'amount' });
  expect(await markPaidAction(CREATIVE, 'zelle')).toEqual({ ok: true });
  expect(m.markPaid).toHaveBeenCalledWith('op-org', CREATIVE, today, 'zelle');
});

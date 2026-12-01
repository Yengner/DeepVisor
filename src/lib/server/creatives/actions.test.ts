import { beforeEach, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

const OWN = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
const CREATIVE = '33333333-3333-3333-3333-333333333333';
const m = vi.hoisted(() => ({ operator: null as null | { organizationId: string }, setAssignment: vi.fn(), addWorkLog: vi.fn(), getCreative: vi.fn() }));

vi.mock('@/lib/server/actions/user/session', () => ({ requireUserId: async () => 'user-1' }));
vi.mock('@/lib/server/clients/operator', () => ({ getOperator: async () => m.operator }));
vi.mock('@/lib/server/actions/business/context', () => ({
  listUserBusinesses: async () => [{ businessId: OWN, role: 'owner' }, { businessId: OTHER, role: 'viewer' }],
}));
vi.mock('./store', () => ({
  getCreative: m.getCreative, setAssignment: m.setAssignment, addWorkLog: m.addWorkLog,
  createCreative: vi.fn(async () => CREATIVE), updateCreative: vi.fn(), setLogShared: vi.fn(), deleteWorkLog: vi.fn(),
}));

import { assignCreativeAction, logWorkAction, saveCreativeAction } from './actions';

beforeEach(() => {
  m.operator = { organizationId: 'op-org' };
  m.setAssignment.mockReset(); m.addWorkLog.mockReset();
  m.getCreative.mockReset().mockResolvedValue({ id: CREATIVE, name: 'Ana', businessIds: [] });
});

it('refuses everyone who is not an operator', async () => {
  m.operator = null;
  expect(await saveCreativeAction(null, { name: 'Ana' })).toEqual({ ok: false, error: 'notAllowed' });
  expect(await logWorkAction(OWN, null, { summary: 'x' })).toEqual({ ok: false, error: 'notAllowed' });
});

it('assigns only to businesses the operator owns, and logs it', async () => {
  expect(await assignCreativeAction(CREATIVE, OTHER, true)).toEqual({ ok: false, error: 'notAllowed' });
  expect(m.setAssignment).not.toHaveBeenCalled();
  expect(await assignCreativeAction(CREATIVE, OWN, true)).toEqual({ ok: true });
  expect(m.setAssignment).toHaveBeenCalledWith(expect.objectContaining({ creativeId: CREATIVE, businessId: OWN, on: true, name: 'Ana' }));
});

it('refuses a creative from another workspace', async () => {
  m.getCreative.mockResolvedValue(null);
  expect(await assignCreativeAction(CREATIVE, OWN, true)).toEqual({ ok: false, error: 'notAllowed' });
  expect(await logWorkAction(OWN, CREATIVE, { summary: 'Filmed' })).toEqual({ ok: false, error: 'notAllowed' });
  expect(m.addWorkLog).not.toHaveBeenCalled();
});

it('logs agency work without a creative and explains bad input', async () => {
  expect(await logWorkAction(OWN, null, { summary: 'Launched the spring ad' })).toEqual({ ok: true });
  expect(m.addWorkLog).toHaveBeenCalledWith(expect.objectContaining({ businessId: OWN, creativeId: null }));
  expect(await logWorkAction(OWN, null, { summary: '' })).toEqual({ ok: false, error: 'summary' });
});

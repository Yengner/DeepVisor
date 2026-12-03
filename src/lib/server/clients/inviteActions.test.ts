import { beforeEach, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
const m = vi.hoisted(() => ({
  redeem: vi.fn(), verifyOtp: vi.fn(), update: vi.fn(), set: vi.fn(), del: vi.fn(),
}));
vi.mock('next/headers', () => ({ cookies: async () => ({ set: m.set, delete: m.del }) }));
vi.mock('next/navigation', () => ({ redirect: (to: string) => { throw new Error(`REDIRECT:${to}`); } }));
vi.mock('@/lib/server/actions/business/context', () => ({ ACTIVE_BUSINESS_COOKIE: 'b' }));
vi.mock('./invites', () => ({ redeemInvite: m.redeem }));
vi.mock('@/lib/server/supabase/server', () => ({
  createServerClient: async () => ({
    auth: { verifyOtp: m.verifyOtp },
    from: () => ({ update: (values: unknown) => ({ eq: async () => { m.update(values); return { error: null }; } }) }),
  }),
}));
import { acceptInviteAction } from './inviteActions';

beforeEach(() => {
  vi.clearAllMocks();
  m.redeem.mockResolvedValue({ ok: true, businessId: 'biz-1', userId: 'user-1', signInHash: 'h' });
  m.verifyOtp.mockResolvedValue({ error: null });
});

it('makes the link language this login language, then opens the welcome page', async () => {
  await expect(acceptInviteAction('t', 'es')).rejects.toThrow('REDIRECT:/welcome');
  expect(m.update).toHaveBeenCalledWith({ preferred_locale: 'es' });
  expect(m.set).toHaveBeenCalledWith('dv_locale', 'es', expect.anything());
  expect(m.set).toHaveBeenCalledWith('dv_locale_user', 'user-1', expect.anything());
});

it('ignores a language that is not offered, and reports a failed link without signing in', async () => {
  await expect(acceptInviteAction('t', 'fr')).rejects.toThrow('REDIRECT:/welcome');
  expect(m.update).not.toHaveBeenCalled();
  m.redeem.mockResolvedValue({ ok: false, error: 'used' });
  expect(await acceptInviteAction('t', 'es')).toEqual({ error: 'used' });
});

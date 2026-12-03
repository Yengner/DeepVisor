import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));

const m = vi.hoisted(() => ({
  invite: null as Record<string, unknown> | null,
  rpc: vi.fn(),
  createUser: vi.fn(),
  generateLink: vi.fn(),
}));
const chain = () => {
  const query: Record<string, unknown> = {};
  for (const name of ['select', 'eq', 'is', 'order', 'limit', 'update', 'insert', 'in']) query[name] = () => query;
  query.maybeSingle = async () => ({ data: m.invite, error: null });
  return query;
};
vi.mock('./operator', () => ({ clientsDb: () => ({ from: chain, rpc: m.rpc }) }));
vi.mock('@/lib/server/supabase/admin', () => ({
  createAdminClient: () => ({ from: chain, auth: { admin: { createUser: m.createUser, generateLink: m.generateLink } } }),
}));

import { hashInviteToken, inviteStatus, inviteUrl, isInviteToken, newInviteToken, normalizeInviteEmail, redeemInvite } from './invites';

const later = new Date(Date.now() + 86_400_000).toISOString();

describe('tokens', () => {
  it('are long, URL-safe and stored only as a hash', () => {
    const token = newInviteToken();
    expect(isInviteToken(token)).toBe(true);
    expect(hashInviteToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashInviteToken(token)).not.toContain(token);
    expect(isInviteToken('short')).toBe(false);
    expect(isInviteToken('../../etc/passwd')).toBe(false);
  });
  it('build the page address without double slashes', () => {
    expect(inviteUrl('https://www.deepvisor.com/', 'abc')).toBe('https://www.deepvisor.com/invite/abc');
  });
});

it('normalizes the invited email', () => {
  expect(normalizeInviteEmail('  Ana@Salon.COM ')).toBe('ana@salon.com');
  expect(normalizeInviteEmail('not an email')).toBeNull();
  expect(normalizeInviteEmail(42)).toBeNull();
});

it('reads a link’s status, used first', () => {
  const now = new Date('2026-12-01T00:00:00Z');
  expect(inviteStatus({ used_at: null, revoked_at: null, expires_at: '2026-12-05T00:00:00Z' }, now)).toBe('pending');
  expect(inviteStatus({ used_at: null, revoked_at: null, expires_at: '2026-11-30T00:00:00Z' }, now)).toBe('expired');
  expect(inviteStatus({ used_at: null, revoked_at: '2026-11-29T00:00:00Z', expires_at: '2026-12-05T00:00:00Z' }, now)).toBe('revoked');
  expect(inviteStatus({ used_at: '2026-11-29T00:00:00Z', revoked_at: null, expires_at: '2026-11-30T00:00:00Z' }, now)).toBe('used');
});

describe('redeemInvite', () => {
  const token = newInviteToken();
  beforeEach(() => {
    m.invite = { email: 'ana@salon.com', used_at: null, revoked_at: null, expires_at: later };
    m.rpc.mockReset(); m.createUser.mockReset(); m.generateLink.mockReset();
    m.createUser.mockResolvedValue({ data: {}, error: null });
    m.generateLink.mockResolvedValue({ data: { user: { id: 'user-1' }, properties: { hashed_token: 'signin-hash' } }, error: null });
    m.rpc.mockResolvedValue({ data: 'biz-1', error: null });
  });

  it('makes the person a viewer and returns a sign-in token', async () => {
    expect(await redeemInvite(token)).toEqual({ ok: true, businessId: 'biz-1', userId: 'user-1', signInHash: 'signin-hash' });
    expect(m.rpc).toHaveBeenCalledWith('redeem_client_invite', { p_token_hash: hashInviteToken(token), p_user: 'user-1' });
  });

  it('reuses an existing login for the email', async () => {
    m.createUser.mockResolvedValue({ data: null, error: { code: 'email_exists' } });
    expect(await redeemInvite(token)).toMatchObject({ ok: true });
  });

  it('refuses used, expired and unknown links before touching logins', async () => {
    m.invite = { email: 'ana@salon.com', used_at: '2026-11-30T00:00:00Z', revoked_at: null, expires_at: later };
    expect(await redeemInvite(token)).toEqual({ ok: false, error: 'used' });
    m.invite = { email: 'ana@salon.com', used_at: null, revoked_at: null, expires_at: '2020-01-01T00:00:00Z' };
    expect(await redeemInvite(token)).toEqual({ ok: false, error: 'expired' });
    m.invite = null;
    expect(await redeemInvite(token)).toEqual({ ok: false, error: 'missing' });
    expect(await redeemInvite('bad')).toEqual({ ok: false, error: 'missing' });
    expect(m.createUser).not.toHaveBeenCalled();
  });

  it('never signs in an email that already owns a workspace', async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: 'INVITE_HAS_WORKSPACE' } });
    expect(await redeemInvite(token)).toEqual({ ok: false, error: 'hasWorkspace' });
  });
});

import { isPlaceholderEmail } from '@/lib/shared/clients/placeholderEmail';
import { normalizeInviteEmail as normalize, placeholderInviteEmail } from './invites';
describe('links without an email', () => {
  it('get a private identity that is valid and recognised as a placeholder', () => {
    const a = placeholderInviteEmail(), b = placeholderInviteEmail();
    expect(a).not.toBe(b);
    expect(normalize(a)).toBe(a);
    expect(isPlaceholderEmail(a)).toBe(true);
  });
  it('never treat a real address as a placeholder', () => {
    expect(isPlaceholderEmail('mom@gmail.com')).toBe(false);
    expect(isPlaceholderEmail(null)).toBe(false);
  });
});

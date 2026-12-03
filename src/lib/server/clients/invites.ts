import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { createAdminClient } from '@/lib/server/supabase/admin';
import { clientsDb } from './operator';
import { PLACEHOLDER_DOMAIN } from '@/lib/shared/clients/placeholderEmail';

/**
 * Client sign-in links. An operator creates a one-time link for one of their client businesses
 * and sends it themselves (text, WhatsApp or email). Opening it shows a confirm page; pressing
 * the button redeems it, so a link preview in a chat app can't use it up. Redeeming makes the
 * person a read-only `viewer` of that business only. Only a hash of the token is stored.
 */

export const INVITE_DAYS = 7;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

export type InviteStatus = 'pending' | 'used' | 'revoked' | 'expired';
export type InviteRow = { id: string; email: string; created_at: string; expires_at: string; used_at: string | null; revoked_at: string | null };
export type ClientAccess = {
  invites: Array<{ id: string; email: string; status: InviteStatus; createdAt: string; expiresAt: string }>;
  viewers: Array<{ userId: string; email: string | null; name: string | null }>;
};

export const newInviteToken = () => randomBytes(32).toString('base64url');
export const hashInviteToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const isInviteToken = (value: unknown): value is string => typeof value === 'string' && TOKEN.test(value);

export const placeholderInviteEmail = () => `link-${randomBytes(12).toString('hex')}@${PLACEHOLDER_DOMAIN}`;

export function normalizeInviteEmail(value: unknown): string | null {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return email.length <= 320 && EMAIL.test(email) ? email : null;
}

export function inviteStatus(row: Pick<InviteRow, 'used_at' | 'revoked_at' | 'expires_at'>, now: Date): InviteStatus {
  if (row.used_at) return 'used';
  if (row.revoked_at) return 'revoked';
  return Date.parse(row.expires_at) <= now.getTime() ? 'expired' : 'pending';
}

export function inviteUrl(baseUrl: string, token: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/invite/${token}`;
}

/** Saves a new link for an already-authorized business and returns its token (shown once). */
export async function createInvite(input: { businessId: string; email: string; createdBy: string; now?: Date }): Promise<string> {
  const now = input.now ?? new Date();
  const token = newInviteToken();
  const { error } = await clientsDb().from('client_invites').insert({
    business_id: input.businessId, email: input.email, token_hash: hashInviteToken(token), created_by: input.createdBy,
    expires_at: new Date(now.getTime() + INVITE_DAYS * 86_400_000).toISOString(),
  });
  if (error) throw new Error(error.message);
  return token;
}

/** Cancels every unused link for the business, or one when `inviteId` is given. */
export async function revokeInvites(businessId: string, inviteId?: string): Promise<void> {
  let query = clientsDb().from('client_invites').update({ revoked_at: new Date().toISOString() })
    .eq('business_id', businessId).is('used_at', null).is('revoked_at', null);
  if (inviteId) query = query.eq('id', inviteId);
  const { error } = await query;
  if (error) throw new Error(error.message);
}

/** Recent links and the people who can view the business. */
export async function loadClientAccess(businessId: string, now = new Date()): Promise<ClientAccess> {
  const db = createAdminClient();
  const business = await db.from('business_profiles').select('organization_id').eq('id', businessId).single();
  if (business.error) throw new Error(business.error.message);
  const [invites, members] = await Promise.all([
    clientsDb().from('client_invites').select('id,email,created_at,expires_at,used_at,revoked_at')
      .eq('business_id', businessId).order('created_at', { ascending: false }).limit(10),
    db.from('organization_memberships').select('user_id').eq('organization_id', business.data.organization_id!).eq('role', 'viewer'),
  ]);
  if (invites.error) throw new Error(invites.error.message);
  if (members.error) throw new Error(members.error.message);
  const ids = members.data.map((row) => row.user_id);
  const people = ids.length ? await db.from('users').select('id,email,first_name,last_name').in('id', ids) : { data: [], error: null };
  if (people.error) throw new Error(people.error.message);
  return {
    invites: (invites.data as InviteRow[])
      .map((row) => ({ id: row.id, email: row.email, status: inviteStatus(row, now), createdAt: row.created_at, expiresAt: row.expires_at }))
      .filter((row) => row.status !== 'used'),
    viewers: ids.map((userId) => {
      const person = people.data?.find((row) => row.id === userId);
      const name = [person?.first_name, person?.last_name].filter(Boolean).join(' ') || null;
      return { userId, email: person?.email ?? null, name };
    }),
  };
}

/** Removes a person's view-only access to the business. Never touches other roles. */
export async function removeViewer(businessId: string, userId: string): Promise<void> {
  const db = createAdminClient();
  const business = await db.from('business_profiles').select('organization_id').eq('id', businessId).single();
  if (business.error) throw new Error(business.error.message);
  const { error } = await db.from('organization_memberships').delete()
    .eq('organization_id', business.data.organization_id!).eq('user_id', userId).eq('role', 'viewer');
  if (error) throw new Error(error.message);
}

/** What the confirm page shows for a link, without using it. */
export async function previewInvite(token: string, now = new Date()): Promise<{ status: InviteStatus | 'missing'; businessName: string | null }> {
  if (!isInviteToken(token)) return { status: 'missing', businessName: null };
  const { data, error } = await clientsDb().from('client_invites')
    .select('business_id,used_at,revoked_at,expires_at').eq('token_hash', hashInviteToken(token)).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return { status: 'missing', businessName: null };
  const business = await createAdminClient().from('business_profiles').select('business_name').eq('id', data.business_id).maybeSingle();
  return { status: inviteStatus(data, now), businessName: business.data?.business_name ?? null };
}

export type RedeemFailure = 'missing' | 'used' | 'revoked' | 'expired' | 'hasWorkspace' | 'failed';

/**
 * Uses the link: finds or creates the person's login for the invited email, makes them a viewer
 * (atomically, in `redeem_client_invite`), and returns a one-time sign-in token for that login.
 * The caller exchanges it for the session cookie.
 */
export async function redeemInvite(token: string): Promise<{ ok: true; businessId: string; userId: string; signInHash: string } | { ok: false; error: RedeemFailure }> {
  if (!isInviteToken(token)) return { ok: false, error: 'missing' };
  const tokenHash = hashInviteToken(token);
  const found = await clientsDb().from('client_invites').select('email,used_at,revoked_at,expires_at').eq('token_hash', tokenHash).maybeSingle();
  if (found.error) return { ok: false, error: 'failed' };
  if (!found.data) return { ok: false, error: 'missing' };
  const status = inviteStatus(found.data, new Date());
  if (status !== 'pending') return { ok: false, error: status };

  const auth = createAdminClient().auth.admin;
  const created = await auth.createUser({ email: found.data.email, email_confirm: true });
  if (created.error && created.error.code !== 'email_exists') return { ok: false, error: 'failed' };
  // The magic-link token signs this login in; the user object gives its id either way.
  const link = await auth.generateLink({ type: 'magiclink', email: found.data.email });
  if (link.error || !link.data.user || !link.data.properties?.hashed_token) return { ok: false, error: 'failed' };

  const redeemed = await clientsDb().rpc('redeem_client_invite', { p_token_hash: tokenHash, p_user: link.data.user.id });
  if (redeemed.error) {
    const message = String(redeemed.error.message ?? '');
    if (message.includes('INVITE_HAS_WORKSPACE')) return { ok: false, error: 'hasWorkspace' };
    if (message.includes('INVITE_USED')) return { ok: false, error: 'used' };
    if (message.includes('INVITE_REVOKED')) return { ok: false, error: 'revoked' };
    if (message.includes('INVITE_EXPIRED')) return { ok: false, error: 'expired' };
    if (message.includes('INVITE_NOT_FOUND')) return { ok: false, error: 'missing' };
    return { ok: false, error: 'failed' };
  }
  return { ok: true, businessId: String(redeemed.data), userId: link.data.user.id, signInHash: link.data.properties.hashed_token };
}

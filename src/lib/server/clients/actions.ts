'use server';

import { cookies, headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getLocale } from 'next-intl/server';
import { requireUserId } from '@/lib/server/actions/user/session';
import { ACTIVE_BUSINESS_COOKIE, listUserBusinesses } from '@/lib/server/actions/business/context';
import { createAdminClient } from '@/lib/server/supabase/admin';
import { BUSINESS_CATEGORY_OPTIONS } from '@/lib/shared/onboarding/businessProfileOptions';
import { accountNumber, feeCents, SERVICE_LEVELS } from '@/lib/shared/clients/model';
import { sameBusinessName } from '@/lib/shared/clients/removal';
import { clientsDb, getOperator } from './operator';
import { startClientSync, stopClientSync, syncedClientAccount } from './sharedSync';
import { createInvite, inviteUrl, normalizeInviteEmail, placeholderInviteEmail, removeViewer, revokeInvites } from './invites';

type ClientActionError = 'notAllowed' | 'confirmName' | 'busy' | 'name' | 'fee' | 'date' | 'taken' | 'account' | 'noConnection' | 'ownConnection' | 'syncFailed' | 'failed';
/** `error` and `warning` are message keys under `clients.error`. */
export type ClientActionResult = { ok: true; businessId?: string; warning?: ClientActionError } | { ok: false; error: ClientActionError };

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

async function setActiveBusiness(businessId: string) {
  const store = await cookies();
  store.set(ACTIVE_BUSINESS_COOKIE, businessId, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  // Connection and ad-account choices belong to the business being left.
  store.delete('platform_integration_id');
  store.delete('ad_account_row_id');
}

/** Works for any business the user is a member of, and no other. */
export async function switchBusiness(businessId: unknown): Promise<ClientActionResult> {
  const userId = await requireUserId();
  const target = (await listUserBusinesses(userId)).find((business) => business.businessId === businessId);
  if (!target) return { ok: false, error: 'notAllowed' };
  await setActiveBusiness(target.businessId);
  return { ok: true, businessId: target.businessId };
}

export async function createClientBusiness(input: { name?: unknown; location?: unknown; industry?: unknown }): Promise<ClientActionResult> {
  const userId = await requireUserId();
  if (!(await getOperator(userId))) return { ok: false, error: 'notAllowed' };
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name || name.length > 120) return { ok: false, error: 'name' };
  const industry = BUSINESS_CATEGORY_OPTIONS.find((option) => option.value === input.industry)?.value ?? null;
  const { data, error } = await clientsDb().rpc('create_client_business', {
    p_user: userId, p_name: name, p_location: text(input.location, 200) || null, p_industry: industry, p_language: await getLocale(),
  });
  if (error || typeof data !== 'string') {
    console.error('Client business could not be created:', error);
    return { ok: false, error: 'failed' };
  }
  revalidatePath('/', 'layout');
  return { ok: true, businessId: data };
}

/** The operator acting on one of their own active client businesses, or null. */
async function managedBusiness(businessId: unknown): Promise<string | null> {
  const userId = await requireUserId();
  const operator = await getOperator(userId);
  if (!operator || typeof businessId !== 'string') return null;
  if (!(await listUserBusinesses(userId)).some((business) => business.businessId === businessId && business.role === 'owner')) return null;
  const { data, error } = await clientsDb().from('client_engagements').select('business_id')
    .eq('business_id', businessId).eq('operator_organization_id', operator.organizationId).is('ended_at', null).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? businessId : null;
}

/**
 * The businesses a client link can be made for: a managed client, or the operator's own business
 * (so a family member on your own ad account can have a view-only page too).
 */
async function linkableBusiness(businessId: unknown): Promise<string | null> {
  const managed = await managedBusiness(businessId);
  if (managed) return managed;
  const userId = await requireUserId();
  const operator = await getOperator(userId);
  if (!operator || typeof businessId !== 'string' || businessId !== operator.businessId) return null;
  return (await listUserBusinesses(userId)).some((business) => business.businessId === businessId && business.role === 'owner') ? businessId : null;
}

export async function saveEngagement(businessId: unknown, input: {
  serviceLevel?: unknown; fee?: unknown; paidThrough?: unknown; contentAddon?: unknown; note?: unknown;
}): Promise<ClientActionResult> {
  const business = await managedBusiness(businessId);
  if (!business) return { ok: false, error: 'notAllowed' };
  const fee = feeCents(typeof input.fee === 'string' ? input.fee : '');
  if (fee === null) return { ok: false, error: 'fee' };
  const paidThrough = text(input.paidThrough, 10);
  if (paidThrough && !(/^\d{4}-\d{2}-\d{2}$/.test(paidThrough) && !Number.isNaN(Date.parse(paidThrough)))) return { ok: false, error: 'date' };
  const { error } = await clientsDb().from('client_engagements').update({
    service_level: SERVICE_LEVELS.find((level) => level === input.serviceLevel) ?? 'managed',
    monthly_fee_cents: fee === '' ? null : fee,
    paid_through: paidThrough || null,
    content_addon: input.contentAddon === true,
    note: text(input.note, 2000) || null,
    updated_at: new Date().toISOString(),
  }).eq('business_id', business);
  if (error) return { ok: false, error: 'failed' };
  revalidatePath('/clients', 'layout');
  return { ok: true, businessId: business };
}

/** Starts (or repeats) the sync of an account already linked to this client. */
async function beginSync(businessId: string, number: string): Promise<ClientActionError | null> {
  const userId = await requireUserId();
  const operator = await getOperator(userId);
  if (!operator) return 'notAllowed';
  try {
    const result = await startClientSync({ operator, userId, businessId, accountNumber: number });
    return result.ok ? null : result.error;
  } catch (error) {
    console.error('Client account sync could not start:', error);
    return 'syncFailed';
  }
}

/**
 * Records which of the operator's ad accounts belongs to a client. If the client isn't syncing an
 * account yet, this one starts syncing through the operator's Meta connection. Reads only: nothing
 * changes in Meta ads.
 */
export async function linkClientAccount(businessId: unknown, externalAccountId: unknown): Promise<ClientActionResult> {
  const business = await managedBusiness(businessId);
  if (!business) return { ok: false, error: 'notAllowed' };
  const operator = (await getOperator(await requireUserId()))!;
  const number = accountNumber(typeof externalAccountId === 'string' ? externalAccountId : null);
  if (!number) return { ok: false, error: 'account' };
  // Only an account already saved on the operator's own connection can be linked.
  const saved = await createAdminClient().from('ad_accounts').select('name').eq('business_id', operator.businessId)
    .in('external_account_id', [number, `act_${number}`]).limit(1).maybeSingle();
  if (saved.error) return { ok: false, error: 'failed' };
  if (!saved.data) return { ok: false, error: 'account' };
  const { error } = await clientsDb().from('client_ad_accounts').insert({ external_account_id: number, business_id: business, name: saved.data.name });
  if (error) return { ok: false, error: error.code === '23505' ? 'taken' : 'failed' };
  // The link is saved either way; a sync that can't start is reported, with a button to retry.
  const warning = await syncedClientAccount(business).then((current) => (current ? null : beginSync(business, number)))
    .catch((): ClientActionError => 'syncFailed');
  revalidatePath('/', 'layout');
  return { ok: true, businessId: business, ...(warning ? { warning } : {}) };
}

/** Syncs a linked account now, switching to it if the client was syncing another. */
export async function syncClientAccount(businessId: unknown, externalAccountId: unknown): Promise<ClientActionResult> {
  const business = await managedBusiness(businessId);
  const number = accountNumber(typeof externalAccountId === 'string' ? externalAccountId : null);
  if (!business || !number) return { ok: false, error: 'notAllowed' };
  const link = await clientsDb().from('client_ad_accounts').select('external_account_id')
    .eq('business_id', business).eq('external_account_id', number).maybeSingle();
  if (link.error) return { ok: false, error: 'failed' };
  if (!link.data) return { ok: false, error: 'account' };
  const error = await beginSync(business, number);
  if (error) return { ok: false, error };
  revalidatePath('/', 'layout');
  return { ok: true, businessId: business };
}

export async function unlinkClientAccount(businessId: unknown, externalAccountId: unknown): Promise<ClientActionResult> {
  const business = await managedBusiness(businessId);
  const number = accountNumber(typeof externalAccountId === 'string' ? externalAccountId : null);
  if (!business || !number) return { ok: false, error: 'notAllowed' };
  try {
    // Stop first: an unlinked account must never keep syncing.
    if (await syncedClientAccount(business) === number) await stopClientSync(business);
  } catch (error) {
    console.error('Client sync could not stop:', error);
    return { ok: false, error: 'failed' };
  }
  const { error } = await clientsDb().from('client_ad_accounts').delete().eq('business_id', business).eq('external_account_id', number);
  if (error) return { ok: false, error: 'failed' };
  revalidatePath('/', 'layout');
  return { ok: true, businessId: business };
}

export type InviteActionResult = { ok: true; url: string; email: string } | { ok: false; error: 'notAllowed' | 'email' | 'failed' };

/** A new one-time, view-only sign-in link for a client business. The link is shown once. */
export async function createClientInvite(businessId: unknown, email: unknown): Promise<InviteActionResult> {
  const business = await linkableBusiness(businessId);
  if (!business) return { ok: false, error: 'notAllowed' };
  // An email is optional: a link without one signs the owner in with a private identity of its own.
  const typed = typeof email === 'string' ? email.trim() : '';
  const address = typed ? normalizeInviteEmail(typed) : placeholderInviteEmail();
  if (!address) return { ok: false, error: 'email' };
  try {
    const token = await createInvite({ businessId: business, email: address, createdBy: await requireUserId() });
    revalidatePath(`/clients/${business}`);
    return { ok: true, email: address, url: inviteUrl(await baseUrl(), token) };
  } catch (error) {
    console.error('Client link could not be created:', error);
    return { ok: false, error: 'failed' };
  }
}

export async function cancelClientInvite(businessId: unknown, inviteId: unknown): Promise<ClientActionResult> {
  const business = await linkableBusiness(businessId);
  if (!business || typeof inviteId !== 'string') return { ok: false, error: 'notAllowed' };
  try { await revokeInvites(business, inviteId); } catch { return { ok: false, error: 'failed' }; }
  revalidatePath(`/clients/${business}`);
  return { ok: true, businessId: business };
}

/** Ends a person's view-only access. Their login stays; they just can't see this business. */
export async function removeClientViewer(businessId: unknown, userId: unknown): Promise<ClientActionResult> {
  const business = await linkableBusiness(businessId);
  if (!business || typeof userId !== 'string') return { ok: false, error: 'notAllowed' };
  try { await removeViewer(business, userId); } catch { return { ok: false, error: 'failed' }; }
  revalidatePath(`/clients/${business}`);
  return { ok: true, businessId: business };
}

/** The site address for links: the configured one, else the address this request came to. */
async function baseUrl(): Promise<string> {
  if (process.env.NEXT_PUBLIC_BASE_URL) return process.env.NEXT_PUBLIC_BASE_URL;
  const head = await headers();
  return `${head.get('x-forwarded-proto') ?? 'https'}://${head.get('host')}`;
}

/** A client of this operator that is active or archived, never their own business. Null otherwise. */
async function operatorClient(businessId: unknown, state: 'active' | 'archived' | 'any'): Promise<{ id: string; name: string } | null> {
  const userId = await requireUserId();
  const operator = await getOperator(userId);
  if (!operator || typeof businessId !== 'string' || businessId === operator.businessId) return null;
  const { data, error } = await clientsDb().from('client_engagements').select('business_id,ended_at')
    .eq('business_id', businessId).eq('operator_organization_id', operator.organizationId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data || (state === 'active' && data.ended_at) || (state === 'archived' && !data.ended_at)) return null;
  const profile = await createAdminClient().from('business_profiles').select('business_name').eq('id', businessId).maybeSingle();
  if (profile.error || !profile.data) return null;
  return { id: businessId, name: profile.data.business_name };
}

/** Hides a client from your lists and stops its syncing. Nothing is deleted; Restore brings it back. */
export async function archiveClient(businessId: unknown): Promise<ClientActionResult> {
  const client = await operatorClient(businessId, 'active');
  if (!client) return { ok: false, error: 'notAllowed' };
  try {
    await stopClientSync(client.id);
    const { error } = await clientsDb().from('client_engagements').update({ ended_at: new Date().toISOString() }).eq('business_id', client.id);
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error('Client could not be archived:', error);
    return { ok: false, error: 'failed' };
  }
  (await cookies()).delete(ACTIVE_BUSINESS_COOKIE);
  revalidatePath('/', 'layout');
  return { ok: true, businessId: client.id };
}

export async function restoreClient(businessId: unknown): Promise<ClientActionResult> {
  const client = await operatorClient(businessId, 'archived');
  if (!client) return { ok: false, error: 'notAllowed' };
  const { error } = await clientsDb().from('client_engagements').update({ ended_at: null }).eq('business_id', client.id);
  if (error) return { ok: false, error: 'failed' };
  revalidatePath('/', 'layout');
  return { ok: true, businessId: client.id };
}

/**
 * Erases a client business and everything saved for it. It cannot be undone. The business name
 * must be typed back exactly. Meta itself is never touched: ads and ad accounts stay as they are.
 */
export async function deleteClient(businessId: unknown, typedName: unknown): Promise<ClientActionResult> {
  const client = await operatorClient(businessId, 'any');
  if (!client) return { ok: false, error: 'notAllowed' };
  if (typeof typedName !== 'string' || !sameBusinessName(typedName, client.name)) return { ok: false, error: 'confirmName' };
  try {
    await stopClientSync(client.id);
  } catch (error) {
    console.error('Client sync could not stop before delete:', error);
    return { ok: false, error: 'failed' };
  }
  const { error } = await clientsDb().rpc('delete_client_business', { p_user: await requireUserId(), p_business: client.id });
  if (error) {
    console.error('Client could not be deleted:', error);
    return { ok: false, error: String(error.message ?? '').includes('CLIENT_BUSY') ? 'busy' : 'failed' };
  }
  (await cookies()).delete(ACTIVE_BUSINESS_COOKIE);
  revalidatePath('/', 'layout');
  return { ok: true };
}

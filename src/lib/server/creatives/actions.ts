'use server';

import { revalidatePath } from 'next/cache';
import { requireUserId } from '@/lib/server/actions/user/session';
import { listUserBusinesses } from '@/lib/server/actions/business/context';
import { getOperator } from '@/lib/server/clients/operator';
import { parseCreative, parseWorkEntry, type ParseError } from '@/lib/shared/creatives/model';
import { parseAmount } from '@/lib/shared/books/model';
import { addEntry } from '@/lib/server/books/store';
import { addWorkLog, createCreative, deleteWorkLog, getCreative, setAssignment, setLogShared, updateCreative } from './store';

/** `error` is a message key under `creatives.error`. */
export type CreativeActionResult = { ok: true; id?: string } | { ok: false; error: ParseError | 'amount' | 'notAllowed' | 'failed' };

const uuid = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value);

/** The operator's workspace, or null for everyone else (clients and viewers included). */
async function operatorFor() {
  const userId = await requireUserId();
  const operator = await getOperator(userId);
  return operator ? { userId, org: operator.organizationId } : null;
}

/** Only businesses the operator owns: their own and their clients'. */
async function ownedBusiness(userId: string, businessId: unknown): Promise<string | null> {
  if (!uuid(businessId)) return null;
  const owned = (await listUserBusinesses(userId)).some((business) => business.businessId === businessId && business.role === 'owner');
  return owned ? businessId : null;
}

const refresh = (...paths: string[]) => paths.forEach((path) => revalidatePath(path));

async function guarded(work: () => Promise<CreativeActionResult>): Promise<CreativeActionResult> {
  try { return await work(); } catch (error) {
    console.error('Creatives action failed:', error instanceof Error ? error.message : 'unknown');
    return { ok: false, error: 'failed' };
  }
}

export async function saveCreativeAction(creativeId: unknown, input: Record<string, unknown>): Promise<CreativeActionResult> {
  const operator = await operatorFor();
  if (!operator) return { ok: false, error: 'notAllowed' };
  const parsed = parseCreative(input ?? {});
  if (typeof parsed === 'string') return { ok: false, error: parsed };
  return guarded(async () => {
    if (creativeId === null) {
      const id = await createCreative(operator.org, parsed);
      refresh('/creatives');
      return { ok: true, id };
    }
    if (!uuid(creativeId) || !(await updateCreative(operator.org, creativeId, parsed))) return { ok: false, error: 'notAllowed' };
    refresh('/creatives', `/creatives/${creativeId}`);
    return { ok: true, id: creativeId };
  });
}

export async function assignCreativeAction(creativeId: unknown, businessId: unknown, on: boolean): Promise<CreativeActionResult> {
  const operator = await operatorFor();
  const business = operator && await ownedBusiness(operator.userId, businessId);
  if (!operator || !business || !uuid(creativeId)) return { ok: false, error: 'notAllowed' };
  return guarded(async () => {
    const creative = await getCreative(operator.org, creativeId);
    if (!creative) return { ok: false, error: 'notAllowed' };
    if (Boolean(on) === creative.businessIds.includes(business)) return { ok: true };
    await setAssignment({ operatorOrg: operator.org, creativeId, businessId: business, on: Boolean(on), userId: operator.userId, name: creative.name });
    refresh('/creatives', `/creatives/${creativeId}`, `/clients/${business}`, '/team');
    return { ok: true };
  });
}

export async function logWorkAction(businessId: unknown, creativeId: unknown, input: Record<string, unknown>): Promise<CreativeActionResult> {
  const operator = await operatorFor();
  const business = operator && await ownedBusiness(operator.userId, businessId);
  if (!operator || !business) return { ok: false, error: 'notAllowed' };
  const today = new Date().toISOString().slice(0, 10);
  const entry = parseWorkEntry(input ?? {}, today);
  if (typeof entry === 'string') return { ok: false, error: entry };
  // Optional: what the creative is owed for this job. It goes in the books as due.
  const hasPay = typeof input?.payAmount === 'string' ? input.payAmount.trim() !== '' : input?.payAmount != null;
  const payCents = hasPay ? parseAmount(input.payAmount) : null;
  if (hasPay && (payCents === null || creativeId === null)) return { ok: false, error: 'amount' };
  return guarded(async () => {
    // The creative is optional (work by the agency itself), but must be one of the operator's.
    if (creativeId !== null && (!uuid(creativeId) || !(await getCreative(operator.org, creativeId)))) return { ok: false, error: 'notAllowed' };
    const workLogId = await addWorkLog({ operatorOrg: operator.org, businessId: business, creativeId: creativeId as string | null, entry, userId: operator.userId });
    if (payCents !== null && typeof creativeId === 'string') {
      await addEntry(operator.org, {
        direction: 'out', category: 'creative_pay', businessId: business, creativeId, workLogId, amountCents: payCents,
        status: 'due', entryOn: entry.happenedOn, method: null, note: entry.summary.slice(0, 500),
      }, operator.userId, today);
      revalidatePath('/books');
    }
    refresh(`/clients/${business}`, '/team', ...(creativeId ? [`/creatives/${creativeId}`] : []));
    return { ok: true };
  });
}

export async function shareWorkAction(logId: unknown, shared: boolean): Promise<CreativeActionResult> {
  const operator = await operatorFor();
  if (!operator || !uuid(logId)) return { ok: false, error: 'notAllowed' };
  return guarded(async () => {
    const businessId = await setLogShared(operator.org, logId, Boolean(shared));
    if (!businessId) return { ok: false, error: 'notAllowed' };
    refresh(`/clients/${businessId}`, '/team', '/creatives');
    return { ok: true };
  });
}

export async function deleteWorkAction(logId: unknown): Promise<CreativeActionResult> {
  const operator = await operatorFor();
  if (!operator || !uuid(logId)) return { ok: false, error: 'notAllowed' };
  return guarded(async () => {
    const businessId = await deleteWorkLog(operator.org, logId);
    if (!businessId) return { ok: false, error: 'notAllowed' };
    refresh(`/clients/${businessId}`, '/team', '/creatives');
    return { ok: true };
  });
}

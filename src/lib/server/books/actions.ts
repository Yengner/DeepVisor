'use server';

import { revalidatePath } from 'next/cache';
import { requireUserId } from '@/lib/server/actions/user/session';
import { listUserBusinesses } from '@/lib/server/actions/business/context';
import { getOperator } from '@/lib/server/clients/operator';
import { METHODS, parseEntry, type EntryError } from '@/lib/shared/books/model';
import { addEntry, creativeBelongs, deleteEntry, markPaid, workLogBelongs } from './store';

/** `error` is a message key under `books.error`. */
export type BooksActionResult = { ok: true } | { ok: false; error: EntryError | 'notAllowed' | 'failed' };

const today = () => new Date().toISOString().slice(0, 10);
const uuid = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value);

async function operatorFor() {
  const userId = await requireUserId();
  const operator = await getOperator(userId);
  return operator ? { userId, org: operator.organizationId } : null;
}

function refresh() {
  for (const path of ['/books', '/clients', '/creatives']) revalidatePath(path, 'layout');
}

/** Records money in or out. Any business must be one the operator owns; any creative or job, theirs. */
export async function recordEntryAction(input: Record<string, unknown>): Promise<BooksActionResult> {
  const operator = await operatorFor();
  if (!operator) return { ok: false, error: 'notAllowed' };
  const entry = parseEntry(input ?? {}, today());
  if (typeof entry === 'string') return { ok: false, error: entry };
  try {
    if (entry.businessId && !(await listUserBusinesses(operator.userId)).some((b) => b.businessId === entry.businessId && b.role === 'owner')) return { ok: false, error: 'notAllowed' };
    if (entry.creativeId && !(await creativeBelongs(operator.org, entry.creativeId))) return { ok: false, error: 'notAllowed' };
    if (entry.workLogId && !(await workLogBelongs(operator.org, entry.workLogId))) return { ok: false, error: 'notAllowed' };
    await addEntry(operator.org, entry, operator.userId, today());
    refresh();
    return { ok: true };
  } catch (error) {
    console.error('Books entry failed:', error instanceof Error ? error.message : 'unknown');
    return { ok: false, error: 'failed' };
  }
}

export async function markPaidAction(entryId: unknown, method: unknown): Promise<BooksActionResult> {
  const operator = await operatorFor();
  if (!operator || !uuid(entryId)) return { ok: false, error: 'notAllowed' };
  try {
    const ok = await markPaid(operator.org, entryId, today(), METHODS.find((item) => item === method) ?? null);
    if (!ok) return { ok: false, error: 'notAllowed' };
    refresh();
    return { ok: true };
  } catch { return { ok: false, error: 'failed' }; }
}

export async function deleteEntryAction(entryId: unknown): Promise<BooksActionResult> {
  const operator = await operatorFor();
  if (!operator || !uuid(entryId)) return { ok: false, error: 'notAllowed' };
  try {
    if (!(await deleteEntry(operator.org, entryId))) return { ok: false, error: 'notAllowed' };
    refresh();
    return { ok: true };
  } catch { return { ok: false, error: 'failed' }; }
}

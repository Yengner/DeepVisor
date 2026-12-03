import 'server-only';
import { clientsDb } from '@/lib/server/clients/operator';
import type { Category, Direction, EntryInput, Method, Status } from '@/lib/shared/books/model';

/**
 * The operator's ledger (`ledger_entries`, server-only). Every query is scoped to the operator's
 * workspace; callers authorize the operator and any business or creative first (`actions.ts`).
 */

export type Entry = {
  id: string; direction: Direction; category: Category; status: Status; amountCents: number; currency: string;
  entryOn: string; paidOn: string | null; method: Method | null; note: string | null;
  businessId: string | null; businessName: string | null; creativeId: string | null; creativeName: string | null; workLogId: string | null;
};
type Row = {
  id: string; direction: Direction; category: Category; status: Status; amount_cents: number; currency: string; entry_on: string;
  paid_on: string | null; method: Method | null; note: string | null; business_id: string | null; creative_id: string | null; work_log_id: string | null;
  business_profiles?: { business_name: string } | null; creatives?: { name: string } | null;
};
const COLUMNS = 'id,direction,category,status,amount_cents,currency,entry_on,paid_on,method,note,business_id,creative_id,work_log_id,business_profiles(business_name),creatives(name)';
const fail = (error: { message?: string } | null) => { if (error) throw new Error(error.message ?? 'Books request failed'); };
const toEntry = (row: Row): Entry => ({
  id: row.id, direction: row.direction, category: row.category, status: row.status, amountCents: row.amount_cents, currency: row.currency,
  entryOn: row.entry_on, paidOn: row.paid_on, method: row.method, note: row.note, businessId: row.business_id,
  businessName: row.business_profiles?.business_name ?? null, creativeId: row.creative_id, creativeName: row.creatives?.name ?? null, workLogId: row.work_log_id,
});

/** A month's entries (by entry or payment day) plus everything still due, newest first. */
export async function listEntries(operatorOrg: string, filter: { from: string; to: string } | { businessId: string } | { creativeId: string }): Promise<Entry[]> {
  let query = clientsDb().from('ledger_entries').select(COLUMNS).eq('operator_organization_id', operatorOrg);
  if ('from' in filter) {
    query = query.or(`and(entry_on.gte.${filter.from},entry_on.lte.${filter.to}),and(paid_on.gte.${filter.from},paid_on.lte.${filter.to}),status.eq.due`);
  } else if ('businessId' in filter) {
    query = query.eq('business_id', filter.businessId);
  } else {
    query = query.eq('creative_id', filter.creativeId);
  }
  const { data, error } = await query.order('entry_on', { ascending: false }).order('created_at', { ascending: false }).limit(500);
  fail(error);
  return (data as Row[]).map(toEntry);
}

export async function addEntry(operatorOrg: string, input: EntryInput, userId: string, today: string): Promise<string> {
  const { data, error } = await clientsDb().from('ledger_entries').insert({
    operator_organization_id: operatorOrg, direction: input.direction, category: input.category, business_id: input.businessId,
    creative_id: input.creativeId, work_log_id: input.workLogId, amount_cents: input.amountCents, status: input.status,
    entry_on: input.entryOn, paid_on: input.status === 'paid' ? (input.entryOn <= today ? input.entryOn : today) : null,
    method: input.method, note: input.note, created_by: userId,
  }).select('id').single();
  fail(error);
  return (data as { id: string }).id;
}

/** Marks a due entry paid on `paidOn`. Returns false when it isn't the operator's or is already paid. */
export async function markPaid(operatorOrg: string, entryId: string, paidOn: string, method: Method | null): Promise<boolean> {
  const { data, error } = await clientsDb().from('ledger_entries')
    .update({ status: 'paid', paid_on: paidOn, method, updated_at: new Date().toISOString() })
    .eq('operator_organization_id', operatorOrg).eq('id', entryId).eq('status', 'due').select('id');
  fail(error);
  return (data as unknown[]).length > 0;
}

export async function deleteEntry(operatorOrg: string, entryId: string): Promise<boolean> {
  const { data, error } = await clientsDb().from('ledger_entries').delete().eq('operator_organization_id', operatorOrg).eq('id', entryId).select('id');
  fail(error);
  return (data as unknown[]).length > 0;
}

/** Monthly fees agreed with active clients, for "expected this month". */
export async function expectedFees(operatorOrg: string): Promise<Array<{ businessId: string; businessName: string; feeCents: number; currency: string; paidThrough: string | null }>> {
  const { data, error } = await clientsDb().from('client_engagements')
    .select('business_id,monthly_fee_cents,currency,paid_through,business_profiles(business_name)')
    .eq('operator_organization_id', operatorOrg).is('ended_at', null).not('monthly_fee_cents', 'is', null);
  fail(error);
  return (data as Array<{ business_id: string; monthly_fee_cents: number; currency: string; paid_through: string | null; business_profiles: { business_name: string } | null }>)
    .filter((row) => row.monthly_fee_cents > 0)
    .map((row) => ({ businessId: row.business_id, businessName: row.business_profiles?.business_name ?? '', feeCents: row.monthly_fee_cents, currency: row.currency, paidThrough: row.paid_through }));
}

/** The work entry (and its business) must be the operator's to attach pay to it. */
export async function workLogBelongs(operatorOrg: string, workLogId: string): Promise<boolean> {
  const { data, error } = await clientsDb().from('creative_work_logs').select('id').eq('operator_organization_id', operatorOrg).eq('id', workLogId).maybeSingle();
  fail(error);
  return Boolean(data);
}

export async function creativeBelongs(operatorOrg: string, creativeId: string): Promise<boolean> {
  const { data, error } = await clientsDb().from('creatives').select('id').eq('operator_organization_id', operatorOrg).eq('id', creativeId).maybeSingle();
  fail(error);
  return Boolean(data);
}

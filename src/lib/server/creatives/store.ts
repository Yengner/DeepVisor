import 'server-only';
import { clientsDb } from '@/lib/server/clients/operator';
import type { CreativeInput, CreativeRole, WorkEntryInput } from '@/lib/shared/creatives/model';

/**
 * Creative people, their business assignments and the work log. Server-only tables; callers
 * authorize first (`actions.ts` for the operator, `loadBusinessTeam` callers for the business).
 * Every query is scoped to the operator's workspace, so one operator never sees another's people.
 */

export type Creative = {
  id: string; name: string; role: CreativeRole; phone: string | null; email: string | null;
  portfolioUrl: string | null; photoUrl: string | null; rateNote: string | null; notes: string | null; active: boolean;
};
export type WorkLog = {
  id: string; businessId: string; creativeId: string | null; creativeName: string | null; kind: 'work' | 'assigned' | 'unassigned';
  happenedOn: string; summary: string; details: string | null; linkUrl: string | null; shared: boolean;
};
export type TeamMember = { id: string; name: string; role: CreativeRole; photoUrl: string | null };

type CreativeRow = { id: string; name: string; role: CreativeRole; phone: string | null; email: string | null; portfolio_url: string | null; photo_url: string | null; rate_note: string | null; notes: string | null; active: boolean };
type LogRow = { id: string; business_id: string; creative_id: string | null; kind: WorkLog['kind']; happened_on: string; summary: string; details: string | null; link_url: string | null; shared: boolean; creatives?: { name: string } | null };

const CREATIVE_COLUMNS = 'id,name,role,phone,email,portfolio_url,photo_url,rate_note,notes,active';
const LOG_COLUMNS = 'id,business_id,creative_id,kind,happened_on,summary,details,link_url,shared,creatives(name)';
const fail = (error: { message?: string } | null) => { if (error) throw new Error(error.message ?? 'Creatives request failed'); };

const toCreative = (row: CreativeRow): Creative => ({
  id: row.id, name: row.name, role: row.role, phone: row.phone, email: row.email, portfolioUrl: row.portfolio_url,
  photoUrl: row.photo_url, rateNote: row.rate_note, notes: row.notes, active: row.active,
});
const toLog = (row: LogRow): WorkLog => ({
  id: row.id, businessId: row.business_id, creativeId: row.creative_id, creativeName: row.creatives?.name ?? null, kind: row.kind,
  happenedOn: row.happened_on, summary: row.summary, details: row.details, linkUrl: row.link_url, shared: row.shared,
});
const columns = (input: CreativeInput) => ({
  name: input.name, role: input.role, phone: input.phone, email: input.email, portfolio_url: input.portfolioUrl,
  photo_url: input.photoUrl, rate_note: input.rateNote, notes: input.notes, active: input.active,
});

export async function listCreatives(operatorOrg: string): Promise<Array<Creative & { businessIds: string[] }>> {
  const [people, links] = await Promise.all([
    clientsDb().from('creatives').select(CREATIVE_COLUMNS).eq('operator_organization_id', operatorOrg).order('active', { ascending: false }).order('name'),
    clientsDb().from('creative_assignments').select('creative_id,business_id,creatives!inner(operator_organization_id)')
      .eq('creatives.operator_organization_id', operatorOrg).is('ended_at', null),
  ]);
  fail(people.error); fail(links.error);
  const byCreative = new Map<string, string[]>();
  for (const link of links.data as Array<{ creative_id: string; business_id: string }>) {
    byCreative.set(link.creative_id, [...(byCreative.get(link.creative_id) ?? []), link.business_id]);
  }
  return (people.data as CreativeRow[]).map((row) => ({ ...toCreative(row), businessIds: byCreative.get(row.id) ?? [] }));
}

export async function getCreative(operatorOrg: string, creativeId: string): Promise<(Creative & { businessIds: string[]; logs: WorkLog[] }) | null> {
  const person = await clientsDb().from('creatives').select(CREATIVE_COLUMNS).eq('operator_organization_id', operatorOrg).eq('id', creativeId).maybeSingle();
  fail(person.error);
  if (!person.data) return null;
  const [links, logs] = await Promise.all([
    clientsDb().from('creative_assignments').select('business_id').eq('creative_id', creativeId).is('ended_at', null),
    clientsDb().from('creative_work_logs').select(LOG_COLUMNS).eq('operator_organization_id', operatorOrg).eq('creative_id', creativeId)
      .order('happened_on', { ascending: false }).order('created_at', { ascending: false }).limit(100),
  ]);
  fail(links.error); fail(logs.error);
  return {
    ...toCreative(person.data as CreativeRow),
    businessIds: (links.data as Array<{ business_id: string }>).map((row) => row.business_id),
    logs: (logs.data as LogRow[]).map(toLog),
  };
}

export async function createCreative(operatorOrg: string, input: CreativeInput): Promise<string> {
  const { data, error } = await clientsDb().from('creatives').insert({ ...columns(input), operator_organization_id: operatorOrg }).select('id').single();
  fail(error);
  return (data as { id: string }).id;
}

export async function updateCreative(operatorOrg: string, creativeId: string, input: CreativeInput): Promise<boolean> {
  const { data, error } = await clientsDb().from('creatives').update({ ...columns(input), updated_at: new Date().toISOString() })
    .eq('operator_organization_id', operatorOrg).eq('id', creativeId).select('id');
  fail(error);
  return (data as unknown[]).length > 0;
}

/** Starts or ends an assignment and records it in the log (private to the operator). */
export async function setAssignment(input: { operatorOrg: string; creativeId: string; businessId: string; on: boolean; userId: string; name: string }): Promise<void> {
  const now = new Date().toISOString();
  const write = input.on
    ? clientsDb().from('creative_assignments').upsert({ creative_id: input.creativeId, business_id: input.businessId, assigned_at: now, ended_at: null })
    : clientsDb().from('creative_assignments').update({ ended_at: now }).eq('creative_id', input.creativeId).eq('business_id', input.businessId).is('ended_at', null);
  const { error } = await write;
  fail(error);
  const logged = await clientsDb().from('creative_work_logs').insert({
    operator_organization_id: input.operatorOrg, business_id: input.businessId, creative_id: input.creativeId,
    kind: input.on ? 'assigned' : 'unassigned', summary: input.name, shared: false, created_by: input.userId,
  });
  fail(logged.error);
}

export async function addWorkLog(input: { operatorOrg: string; businessId: string; creativeId: string | null; entry: WorkEntryInput; userId: string }): Promise<string> {
  const { data, error } = await clientsDb().from('creative_work_logs').insert({
    operator_organization_id: input.operatorOrg, business_id: input.businessId, creative_id: input.creativeId, kind: 'work',
    happened_on: input.entry.happenedOn, summary: input.entry.summary, details: input.entry.details, link_url: input.entry.linkUrl,
    shared: input.entry.shared, created_by: input.userId,
  }).select('id').single();
  fail(error);
  return (data as { id: string }).id;
}

export async function setLogShared(operatorOrg: string, logId: string, shared: boolean): Promise<string | null> {
  const { data, error } = await clientsDb().from('creative_work_logs').update({ shared })
    .eq('operator_organization_id', operatorOrg).eq('id', logId).eq('kind', 'work').select('business_id');
  fail(error);
  return (data as Array<{ business_id: string }>)[0]?.business_id ?? null;
}

export async function deleteWorkLog(operatorOrg: string, logId: string): Promise<string | null> {
  const { data, error } = await clientsDb().from('creative_work_logs').delete()
    .eq('operator_organization_id', operatorOrg).eq('id', logId).eq('kind', 'work').select('business_id');
  fail(error);
  return (data as Array<{ business_id: string }>)[0]?.business_id ?? null;
}

/**
 * A business's creative team and log. `ownerView` is what the business owner sees: name, role and
 * photo only, and shared work entries only. The operator's view adds private entries.
 */
export async function loadBusinessTeam(businessId: string, view: { ownerView: boolean }): Promise<{ team: TeamMember[]; logs: WorkLog[] }> {
  let logs = clientsDb().from('creative_work_logs').select(LOG_COLUMNS).eq('business_id', businessId)
    .order('happened_on', { ascending: false }).order('created_at', { ascending: false }).limit(view.ownerView ? 50 : 100);
  if (view.ownerView) logs = logs.eq('shared', true).eq('kind', 'work');
  const [links, entries] = await Promise.all([
    clientsDb().from('creative_assignments').select('creatives(id,name,role,photo_url)').eq('business_id', businessId).is('ended_at', null),
    logs,
  ]);
  fail(links.error); fail(entries.error);
  const team = (links.data as Array<{ creatives: { id: string; name: string; role: CreativeRole; photo_url: string | null } | null }>)
    .flatMap((row) => (row.creatives ? [{ id: row.creatives.id, name: row.creatives.name, role: row.creatives.role, photoUrl: row.creatives.photo_url }] : []))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { team, logs: (entries.data as LogRow[]).map(toLog) };
}

/** Work entries the owner may see for one period: shared, real work only. Private entries never leave here. */
export async function listSharedWork(businessId: string, from: string, to: string) {
  const { data, error } = await clientsDb().from('creative_work_logs')
    .select('happened_on,summary,link_url,creatives(name,photo_url)')
    .eq('business_id', businessId).eq('shared', true).eq('kind', 'work')
    .gte('happened_on', from).lte('happened_on', to)
    .order('happened_on', { ascending: true }).order('created_at', { ascending: true }).limit(50);
  fail(error);
  return (data as unknown as Array<{ happened_on: string; summary: string; link_url: string | null; creatives: { name: string; photo_url: string | null } | null }>)
    .map((row) => ({ day: row.happened_on, who: row.creatives?.name ?? null, photoUrl: row.creatives?.photo_url ?? null, summary: row.summary, linkUrl: row.link_url }));
}

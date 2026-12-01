'use server';
import { headers } from 'next/headers';
import { getLocale } from 'next-intl/server';
import { createAdminClient } from '@/lib/server/supabase/admin';
import { clientsDb } from '@/lib/server/clients/operator';
import { contactNotice, parseContactRequest, visitorHash, type ContactRequest } from './request';

export type ContactResult = 'sent' | 'invalid' | 'tooMany' | 'error';

const PER_VISITOR_PER_HOUR = 3;
const ALL_PER_HOUR = 50;

/** Saves a "Talk to us" request and puts it in each operator owner's bell. */
export async function submitContactRequest(input: Record<string, unknown>): Promise<ContactResult> {
  const parsed = parseContactRequest(input ?? {});
  if (parsed === 'bot') return 'sent'; // Look successful so the bot moves on.
  if (parsed === 'invalid') return 'invalid';
  try {
    const db = createAdminClient();
    const now = new Date();
    const hour = new Date(now.getTime() - 3600_000).toISOString();
    const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const ipHash = visitorHash(ip, now);
    const [mine, all] = await Promise.all([
      db.from('contact_requests').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', hour),
      db.from('contact_requests').select('id', { count: 'exact', head: true }).gte('created_at', hour),
    ]);
    if (mine.error) throw mine.error;
    if (all.error) throw all.error;
    if ((mine.count ?? 0) >= PER_VISITOR_PER_HOUR) return 'tooMany';
    if ((all.count ?? 0) >= ALL_PER_HOUR) return 'error';

    const locale = await getLocale();
    const saved = await db.from('contact_requests').insert({
      name: parsed.name, contact: parsed.contact, business: parsed.business, message: parsed.message,
      locale: locale === 'es' ? 'es' : 'en', ip_hash: ipHash,
    }).select('id').single();
    if (saved.error) throw saved.error;
    await notifyOperators(saved.data.id, parsed);
    return 'sent';
  } catch (error) {
    console.error('Contact request failed', { code: (error as { code?: string })?.code });
    return 'error';
  }
}

/** Owners of operator workspaces, each on their own workspace business. Never throws. */
async function notifyOperators(requestId: string, request: ContactRequest) {
  try {
    const db = createAdminClient();
    const workspaces = await clientsDb().from('operator_workspaces').select('organization_id');
    if (workspaces.error) throw workspaces.error;
    const orgs = (workspaces.data as Array<{ organization_id: string }>).map((row) => row.organization_id);
    if (!orgs.length) return;
    const [owners, businesses] = await Promise.all([
      db.from('organization_memberships').select('organization_id,user_id').in('organization_id', orgs).eq('role', 'owner'),
      db.from('business_profiles').select('id,organization_id').in('organization_id', orgs),
    ]);
    if (owners.error) throw owners.error;
    if (businesses.error) throw businesses.error;
    const notice = contactNotice(request);
    const rows = owners.data.flatMap((owner) => {
      const business = businesses.data.find((row) => row.organization_id === owner.organization_id);
      return business ? [{
        business_id: business.id, user_id: owner.user_id, source_type: 'system', source_id: requestId,
        dedupe_key: `contact-request:${requestId}`, type: 'contact_request', severity: 'info',
        title: notice.title, message: notice.message, payload_json: { surface: 'bell' },
      }] : [];
    });
    if (rows.length) {
      const { error } = await db.from('notifications').insert(rows);
      if (error) throw error;
    }
  } catch (error) {
    console.warn('Contact request saved but not announced:', (error as { code?: string })?.code ?? 'unknown');
  }
}

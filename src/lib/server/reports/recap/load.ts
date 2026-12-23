import 'server-only';
import { createAdminClient } from '@/lib/server/supabase/admin';
import { resolveCurrentSelection } from '@/lib/server/actions/app/selection';
import { listSharedWork } from '@/lib/server/creatives/store';
import { buildReportPayload } from '@/lib/server/repositories/reports/buildReportPayload';
import { buildDemoReportPayload } from '@/modules/reports/shared/demo';
import { resolveReportRequest } from '@/lib/server/reports/request';
import { accountToday } from '@/lib/shared/time/days';
import { parseRecapPeriod, previousPeriod, type RecapKind } from '@/modules/reports/shared/recap';
import { toRecapView, type RecapView, type RecapWork } from '@/modules/reports/shared/recapModel';

const DEMO_WORK = (from: string): RecapWork[] => [
  { day: from, who: 'Ana', photoUrl: null, summary: 'Filmed 4 reels at the shop', linkUrl: null },
  { day: from, who: null, photoUrl: null, summary: 'Launched the holiday offer', linkUrl: null },
];

/** One finished week or month for the selected ad account. Scope errors propagate to the caller. */
export async function loadRecap(input: {
  businessId: string; organizationName: string; kind: RecapKind; key: string | null; demo: boolean;
}): Promise<RecapView | null> {
  const selection = await resolveCurrentSelection(input.businessId);
  let timezone: string | null = null;
  if (!input.demo && selection.selectedAdAccountId) {
    const { data } = await createAdminClient().from('ad_accounts').select('timezone')
      .eq('business_id', input.businessId).eq('id', selection.selectedAdAccountId).maybeSingle();
    timezone = (data as { timezone: string | null } | null)?.timezone ?? null;
  }
  const today = accountToday(timezone ?? (input.demo ? 'America/New_York' : null)) ?? new Date().toISOString().slice(0, 10);
  const period = parseRecapPeriod(input.kind, input.key, today);
  const before = previousPeriod(period);
  const requestFor = (p: { from: string; to: string }) => resolveReportRequest(input.businessId, {
    date_from: p.from, date_to: p.to, group_by: 'day', ...(input.demo ? { demo: '1' } : {}),
  });
  const [query, prevQuery] = await Promise.all([requestFor(period), requestFor(before)]);
  if (!input.demo && query.adAccountIds.length === 0) return null;
  const build = (q: typeof query) => input.demo ? Promise.resolve(buildDemoReportPayload(q, input.organizationName)) : buildReportPayload(q);
  const [payload, previous, work] = await Promise.all([
    build(query),
    build(prevQuery).catch(() => null),
    input.demo ? Promise.resolve(DEMO_WORK(period.from)) : listSharedWork(input.businessId, period.from, period.to).catch((error) => {
      console.error('Recap work log unavailable', { code: (error as { code?: string })?.code });
      return [] as RecapWork[];
    }),
  ]);
  return toRecapView({ payload, previous, work, period, today });
}

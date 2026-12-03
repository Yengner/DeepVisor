import { Suspense } from 'react';
import { EmptyCampaignState } from '@/components/campaigns/EmptyStates';
import { resolveCurrentSelection } from '@/lib/server/actions/app/selection';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { createAdminClient } from '@/lib/server/supabase/admin';
import { getAdAccountSyncCoverage } from '@/lib/server/repositories/ad_accounts/syncState';
import { buildDemoReportPayload, getDemoReportFilterOptions } from '@/lib/server/reports/demo';
import { resolveReportRequest } from '@/lib/server/reports/request';
import { buildReportPayload, getReportFilterOptions } from '@/lib/server/repositories/reports/buildReportPayload';
import { ReportsClient } from '../components/ReportsClient';
import ReportsClientFallback from '../components/ReportClientFallback';

function isTruthySearchParam(value: string | string[] | undefined): boolean {
  if (!value) {
    return false;
  }

  const raw = Array.isArray(value) ? value[0] : value;
  return raw === '1' || raw === 'true' || raw === 'yes';
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { businessId, organizationName } = await getRequiredAppContext();
  const adminSupabase = createAdminClient();
  const { selectedPlatformId, selectedAdAccountId } = await resolveCurrentSelection(businessId);
  const params = await searchParams;
  const query = await resolveReportRequest(businessId, params);
  const demoRequested = isTruthySearchParam(params.demo);

  const liveResult = demoRequested
    ? null
    : await Promise.all([buildReportPayload(query), getReportFilterOptions(query)]);

  const livePayload = liveResult?.[0] ?? null;
  const liveFilterOptions = liveResult?.[1] ?? null;

  const hasData =
    (livePayload?.series.length ?? 0) > 0 ||
    (livePayload?.breakdown.rows.length ?? 0) > 0 ||
    (livePayload?.summary.spend ?? 0) > 0 ||
    (livePayload?.summary.impressions ?? 0) > 0;

  const shouldUseDemo = demoRequested;

  const payload = shouldUseDemo
    ? buildDemoReportPayload(query, organizationName)
    : livePayload;
  const filterOptions = shouldUseDemo ? getDemoReportFilterOptions() : liveFilterOptions;

  const coverageTargetAdAccountId = query.adAccountIds[0] ?? selectedAdAccountId ?? null;
  const coverageTargetPlatformIntegrationId =
    query.platformIntegrationId ?? selectedPlatformId ?? null;

  if (
    payload &&
    !shouldUseDemo &&
    coverageTargetAdAccountId &&
    coverageTargetPlatformIntegrationId &&
    filterOptions?.adAccounts.some(account => account.id === coverageTargetAdAccountId)
  ) {
    const syncCoverage = await getAdAccountSyncCoverage(adminSupabase, coverageTargetAdAccountId);

    payload.meta.syncCoverage = syncCoverage;
  }

  if (!payload || !filterOptions) {
    return <EmptyCampaignState type="platform" />;
  }

  if (!shouldUseDemo && !hasData && filterOptions.adAccounts.length === 0) {
    return <EmptyCampaignState type="platform" />;
  }

  return (
    <Suspense fallback={<ReportsClientFallback />}>
      <ReportsClient payload={payload} filterOptions={filterOptions} isDemo={shouldUseDemo} />
    </Suspense>
  );
}

import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { EmptyCampaignState } from '@/components/campaigns/EmptyStates';
import DesignSurface from '@/components/design/DesignSurface';
import Recap from '@/components/reports/recap/Recap';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { loadRecap } from '@/lib/server/reports/recap/load';
import { ReportScopeError } from '@/lib/server/reports/access';
import { detailsRedirect } from '@/lib/shared/reports/detailsRedirect';

export async function generateMetadata() {
  return { title: (await getTranslations('recap'))('title') };
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** The client recap: one finished week or month. The full workspace lives at /reports/details. */
export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const detailed = detailsRedirect(params);
  if (detailed) redirect(detailed);
  const { businessId, organizationName } = await getRequiredAppContext();
  const demo = ['1', 'true', 'yes'].includes(first(params.demo) ?? '');
  const kind = first(params.view) === 'month' ? 'month' : 'week';
  const view = await loadRecap({ businessId, organizationName, kind, key: first(params.period) ?? null, demo })
    .catch((error) => { if (error instanceof ReportScopeError) return null; throw error; });
  if (!view) return <EmptyCampaignState type="platform" />;
  return <DesignSurface><Recap view={view} demo={demo} /></DesignSurface>;
}

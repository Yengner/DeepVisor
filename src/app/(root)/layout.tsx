import { headers } from 'next/headers';
import InsightsPopup from '@/components/insights/InsightsView';
import { insightsEnabled } from '@/lib/server/insights/issues';
import { agencyEnabled } from '@/lib/server/agency/enabled';
import LifecyclePopup from '@/components/lifecycle/LifecycleView';
import { lifecycleEnabled } from '@/lib/server/lifecycle/service';
import AiAssistantDrawer from '@/components/layout/AiAssistantDrawer';
import { assistantEnabled } from '@/lib/server/intelligence/assistant/enabled';
import { loadAssistantAccount } from '@/lib/server/intelligence/assistant/account';
import AutomaticMetaSync from '@/components/integrations/AutomaticMetaSync';
import AccountSetupGate, { type AccountSetupState } from '@/components/integrations/AccountSetupGate';
import { loadOverviewSync } from '@/lib/server/dashboard/overview/load';
import AccountSignals from '@/components/integrations/AccountSignals';
import { loadSwitcher } from '@/lib/server/clients/switcher';
import { isManagedClient } from '@/lib/server/clients/operator';
import { loadBusinessTeam } from '@/lib/server/creatives/store';
import BusinessTabSync from '@/components/clients/BusinessTabSync';
import { ViewOnlyProvider } from '@/components/clients/ViewOnly';
import Topbar from '@/components/layout/topBar/TopBar';
import Sidebar from '@/components/layout/LeftSidebar';
import { getRequiredAppContext } from '@/lib/server/actions/app/context';
import { resolveCurrentSelection } from '@/lib/server/actions/app/selection';
import { getPlatformDetails } from '@/lib/server/repositories/platforms/getPlatformDetails';



function resolvePlatformTheme(value: string | null | undefined): 'default' | 'meta' | 'google' | 'tiktok' {
  switch (value) {
    case 'meta':
    case 'facebook':
      return 'meta';
    case 'google':
      return 'google';
    case 'tiktok':
      return 'tiktok';
    default:
      return 'default';
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { user, businessId, organizationName, role } = await getRequiredAppContext();
  // A client's view-only login: its own business, no background writes, no management tools.
  const viewOnly = role === 'viewer';
  const selection = await resolveCurrentSelection(businessId);
  const selectedPlatform = selection.selectedPlatformId
    ? await getPlatformDetails(selection.selectedPlatformId, businessId)
    : null;
  const platformTheme = resolvePlatformTheme(selectedPlatform?.vendorKey);
  const showInsightsPreview = process.env.NODE_ENV === 'development'
    && (await headers()).get('host') === 'localhost:3000';
  const hasInsights = insightsEnabled();

  // Business-scoped and cached for the request; a failed read leaves pages open rather than blocking them.
  const sync = selection.selectedAdAccountId ? await loadOverviewSync(businessId, selection.selectedAdAccountId) : null;
  const accountSetup: AccountSetupState | null = sync?.data && !sync.data.firstFullSyncCompleted
    ? { pending: true, jobId: sync.data.activeJobId ?? null, status: sync.data.activeJobStatus ?? null }
    : null;

  const switcher = await loadSwitcher(user.id).catch(() => null);
  // "Your team" belongs to client businesses (their owner, and the operator looking at one), and only
  // once a creative is assigned: otherwise the page has nothing to show.
  const showTeam = (viewOnly || await isManagedClient(businessId).catch(() => false))
    && await loadBusinessTeam(businessId, { ownerView: true }).then((result) => result.team.length > 0).catch(() => false);
  const showAssistant = assistantEnabled() && !viewOnly;
  const assistant = !showAssistant ? null : await loadAssistantAccount({ businessId, adAccountId: selection.selectedAdAccountId }).catch(() => null);
  return (
    <ViewOnlyProvider viewOnly={viewOnly} showTeam={showTeam}>
    <div className="app-platform-shell h-dvh flex flex-col" data-platform-theme={platformTheme}>
      <BusinessTabSync businessId={businessId} />
      <header className="app-platform-header w-full z-50 flex-shrink-0">
        <Topbar user={user} businessId={businessId} workspaceName={organizationName} />
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar showInsightsPreview={showInsightsPreview && !viewOnly} showAgency={agencyEnabled() && !viewOnly} showClients={Boolean(switcher?.isOperator)} />

        <AiAssistantDrawer key={selection.selectedAdAccountId} payload={assistant} enabled={showAssistant}><main className="app-platform-main relative min-h-0 min-w-0 mx-auto flex-1 space-y-5 overflow-y-auto pb-[calc(9rem+env(safe-area-inset-bottom))] pl-0 pr-0 pt-3 md:space-y-6 md:pb-24 md:pl-[3.75rem] md:pr-3 md:pt-4">
          <div className="app-status-region">
            {!viewOnly && <AutomaticMetaSync key={`sync:${selection.selectedAdAccountId}`} accountId={selection.selectedAdAccountId} />}
            <AccountSignals key={`signals:${selection.selectedAdAccountId}`} accountId={selection.selectedAdAccountId} enabled={process.env.DEEPVISOR_META_WEBHOOKS === 'true'} />
            {viewOnly ? null : hasInsights ? <InsightsPopup key={`insights:${selection.selectedAdAccountId}`} accountId={selection.selectedAdAccountId} /> : lifecycleEnabled() && <LifecyclePopup key={`lifecycle:${selection.selectedAdAccountId}`} accountId={selection.selectedAdAccountId} />}
          </div>
          <AccountSetupGate key={`account-setup:${selection.selectedAdAccountId}`} state={accountSetup}>{children}</AccountSetupGate>
        </main></AiAssistantDrawer>
      </div>
    </div>
    </ViewOnlyProvider>
  );
}

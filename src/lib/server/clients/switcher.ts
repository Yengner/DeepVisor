import 'server-only';
import { cache } from 'react';
import { listUserBusinesses } from '@/lib/server/actions/business/context';
import { createAdminClient } from '@/lib/server/supabase/admin';
import { clientsDb, getOperator } from './operator';

/** What the switcher needs: the user's own memberships, by business name. */
export const loadSwitcher = cache(async (userId: string) => {
  const memberships = await listUserBusinesses(userId);
  const [operator, profiles] = await Promise.all([
    getOperator(userId),
    createAdminClient().from('business_profiles').select('id,business_name').in('id', memberships.map((business) => business.businessId)),
  ]);
  if (profiles.error) throw profiles.error;
  const names = new Map(profiles.data.map((row) => [row.id, row.business_name]));
  // Archived clients are out of sight until restored.
  const archived = operator ? await clientsDb().from('client_engagements').select('business_id')
    .eq('operator_organization_id', operator.organizationId).not('ended_at', 'is', null) : null;
  if (archived?.error) throw archived.error;
  const hidden = new Set<string>((archived?.data ?? []).map((row: { business_id: string }) => row.business_id));
  return {
    isOperator: Boolean(operator),
    businesses: memberships.filter((business) => !hidden.has(business.businessId)).map((business) => ({ id: business.businessId, name: names.get(business.businessId) ?? business.organizationName })),
  };
});

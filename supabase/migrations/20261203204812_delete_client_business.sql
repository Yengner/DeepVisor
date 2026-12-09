-- Permanently removes one client business an operator manages: its data, its workspace and the
-- viewers' access. It never touches Meta or the operator's own business and ad accounts.
-- Same cleanup order as cleanup_deleted_user(), for a single business instead of a whole user.
create or replace function public.delete_client_business(p_user uuid, p_business uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare operator_org uuid; org_id uuid; organizer_rows bigint;
begin
  select m.organization_id into operator_org from public.organization_memberships m
    join public.operator_workspaces o on o.organization_id = m.organization_id
    where m.user_id = p_user and m.role = 'owner' order by m.created_at, m.id limit 1;
  if operator_org is null then raise exception 'CLIENT_NOT_OPERATOR' using errcode = '42501'; end if;

  -- Only a client this operator manages (active or archived), never their own business.
  select b.organization_id into org_id from public.business_profiles b
    join public.client_engagements e on e.business_id = b.id
    where b.id = p_business and e.operator_organization_id = operator_org;
  if org_id is null then raise exception 'CLIENT_NOT_FOUND' using errcode = '42501'; end if;
  if (select count(*) from public.business_profiles where organization_id = org_id) <> 1 then
    raise exception 'CLIENT_SHARED_ORGANIZATION' using errcode = '23503';
  end if;
  if exists(select 1 from public.account_sync_jobs j where j.business_id = p_business and j.status = 'running') then
    raise exception 'CLIENT_BUSY' using errcode = '55006';
  end if;

  perform set_config('deepvisor.account_deletion', 'on', true);
  -- This business's own credential references; secrets another business shares survive.
  delete from vault.secrets s where exists(
    select 1 from public.platform_integrations i where i.business_id = p_business
      and (i.access_token_secret_id = s.id::text or i.refresh_token_secret_id = s.id)
  ) and not exists(
    select 1 from public.platform_integrations i where i.business_id <> p_business
      and (i.access_token_secret_id = s.id::text or i.refresh_token_secret_id = s.id)
  );
  delete from public.ad_lifecycle_briefs x using public.ad_lifecycle_events e
    where x.event_id = e.id and e.business_id = p_business;
  delete from public.ad_lifecycle_acknowledgements x using public.ad_lifecycle_events e
    where x.event_id = e.id and e.business_id = p_business;
  delete from public.ad_lifecycle_events where business_id = p_business;
  delete from public.ad_lifecycle_observations where business_id = p_business;
  delete from public.insight_receipts x using public.insight_presentations p
    where x.presentation_id = p.id and p.business_id = p_business;
  with events as (delete from public.organization_rename_events where business_id = p_business returning 1),
    runs as (delete from public.organization_rename_runs where business_id = p_business returning 1),
    approvals as (delete from public.organization_rename_approvals where business_id = p_business returning 1),
    previews as (delete from public.organization_rename_previews where business_id = p_business returning 1),
    versions as (delete from public.account_organization_versions where business_id = p_business returning 1),
    simulation as (delete from public.organization_rename_simulation where business_id = p_business returning 1)
  select (select count(*) from events) + (select count(*) from runs) + (select count(*) from approvals)
    + (select count(*) from previews) + (select count(*) from versions) + (select count(*) from simulation)
    into organizer_rows;
  delete from ai.review_execution_claims where business_id = p_business;
  delete from ai.action_outcomes where business_id = p_business;
  delete from ai.limited_auto_evaluations where business_id = p_business;
  delete from ai.shadow_evaluation_jobs where business_id = p_business;
  delete from ai.executed_actions where business_id = p_business;
  delete from ai.action_proposals where business_id = p_business;
  delete from ai.decision_runs where business_id = p_business;
  delete from ai.feature_snapshots where business_id = p_business;
  delete from ai.autonomy_policies where business_id = p_business;
  delete from public.account_sync_jobs where business_id = p_business;
  delete from public.oauth_states where business_id = p_business;
  perform public.delete_workspace_scoped_rows(p_business);
  delete from public.organizations where id = org_id;
  perform set_config('deepvisor.account_deletion', '', true);
end $$;
revoke all on function public.delete_client_business(uuid, uuid) from public, anon, authenticated;
grant execute on function public.delete_client_business(uuid, uuid) to service_role;

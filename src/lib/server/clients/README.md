# Client businesses

One operator manages many businesses. Each client is an ordinary organization and business;
the operator is its owner through a membership marked `kind = 'managed'`.

- **Active business:** `active_business_id` cookie, accepted only when it matches a membership
  (`actions/business/context.ts`, read every request). Switching reloads the page; other tabs reload
  through `components/clients/BusinessTabSync.tsx`. That tab reload runs in the browser: server
  routes authorize the active business, they don't receive the business a form was opened in.
- **Operator:** an owner of a workspace listed in `operator_workspaces`. Rows are added by hand
  with the service role. `operator_workspaces`, `client_engagements` (service level, fee, paid
  through) and `client_ad_accounts` have no browser access.
- **Linked accounts:** `client_ad_accounts` records which ad account is a client's. Only an account
  saved on the operator's own connection can be linked, and an account belongs to one client.
- **Client sync (`sharedSync.ts`):** the client gets its own `platform_integrations` row, marked
  `integration_details.shared_from_business_id`, holding the **same Vault secret id** as the
  operator's connection (the token is not read or copied), and an `ad_accounts` row for the linked
  account only. The normal sync, freshness and dashboard paths then apply. One account syncs per
  client; "Sync now" on Business details switches or retries. Rows are written with the service role.
- **Limits on a borrowed connection** (`shared/integrations/sharedConnection.ts`): the operator's
  login sees more than the client's account, so Facebook Pages are refused, WhatsApp detection reads
  only the account's own ads, and live execution is refused (`SHARED_CONNECTION_READ_ONLY`). A client
  can't start Meta sign-in (`isManagedClient`), use Connections or call account selection. Any new
  code that reads user-wide Meta data or writes to Meta must check `sharedFromBusiness`.
- **Lifecycle:** unlinking the synced account stops it first. The operator's Disconnect and "Delete
  Meta data" call `stopSharedConnections` before their own, otherwise the token would survive.
  Signing in again calls `refreshSharedConnections`; after a disconnect, use "Sync this account".
  Stopping keeps the client's saved data. Meta's deletion callback matches client rows by
  `meta_user_id`. A deployment without this code does not stop client rows on disconnect.
- **Meta access:** reading other advertisers' accounts needs access the app has not been granted
  (see the Meta app's access level before adding clients). A successful read is not permission.
- **All businesses (`/clients`):** `load.ts` reads saved data only. Ordering and ad schedules are
  pure rules in `shared/clients/model.ts`; delivery comes from `deliveryStatuses`. Unsynced,
  stale or unreadable data is never shown as healthy.
- **Deletion:** the sole owner of an operator workspace with active clients can't delete their
  account (`ACCOUNT_DELETE_ACTIVE_CLIENTS`), which would otherwise delete those businesses.

- **Login health:** client connections borrow the operator's login, so one broken login stops them
  all. The daily check (`integrations/connectionHealth.ts`) checks only the operator's own
  connection, marks it and every borrowing client `needs_reauth` when Meta rejects it, and sends
  one alert naming how many clients stopped. All businesses shows the login's state at the top and
  "the last refresh failed" on a card whose newest refresh failed.
- **Scheduled refresh:** once the cron job in `supabase/cron/automatic_meta_refresh.sql` is on,
  client accounts refresh every 2 hours like any connected account.

- **Client logins (view only):** on Business details, "Client access" makes a one-time link for an
  email (`invites.ts`, table `client_invites`, only a SHA-256 of the token is stored, 7 days). The
  operator sends it from their own phone or email (Copy, Share, Text it, Email it); DeepVisor sends
  nothing. Opening `/invite/<token>` only shows a confirm page, so chat-app link previews can't use
  it; "Open my page" (`inviteActions.ts`, a same-origin server action) creates or reuses the login,
  runs `redeem_client_invite` (atomic: unused, not cancelled, not expired; refuses an email that
  already owns a workspace), and signs in with a one-time magic-link token. The person becomes a
  `viewer` of that business only, then `/welcome` offers Google (Supabase manual linking, enabled
  in the dashboard) so they can sign in later without a link. "Remove" ends access.
- **What a viewer can do:** read pages only. The request proxy refuses every session API write from
  a viewer-only login except its own notification, seen, saved-view and report-email state
  (`shared/business/viewerGuard.ts`, deny by default, so new routes are covered), and redirects
  management pages (Connections, All businesses, Quick ad, drafts…) to the overview. Server actions
  that change business data require an owner or admin (`requireManagerContext` or an explicit role
  check). Screens hide actions through `components/clients/ViewOnly.tsx`; that is cosmetic, never
  the protection. Background refresh, the assistant and popups don't run for viewers.

- **Creatives** (`server/creatives`, tables `creatives`, `creative_assignments`, `creative_work_logs`,
  server-only): the operator's filmers, photographers, editors and ad people. `/creatives` lists
  them with contact details; `/creatives/<id>` edits the profile, assigns businesses and shows all
  their work. Business details has a **Creative team** section to assign people and log work (what,
  when, who, optional https link). Assigning and unassigning are logged automatically and private.
  Every query is scoped to the operator's workspace; actions accept only businesses the operator owns.
- **Your team** (`/team`): what the business owner sees on a client business: each creative's
  name, role and photo, and work entries marked "Show to the business owner". Phone, email, rate,
  private notes and private entries never load there. Creatives have no login (by design for now).

- **Books** (`server/books`, table `ledger_entries`, server-only): money in from businesses and out
  to creatives or expenses, each `due` or `paid` (with day and method). `/books` shows a month
  (counted on the payment day), every amount still owed regardless of month, and the monthly fees
  agreed in each engagement. Business details and each creative's page show their own payments.
  Logging work with "Pay them" adds a `due` creative-pay entry linked to that job. Rules and totals
  are pure in `shared/books/model.ts`. Actions accept only the operator's own businesses, creatives
  and jobs. The fee form's "We make their content" is the existing `content_addon` flag.
- **Navigation:** operators see an **Admin** group (All businesses, Creatives, Books) above **This
  business** (what the business's owner sees). Owners and view-only clients see only the second.

Not built: ending or transferring a client, team logins, creative logins.
Migrations: `supabase/migrations/20261126033445_client_businesses.sql` (applied 2026-11-25) and
`20261201130214_client_access_and_contact.sql` (client links and the landing contact form, applied 2026-12-01),
`20261201234151_creatives.sql` (applied 2026-12-01) and `20261202003151_bookkeeping.sql` (applied 2026-12-02). On a
database without it, or without an `operator_workspaces` row, the feature stays hidden.

# DeepVisor architecture

DeepVisor is a Next.js App Router application with Supabase persistence/authentication,
Meta ingestion, account intelligence and separately authorized advertising actions.
This document describes the checked-in implementation. It does not assert that a
provider, worker schedule or execution gate is deployed or enabled.

## Responsibilities and dependency direction

```mermaid
flowchart TD
  UI[React presentation] --> APP[Routes and server actions]
  APP --> SVC[Application workflows]
  SVC --> DOMAIN[Features, naming rules, decision contracts and policy]
  SVC --> INFRA[Repositories and external adapters]
  INFRA --> EXT[Supabase, Meta and inference providers]
  DOMAIN --> SHARED[Stable contracts and pure calculations]
  UI --> SHARED
```

These are logical responsibilities, not five new top-level directories. Existing
feature cohesion is retained:

| Responsibility | Implementation and boundary |
| --- | --- |
| Presentation | `src/app` pages/layouts and `src/components`; browser state/hooks in `lib/client`. Server Components may compose authorized loaders; Client Components receive DTOs or call routes/server actions. |
| Application | `app/api`, route-local actions, `lib/server/actions`, and domain `service.ts`/`load.ts` modules. Resolve authentication, validate scope, sequence work and shape responses. |
| Domain | `server/features`, `decisions/policy`, decision validation/contracts, `shared/campaigns`, `shared/performance`, `modules/reports/shared`. Calculations do not own credentials or fetch data. |
| Infrastructure | Supabase clients/repositories, `integrations/adapters`, `sync/meta`, Jev provider and `advertising` adapters. Persistence implements business-scoped operations and durable claims. |
| Shared | Browser-safe contracts, domain calculations and genuinely reusable formatting. Generated DB bindings are transport types, not the product domain model. |

Dependencies should point toward contracts/calculations. A server repository must
not import UI; shared domain logic must not import server workflows. Use explicit
type-only imports for cross-layer DTOs. Persistence lives in `server/repositories`
and domain-owned repositories; import the declaring module. See the
[map](CODEBASE_MAP.md).

## Feature modules

Backend code is moving into `src/modules/<name>`, one feature at a time. `reports` is
the first; everything else is still in `src/lib`. Pages, API routes and components stay
in `src/app` and `src/components`.

| Path in a module | Contents | Who may import it |
| --- | --- | --- |
| `server.ts` | Named exports for other server code | Any server code |
| `shared.ts` | Named exports that are safe in a browser | Anyone, including Client Components |
| `pdf.ts` (reports only) | PDF rendering; loads `@react-pdf/renderer` | `src/app/api` only |
| `server/` | Requests, exports, workflows | Files in the same module |
| `data/` | Database reads and writes | Files in the same module |
| `shared/` | Pure rules, types and fixtures | Files in the same module |

Keep the entry files to explicit named exports, never `export *`. Code that several
features use belongs in `src/lib/shared` (`time`, `performance`), which must not import
a module. Tests may import module internals. `scripts/architecture/check.mjs` enforces
these boundaries for non-test files in `src`.

## Identity, authorization and configuration

[`src/proxy.ts`](../src/proxy.ts) refreshes/validates sessions on matched page paths.
It excludes API routes: each handler must authorize independently.
[`getRequiredAppContext`](../src/lib/server/actions/app/context.ts) resolves the
authenticated user, organization membership, business, role and onboarding state.
[`business/context.ts`](../src/lib/server/actions/business/context.ts) uses the
`ensure_onboarding_workspace` RPC when needed; successful business context is cached
per user for 30 seconds. [`resolveCurrentSelection`](../src/lib/server/actions/app/selection.ts)
validates selected integration/account cookies against business-owned records.

The cookie-bound [`server.ts`](../src/lib/server/supabase/server.ts) client and
[`browser.ts`](../src/lib/client/supabase/browser.ts) client use session/RLS access.
[`admin.ts`](../src/lib/server/supabase/admin.ts) is server-only and bypasses RLS;
its callers must establish business/account authorization and filter reads/writes.
Never treat browser-supplied IDs as authorization. Owner/admin review and execution
checks are stronger than member read access and must remain at mutation boundaries.

Environment configuration stays at server adapters/entry points. Meta tokens are
resolved through the existing integration/Vault path. Jev, OpenAI, service-role and
internal worker credentials must never be `NEXT_PUBLIC_*`, included in DTOs, or logged.
There is no single global configuration object; keep new configuration owned by its
integration and validate before side effects.

## Data model and lineage

See the [domain ERDs](DATABASE_RELATIONSHIPS.md) for physical keys, logical references
and cardinality, and the [container view and infrastructure evidence](SYSTEM_DIAGRAM.md).

The [generated bindings](../src/lib/shared/types/supabase.ts) cover `public`, `ai`
and `intelligence`. The [migration directory](../supabase/migrations) records
incremental changes and security constraints, but does not contain a complete
bootstrap schema.

| Model | Role |
| --- | --- |
| `organizations`, `organization_memberships`, `business_profiles` | Tenant identity, role and business/onboarding preferences. |
| `platforms`, `platform_integrations`, `ad_accounts`, `oauth_states` | Provider catalog, business connection, internal/external account identity, one-time OAuth state. |
| `ad_account_sync_state`, `account_sync_jobs` | Coverage, durable queued/running/completed work and recovery state. |
| `ad_entities`, `ad_creatives` | Unified campaign → ad set → ad hierarchy and recognizable media. External Meta IDs differ from internal UUIDs. |
| `ad_entity_performance_*`, `ad_account_performance_*` | Normalized daily/hourly/monthly/summary observations; preserve account timezone, currency, entity level and missingness. |
| `campaign_dims`, `adset_dims`, `ad_dims` and legacy performance names | Compatibility views over unified storage in the inspected development schema; repository writers delegate to normalized tables. They are not separate physical stores. |
| `ai.business_assessments`, intelligence findings/signals and report records; `calendar_queue_*` | Legacy digests and findings, no longer written by sync; notifications. Calendar tables are preserved with no application code. |
| `ai.feature_snapshots` → `decision_runs` → `action_proposals` → `executed_actions` → `action_outcomes` | Versioned evidence, provider result, proposed intent, execution audit and observational measurements. |
| `ai.autonomy_policies`, evaluation jobs, execution claims/controls | Independent policy configuration, inference deduplication and durable execution exclusion. |
| `account_organization_baselines`, `account_organization_versions`, `organization_rename_*` | Preserved history from the retired Organizer. No application code reads or writes it. |

Decision records use composite business/parent relationships; RLS allows scoped
reads while privileged writes/RPCs are reserved for trusted services. The preserved
Organizer history stays immutable. Do not infer delete behavior
across all tables: rename audit constraints intentionally restrict cascading deletion.

Missing data is not zero or healthy. An active delivery chain differs from historical
spend. Aggregate ratios from totals; don't claim summed daily reach is unique
multi-day reach. Feature V1 explicitly retains its `summed_daily_reach` frequency
basis. Outcomes are observations, not proven causal impact.

## Systems and external services

- **Meta ingestion:** OAuth/account discovery in `integrations`; queue orchestration
  and reads in `sync`; persistence in repositories. The gated signed webhook receiver
  adds `events:v2` status-read demand to the same queue; it does not supply metrics
  or authorize advertising writes. Private Realtime hints trigger authorized saved-data
  reads. See [webhook flow](FLOWS.md#webhook-triggered-status-reads-and-refresh) and
  the [webhook contract](https://github.com/Yengner/DeepVisor/blob/e9bf2cd1bcc441a3b2ea9ad5c4cb3b5909640b02/src/lib/server/webhooks/README.md). Edge functions forward authenticated cron requests to the app.
- **Account intelligence:** the assessment, signal and trend engines in `intelligence`
  are kept for reuse; sync no longer runs them. The calendar was removed. See its
  [README](../src/lib/server/intelligence/README.md).
- **Feature/decision/policy:** `buildFeatureSnapshot` computes versioned facts;
  `DecisionEngine` persists and validates provider-neutral results; `PolicyEngine`
  deterministically returns HOLD/BLOCK/SHADOW_ONLY/REQUIRE_APPROVAL/ALLOW_EXECUTION
  according to mode and evidence. The engine itself neither proposes nor executes.
- **Jev:** `JevDecisionProvider` implements the pinned System One choice contract,
  with identity validation, redacted audit and bounded read/inference retries.
  Provider failure is a failed run, never a fabricated HOLD or LLM fallback.
- **Advertising:** Review and separately gated Limited Auto reuse the execution
  layer. Durable claim → policy/state revalidation → checkpoint → one write → readback.
  An uncertain write retains its claim; no automatic replay/rollback.
- **Other integrations:** media/storage, map and presentation libraries; their
  presence does not establish a second advertising platform adapter.

## Safety and operational references

Read these before changing the corresponding workflow; they own detailed gate and
reconciliation contracts:

- [Integration and sync](../src/lib/server/integrations/README.md)
- [Feature semantics](../src/lib/server/features/README.md)
- [Decisions/Jev](../src/lib/server/decisions/README.md) and [PolicyEngine](../src/lib/server/decisions/policy/README.md)
- [Shadow](../src/lib/server/decisions/shadow/README.md), [Review execution](../src/lib/server/advertising/README.md), [Limited Auto](../src/lib/server/advertising/LIMITED_AUTO.md)
- [Outcomes](../src/lib/server/decisions/outcomes/README.md)
- [Retired Organizer: preserved tables](../src/lib/server/organizer/README.md)

For source-level entry points and sequence diagrams, use [Flows](FLOWS.md).
For known exceptions and deferred work, use the [audit](ARCHITECTURE_AUDIT.md).

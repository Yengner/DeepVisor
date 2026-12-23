# Client recaps

`/reports` is a weekly or monthly recap for the business owner; the full workspace is `/reports/details`
(`/reports` redirects old filtered links there, see `src/modules/reports/shared/detailsRedirect.ts`).

- **Periods** (`src/modules/reports/shared/recap.ts`): only finished Monday–Sunday weeks and calendar months. A week's key is its Monday, a month's is `YYYY-MM`.
- **Loader** (`load.ts`): reuses `buildReportPayload` for the period and the one before it, plus shared work-log entries (`listSharedWork`). Private entries never reach a recap.
- **Model** (`src/modules/reports/shared/recapModel.ts`): `toRecapView` is pure. Unobserved days are `null`, not zero; a comparison only exists when both periods have complete coverage and the earlier one had spend.
- **PDF** (`pdf/`, `/api/reports/recap`): client name as the title, DeepVisor logo and name top-right. The logo is embedded (`pdf/logo.ts`); ad pictures are fetched with a timeout and fall back to a plain tile.
- **Not built yet**: sending recaps by email or text (the `report_subscriptions` setting exists but nothing sends), and a typed "What's next" note.

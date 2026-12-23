# server/intelligence

Older account intelligence. **No sync, schedule or page load runs its engines**
(stopped November 2026). The owner chose to **keep** the assessment, signal and trend
engines for future use.

Dead-code tools will report most of them as unused. That is expected: **do not delete
them without asking the owner**, and do not wire them back into sync without that
decision.

The current pipeline is elsewhere: `features` → `decisions` → policy → `advertising`,
with `insights`, `lifecycle` and `dashboard/insights` for what owners see.

## Active

| Path | Used by |
| --- | --- |
| `assistant/` | Ask DeepVisor (behind `DEEPVISOR_ASSISTANT`) |
| `repositories/notifications.ts` | bell and Notifications page reads; trend engine writes |
| `repositories/notificationPreferences.ts` (and `src/modules/reports/data/reportSubscriptions.ts`) | alert settings, hidden (`ALERT_PREFERENCES_AVAILABLE`) |
| `repositories/trendFindings.ts` | stored trend findings. Decisions, Reports and the assistant stop reading it while `STORED_FINDINGS_AVAILABLE` is off |

## Removed engines

The assessment, signal and trend engines and `getAdAccountPerformance.ts` were removed in
December 2026; git history has the code. Their database tables and migrations are unchanged.
Nothing in the app now writes assessments, signals or trend findings.

## Calendar (deleted)

The calendar, campaign review reports and archived report pages were removed in
November 2026; their old links redirect. Git history has the code. Preserved and
untouched: the `calendar_queue_*` tables and database functions, the paused cron job
(migration `20261119211138`), and the private `report-archive-pdfs` storage bucket.
The `process_calendar_queue` Edge Function may still be deployed although its source
is gone; the route it forwarded to no longer exists.

/** What browser code may import from reports. Everything here is pure: no I/O and no server code. */
export { advertisingGroups, advertisingMetricValue, reportDrilldownHref, sortAdvertising } from './shared/advertising';
export { comparisonBaseTotals, type ComparisonBasis } from './shared/comparison';
export { detailsRedirect } from './shared/detailsRedirect';
export { reportExportUrl } from './shared/exportLinks';
export { filterFindings, findingEvidence } from './shared/findings';
export { busiestHour, MIN_HOUR_OBSERVATIONS, snapshotShares, topAdvertising, type SnapshotHighlight } from './shared/highlights';
export { buildPerformanceChart, type PerformancePoint } from './shared/performance';
export type { RecapKind } from './shared/recap';
export type { RecapAd, RecapView } from './shared/recapModel';
export { buildReportUrl, type ReportUrlScope } from './shared/reportUrl';
export { MAX_VIEW_NAME, normalizeSavedViewName, normalizeSavedViewQuery, savedViewRangeLabel } from './shared/savedViews';
export type {
  ReportBreakdownRow, ReportCoverage, ReportFilterOptions, ReportMetricKey, ReportMetricTotals,
  ReportPayload, ReportQueryInput, ReportSurfaceContext,
} from './shared/types';

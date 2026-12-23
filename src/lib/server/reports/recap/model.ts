import { metricDirection, reportMetricDelta, reportMetricValue } from '@/lib/shared/performance/reportMetrics';
import { nextPeriod, previousPeriod, settling, type RecapPeriod } from '@/lib/shared/reports/recap';
import { shiftReportDay } from '@/lib/shared/time/days';
import type { ReportBreakdownRow, ReportMetricTotals, ReportPayload } from '@/lib/server/reports/types';

export type RecapWork = { day: string; who: string | null; photoUrl: string | null; summary: string; linkUrl: string | null };
export type RecapAd = {
  id: string; name: string; campaign: string | null; preview: ReportBreakdownRow['creativePreview'];
  spend: number | null; results: number | null; costPerResult: number | null; hrefQuery: string;
};
export type RecapChange = { previous: number | null; delta: number | null; direction: 'favorable' | 'unfavorable' | 'neutral' };
export type RecapView = {
  businessName: string; period: RecapPeriod; prevKey: string; nextKey: string | null;
  currency: string | null; timezone: string | null; settling: boolean; empty: boolean;
  totals: { spend: number | null; results: number | null; leads: number | null; messages: number | null; calls: number | null; costPerResult: number | null; clicks: number | null; impressions: number | null; ctr: number | null };
  comparison: { results: RecapChange; costPerResult: RecapChange; spend: RecapChange } | null;
  days: Array<{ day: string; results: number | null; spend: number | null; costPerResult: number | null; clicks: number | null; impressions: number | null }>;
  topAds: RecapAd[]; campaigns: Array<{ id: string; name: string; spend: number | null; results: number | null; costPerResult: number | null; ctr: number | null }>;
  work: RecapWork[];
};

const num = (totals: ReportMetricTotals, key: Parameters<typeof reportMetricValue>[1]) => reportMetricValue(totals, key);
const change = (cur: ReportMetricTotals, prev: ReportMetricTotals, key: 'conversion' | 'costPerResult' | 'spend'): RecapChange => {
  const delta = reportMetricDelta(cur, prev, key);
  return { previous: num(prev, key), delta, direction: metricDirection(key, delta) };
};

/** Builds the small, serializable view of one finished period. Missing numbers stay null, never 0. */
export function toRecapView(input: {
  payload: ReportPayload; previous: ReportPayload | null; work: RecapWork[]; period: RecapPeriod; today: string;
}): RecapView {
  const { payload, previous, work, period, today } = input;
  const s = payload.summary;
  const comparable = previous !== null && previous.meta.coverage?.state === 'available' && payload.meta.coverage?.state === 'available'
    && previous.summary.spend > 0;
  const byDay = new Map(payload.series.map((p) => [p.startDate, p]));
  const days: RecapView['days'] = [];
  for (let day = period.from; day <= period.to; day = shiftReportDay(day, 1)) {
    const p = byDay.get(day);
    days.push({
      day,
      results: p ? num(p, 'conversion') : null, spend: p ? num(p, 'spend') : null, costPerResult: p ? num(p, 'costPerResult') : null,
      clicks: p ? num(p, 'clicks') : null, impressions: p ? num(p, 'impressions') : null,
    });
  }
  const query = `date_from=${period.from}&date_to=${period.to}`;
  const ranked = (rows: ReportBreakdownRow[]) => rows.filter((r) => r.spend > 0)
    .sort((a, b) => (b.conversion - a.conversion) || (b.spend - a.spend));
  const topAds = ranked(payload.ranking.topAdAccountAds).slice(0, 5).map((ad): RecapAd => ({
    id: ad.id, name: ad.name, campaign: ad.secondaryContext ?? ad.primaryContext, preview: ad.creativePreview ?? null,
    spend: num(ad, 'spend'), results: num(ad, 'conversion'), costPerResult: num(ad, 'costPerResult'),
    hrefQuery: `ad_id=${encodeURIComponent(ad.id)}&${query}`,
  }));
  const campaignRows = payload.ranking.topAdAccountCampaigns.length ? payload.ranking.topAdAccountCampaigns : payload.breakdown.rows;
  const campaigns = campaignRows.filter((r) => r.spend > 0).sort((a, b) => b.spend - a.spend).slice(0, 10)
    .map((c) => ({ id: c.id, name: c.name, spend: num(c, 'spend'), results: num(c, 'conversion'), costPerResult: num(c, 'costPerResult'), ctr: num(c, 'ctr') }));
  const spend = num(s, 'spend');
  return {
    businessName: payload.meta.businessName, period, prevKey: previousPeriod(period).key, nextKey: nextPeriod(period, today)?.key ?? null,
    currency: payload.meta.currencyCode, timezone: payload.meta.timezone ?? null, settling: settling(period, today),
    empty: !(spend && spend > 0) && !(s.impressions > 0),
    totals: {
      spend, results: num(s, 'conversion'), leads: num(s, 'leads'), messages: num(s, 'messages'), calls: num(s, 'calls'),
      costPerResult: num(s, 'costPerResult'), clicks: num(s, 'clicks'), impressions: num(s, 'impressions'), ctr: num(s, 'ctr'),
    },
    comparison: comparable && previous
      ? { results: change(s, previous.summary, 'conversion'), costPerResult: change(s, previous.summary, 'costPerResult'), spend: change(s, previous.summary, 'spend') }
      : null,
    days, topAds, campaigns, work,
  };
}

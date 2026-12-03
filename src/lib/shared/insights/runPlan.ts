import type { LifecycleBrief } from '@/lib/shared/lifecycle/types';
import { accountToday } from '@/lib/shared/reports/dates';

export type RunPlan = {
  dailyBudget: number;
  /** Days from the update's day through the last day, counting both. Null when no end date is set. */
  days: number | null;
  endsOn: string | null;
  /** Daily budget times those days: what it can spend, not a guarantee. Null without an end date. */
  spend: number | null;
  /** The account's own historical efficiency applied to that spend. Null when no supported projection exists. */
  results: { mid: number; low: number; high: number } | null;
};

/**
 * What an ad that just went live (or came back) is set up to do: how long it runs, what it can spend and
 * roughly what that returns. Built only from saved facts (daily budget, end dates, the brief's own
 * projection); anything missing stays null instead of being guessed. Works on briefs saved before this existed.
 */
export function runPlan(brief: LifecycleBrief): RunPlan | null {
  const config = brief.configuration;
  if (!config || config.dailyBudget === null || config.dailyBudget <= 0) return null;
  const today = accountToday(brief.timezone, new Date(brief.observedAt));
  const ends = brief.affected.map((entity) => (entity.end ? Date.parse(entity.end) : NaN)).filter(Number.isFinite);
  const last = ends.length ? new Date(Math.max(...ends)) : null;
  const endsOn = last ? accountToday(brief.timezone, last) : null;
  if (!today || !endsOn || endsOn < today) return { dailyBudget: config.dailyBudget, days: null, endsOn: null, spend: null, results: null };
  const days = Math.floor((Date.parse(endsOn) - Date.parse(today)) / 86_400_000) + 1;
  const spend = config.dailyBudget * days;
  const scale = config.planned && config.planned > 0 ? spend / config.planned : null;
  const projection = config.projection;
  return {
    dailyBudget: config.dailyBudget, days, endsOn, spend,
    results: projection && scale ? { mid: projection.results * scale, low: projection.low * scale, high: projection.high * scale } : null,
  };
}

"use client";
import { useMemo, useState } from "react";
import {
  Line,
  LineChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ControlPerformance } from "@/lib/server/dashboard/overview/controlModel";
import type { PeriodContext } from "@/lib/server/dashboard/insights/compare";
import type { ChartMarker } from "@/lib/server/dashboard/overview/markers";
import Link from "next/link";
import { Menu, UnstyledButton } from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";
import { metricValue } from "./ControlMetrics";
import classes from "./ControlCenter.module.css";
import { chartCeiling, chartTicks } from "./chartScale";
import { useLocale, useTranslations } from "next-intl";

type Row = { x: string; current: number | null; previous: number | null; live: boolean };
/**
 * Results, Spend and CTR are the tabs. Cost per result is not charted: with a few results a day it
 * is undefined or swings wildly, and the KPI card already shows it. "More" offers only metrics that
 * chart cleanly and exist in saved data (no reach or link clicks, which are not saved by day).
 */
type ChartKey = "results" | "spend" | "ctr" | "impressions" | "clicks" | "cpm";
const TABS: ChartKey[] = ["results", "spend", "ctr"];
const MORE: ChartKey[] = ["impressions", "clicks", "cpm"];
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "AM" : "PM"}`;

export default function ControlTrend({
  view,
  markers = [],
}: {
  view: ControlPerformance & { context?: PeriodContext };
  markers?: ChartMarker[];
}) {
  const [metric, setMetric] = useState<ChartKey>("results");
  const t = useTranslations();
  const locale = useLocale();
  const kind = view.result?.kind ?? "results";
  const labels: Record<ChartKey, string> = {
    results: t(`results.${kind}.metric`), spend: t("metrics.spend"), ctr: t("metrics.ctr"),
    impressions: t("metrics.impressions"), clicks: t("metrics.clicks"), cpm: t("metrics.cpm"),
  };
  const dayLabel = (d: string) =>
    new Intl.DateTimeFormat(locale === "es" ? "es-US" : "en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
  const [selected, setSelected] = useState("");
  const hourly = view.context?.hourly ?? null;
  const previousName = hourly ? t("chart.yesterday") : view.context?.referenceLabel ?? null;
  const currentName = hourly ? t("chart.today") : t("chart.thisPeriod");

  const rows: Row[] = useMemo(() => {
    if (hourly) {
      const lastToday = hourly.reduce((last, p, i) => (p.today.spend !== null ? i : last), -1);
      return hourly.map((p, i) => ({ x: hourLabel(p.hour), current: p.today[metric], previous: p.yesterday[metric], live: i === lastToday }));
    }
    return view.points.map((p, i) => ({
      x: p.day,
      current: p[metric],
      previous: view.context?.previousPoints?.[i]?.[metric] ?? null,
      live: p.current,
    }));
  }, [hourly, view.points, view.context?.previousPoints, metric]);

  // A previous period with most days missing would draw a misleading fragment: name it instead.
  const partialPrevious = !hourly && Boolean(view.context?.referenceNote);
  const hasPrevious = !partialPrevious && rows.some((r) => r.previous !== null);
  const ceiling = chartCeiling(Math.max(0, ...rows.flatMap((r) => [r.current ?? 0, r.previous ?? 0])));
  const label = labels[metric];
  const shownMarkers = hourly ? [] : markers.filter((m) => rows.some((r) => r.x === m.day));
  const format = (v: number) => metricValue(metric, v, view.currency);
  const xLabel = (x: string) => (hourly ? x : dayLabel(x));

  return (
    <>
      <div className={classes.chartToolbar}>
        <div className={classes.metricTabs} role="group" aria-label={t("chart.metricGroup")}>
          {TABS.map((key) => (
            <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)}>
              {labels[key]}
            </button>
          ))}
          <Menu position="bottom-start" shadow="md" width={220} withinPortal>
            <Menu.Target>
              <UnstyledButton className={classes.moreMetric} aria-pressed={MORE.includes(metric)}>
                {MORE.includes(metric) ? t("metrics.moreSelected", { label: labels[metric] }) : t("metrics.more")}
                <IconChevronDown size={13} aria-hidden="true" />
              </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown>
              {MORE.map((key) => (
                <Menu.Item key={key} onClick={() => setMetric(key)} aria-current={metric === key || undefined} fw={metric === key ? 700 : undefined}>
                  {labels[key]}{key === "cpm" ? <span className={classes.menuHint}> · {t("metrics.cpmHint")}</span> : null}
                </Menu.Item>
              ))}
              <Menu.Divider />
              <Menu.Item component={Link} href="/reports/details">{t("chart.seeAll")}</Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </div>
        {/* One line only explains what a second mark means; a single line needs no key. A partial
            previous period is explained behind the page's ⓘ, and the hollow "today" dot in the hover. */}
        {((hasPrevious && previousName) || shownMarkers.length > 0) && (
          <div className={classes.chartLegend} aria-hidden="true">
            {hasPrevious && previousName && <span><i className={classes.legendCurrent} />{currentName}</span>}
            {hasPrevious && previousName && <span><i className={classes.legendPrevious} />{previousName}</span>}
            {shownMarkers.length > 0 && <span><i className={classes.legendMarker} />Changes</span>}
          </div>
        )}
      </div>
      <div
        className={classes.bigChart}
        role="img"
        aria-label={`${label} ${hourly ? "cumulative by hour, today versus yesterday" : "by day"}${hasPrevious && !hourly ? `, with ${previousName?.toLowerCase()} for comparison` : ""}. Missing data remains gaps.`}
      >
        {rows.some((r) => r.current !== null || r.previous !== null) ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={rows}
              onClick={(event) => { if (event?.activeLabel) setSelected(String(event.activeLabel)); }}
              margin={{ top: 18, right: 14, bottom: 0, left: 0 }}
              accessibilityLayer
            >
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="x"
                tickFormatter={xLabel}
                minTickGap={hourly ? 28 : 35}
                tick={{ fill: "var(--chart-text)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                width={44}
                domain={[0, ceiling]}
                ticks={chartTicks(ceiling)}
                tickFormatter={(v) => new Intl.NumberFormat("en", { notation: "compact" }).format(v)}
                tick={{ fill: "var(--chart-text)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              {shownMarkers.map((m) => (
                <ReferenceLine
                  key={`${m.day}:${m.label}`}
                  x={m.day}
                  stroke="var(--ui-warning, #855a13)"
                  strokeOpacity={0.55}
                  strokeDasharray="2 4"
                  label={{ value: "◆", position: "top", fill: "var(--ui-warning, #855a13)", fontSize: 10 }}
                />
              ))}
              <ReferenceLine
                x={selected || rows.find((r) => r.live)?.x || rows.at(-1)?.x}
                stroke="var(--chart-text)"
                strokeDasharray="3 5"
              />
              <Tooltip
                contentStyle={{
                  background: "var(--ui-panel, #fff)",
                  color: "var(--ui-text, #082d56)",
                  borderRadius: 10,
                  border: "1px solid var(--ui-line, #d9e3ef)",
                  fontSize: 12,
                }}
                formatter={(value, name) => [
                  typeof value === "number" ? format(value) : "Not recorded",
                  name === "previous" ? previousName ?? "Previous" : `${currentName} · ${label}`,
                ]}
                labelFormatter={(x) => {
                  const row = rows.find((r) => r.x === x);
                  const changes = shownMarkers.filter((m) => m.day === x).map((m) => m.label);
                  return `${xLabel(String(x))}${row?.live ? (hourly ? " · Live" : " · today so far") : ""}${changes.length ? ` · ${changes.join(", ")}` : ""}`;
                }}
              />
              {hasPrevious && (
                <Line
                  dataKey="previous"
                  type="linear"
                  stroke="var(--chart-text)"
                  strokeOpacity={0.45}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  activeDot={{ r: 4, fill: "var(--chart-text)" }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              )}
              <Line
                dataKey="current"
                type="linear"
                stroke="var(--chart-line)"
                strokeWidth={3}
                // Today is still in progress: a hollow point so the last day doesn't read as a final drop.
                dot={hourly ? false : (props: { cx?: number | null; cy?: number | null; index?: number; value?: number | null }) => {
                  const live = rows[props.index ?? -1]?.live;
                  // Missing days stay gaps: no dot at all (Recharts passes null coordinates for them).
                  if (props.cx == null || props.cy == null || props.value == null || !Number.isFinite(props.cy)) return <g key={`dot-${props.index}`} />;
                  return <circle key={`dot-${props.index}`} cx={props.cx} cy={props.cy} r={4} fill={live ? "var(--ui-panel, #fff)" : "var(--chart-line)"} stroke={live ? "var(--chart-line)" : "var(--ui-panel, #fff)"} strokeWidth={2} />;
                }}
                activeDot={{ r: 6, fill: "var(--chart-line)", stroke: "var(--ui-panel, #fff)", strokeWidth: 2 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className={classes.chartEmpty}>{metric === "results" ? t(`results.${kind}.empty`) : t(`metrics.empty.${metric}`)}</div>
        )}
      </div>
    </>
  );
}

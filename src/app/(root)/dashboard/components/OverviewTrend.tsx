"use client";
import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { SegmentedControl } from "@mantine/core";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendPoint } from "@/lib/server/dashboard/overview/types";
import type { HourlyTrendPoint } from "@/lib/shared/performance/hourlyTrend";
import { formatDayLong, formatDayShort, hourAxisLabel } from "@/lib/shared/utils/dayLabels";
import classes from "./Overview.module.css";

const labels = {
  spend: "Spend",
  results: "Results",
  costPerResult: "Cost per result",
  ctr: "CTR",
};
export default function OverviewTrend({
  points,
  currency,
  hourly = null,
}: {
  points: TrendPoint[];
  currency: string | null;
  /** Today by the hour against yesterday (running totals). When given, it replaces the daily chart. */
  hourly?: HourlyTrendPoint[] | null;
}) {
  const locale = useLocale();
  const [metric, setMetric] = useState<keyof typeof labels>("results");
  const byHour = hourly !== null;
  const hourMetric = metric === "ctr" ? "results" : metric;
  const rows = useMemo(
    () => (hourly ?? []).map((p) => ({ x: hourAxisLabel(p.hour), current: p.today[hourMetric], previous: p.yesterday[hourMetric] })),
    [hourly, hourMetric],
  );
  const lastHour = rows.reduce((last, row, i) => (row.current !== null ? i : last), -1);
  const color =
    metric === "results" || metric === "ctr"
      ? "#287f60"
      : metric === "spend"
        ? "#3074d5"
        : "#a86a27";
  const format = (value: number) =>
    metric === "ctr"
      ? `${value.toFixed(2)}%`
      : metric === "results"
        ? new Intl.NumberFormat().format(value)
        : currency
          ? new Intl.NumberFormat("en", {
              style: "currency",
              currency,
              maximumFractionDigits: 2,
            }).format(value)
          : String(value);
  const last = points.filter((p) => p[metric] != null).at(-1);
  const hasData = byHour ? rows.some((r) => r.current != null || r.previous != null) : points.some((p) => p[metric] != null);
  return (
    <>
      <SegmentedControl
        className={classes.trendModes}
        aria-label="Trend metric"
        mb="md"
        size="xs"
        radius="sm"
        value={metric}
        onChange={(value) => setMetric(value as keyof typeof labels)}
        data={Object.entries(labels)
          .filter(([key]) => key !== "ctr" || (!byHour && points.some((p) => "ctr" in p)))
          .map(([value, label]) => ({
            value,
            label,
          }))}
      />
      {hasData ? (
        <div
          className={classes.chart}
          role="img"
          aria-label={byHour
            ? `${labels[hourMetric]} by the hour, today so far compared with yesterday`
            : `${labels[metric]} daily trend from ${formatDayLong(points[0]?.day, locale)} to ${formatDayLong(points.at(-1)?.day, locale)}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            {byHour ? (
              <LineChart data={rows} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#e7ecef" />
                <XAxis dataKey="x" tick={{ fontSize: 11, fill: "#62727c" }} minTickGap={28} axisLine={false} tickLine={false} />
                <YAxis width={42} tick={{ fontSize: 11, fill: "#62727c" }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value, name) => [typeof value === "number" ? format(value) : "Unavailable", name === "current" ? "Today" : "Yesterday"]}
                  labelFormatter={(x, items) => `${x}${rows[lastHour]?.x === x && items?.length ? " · Live" : ""}`}
                  contentStyle={{ fontSize: 12, borderRadius: 6 }}
                />
                <Line type="linear" dataKey="previous" name="previous" stroke="#8096a9" strokeWidth={1.5} strokeDasharray="4 4" dot={false} connectNulls={false} isAnimationActive={false} />
                <Line type="linear" dataKey="current" name="current" stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls={false} isAnimationActive={false} />
              </LineChart>
            ) : (
            <LineChart
              data={points}
              margin={{ top: 12, right: 12, bottom: 0, left: 0 }}
            >
              <CartesianGrid vertical={false} stroke="#e7ecef" />
              <XAxis
                dataKey="day"
                tickFormatter={(day) => formatDayShort(String(day), locale)}
                tick={{ fontSize: 11, fill: "#62727c" }}
                minTickGap={25}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                width={42}
                tick={{ fontSize: 11, fill: "#62727c" }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine
                x={points.at(-1)?.day}
                stroke="#8096a9"
                strokeDasharray="3 3"
              />
              <Tooltip
                formatter={(value) => [
                  typeof value === "number" ? format(value) : "Unavailable",
                  labels[metric],
                ]}
                labelFormatter={(day) =>
                  `${formatDayLong(String(day), locale)}${String(day) === points.at(-1)?.day ? " · Live" : ""}`
                }
                contentStyle={{ fontSize: 12, borderRadius: 6 }}
              />
              <Line
                type="linear"
                dataKey={metric}
                stroke={color}
                strokeWidth={2}
                connectNulls={false}
                isAnimationActive={false}
                dot={{ r: 2 }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      ) : (
        <p className={classes.empty}>
          No daily {labels[metric].toLowerCase()} data for this period.
        </p>
      )}
      {byHour && lastHour >= 0 && (
        <p className={classes.chartSummary}>
          {rows[lastHour].x} · Live · {labels[hourMetric]}: {format(rows[lastHour].current!)}
          {rows[lastHour].previous != null ? ` · Yesterday by now: ${format(rows[lastHour].previous!)}` : ""}
        </p>
      )}
      {!byHour && last && (
        <p className={classes.chartSummary}>
          {formatDayLong(last.day, locale)}
          {last.current ? " · Live" : ""} · {labels[metric]}:{" "}
          {format(last[metric]!)}
        </p>
      )}
    </>
  );
}

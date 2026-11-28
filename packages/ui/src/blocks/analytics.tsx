"use client";

import * as React from "react";
import { AreaChart } from "../components/area-chart";
import { BarList } from "../components/bar-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/card";
import { DonutChart } from "../components/donut-chart";
import { KpiCard } from "../components/kpi-card";
import { ToggleGroup, ToggleGroupItem } from "../components/toggle";
import { BarChartIcon, CalendarIcon, SparklesIcon, UserIcon } from "../lib/icons";

export type AnalyticsRange = "7d" | "30d" | "90d";

const rangeLabels: Record<AnalyticsRange, string> = { "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 90 days" };

/** A repeatable stand-in for real numbers, so the demo looks the same on server and client. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function buildTraffic(range: AnalyticsRange) {
  const points = range === "7d" ? 7 : range === "30d" ? 30 : 13;
  const random = seeded(range === "7d" ? 7 : range === "30d" ? 30 : 90);
  const scale = range === "90d" ? 7 : 1;
  const end = Date.UTC(2025, 5, 30);
  return Array.from({ length: points }, (_, index) => {
    const date = new Date(end - (points - 1 - index) * (range === "90d" ? 7 : 1) * 86_400_000);
    const growth = 1 + index / points / 2;
    return {
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      search: Math.round((900 + random() * 320) * growth * scale),
      direct: Math.round((520 + random() * 200) * growth * scale),
      social: Math.round((260 + random() * 180) * growth * scale),
    };
  });
}

export interface AnalyticsBlockProps {
  /** The period shown first. */
  defaultRange?: AnalyticsRange;
  /** Called when the period changes, e.g. to fetch real data. */
  onRangeChange?: (range: AnalyticsRange) => void;
}

/** A web analytics overview: four KPIs, traffic by source, devices and top pages, for a chosen period. */
export function AnalyticsBlock({ defaultRange = "30d", onRangeChange }: AnalyticsBlockProps) {
  const [range, setRange] = React.useState<AnalyticsRange>(defaultRange);
  const traffic = React.useMemo(() => buildTraffic(range), [range]);
  const totals = traffic.map((point) => point.search + point.direct + point.social);
  const visitors = totals.reduce((sum, value) => sum + value, 0);
  const factor = range === "7d" ? 0.23 : range === "30d" ? 1 : 3.1;
  const signups = Math.round(visitors * 0.034);
  const labels = traffic.map((point) => point.date);

  const devices = [
    { device: "Mobile", visitors: Math.round(visitors * 0.58) },
    { device: "Desktop", visitors: Math.round(visitors * 0.36) },
    { device: "Tablet", visitors: Math.round(visitors * 0.06) },
  ];
  const pages = [
    { name: "/", value: Math.round(visitors * 0.31) },
    { name: "/pricing", value: Math.round(visitors * 0.14) },
    { name: "/docs/getting-started", value: Math.round(visitors * 0.11) },
    { name: "/blog/launch-week", value: Math.round(visitors * 0.08) },
    { name: "/changelog", value: Math.round(visitors * 0.05) },
    { name: "/about", value: Math.round(visitors * 0.03) },
  ];

  function changeRange(next: string) {
    // Clicking the selected period again would clear it; keep one chosen.
    if (!next) return;
    setRange(next as AnalyticsRange);
    onRangeChange?.(next as AnalyticsRange);
  }

  return (
    <main className="min-h-dvh bg-sunken p-4 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="flex items-center gap-1.5 text-muted">
              <CalendarIcon aria-hidden className="size-4" />
              {rangeLabels[range]}
            </p>
          </div>
          <ToggleGroup type="single" variant="outline" tone="neutral" value={range} onValueChange={changeRange} aria-label="Period">
            <ToggleGroupItem value="7d">7 days</ToggleGroupItem>
            <ToggleGroupItem value="30d">30 days</ToggleGroupItem>
            <ToggleGroupItem value="90d">90 days</ToggleGroupItem>
          </ToggleGroup>
        </header>

        <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard title="Visitors" icon={<UserIcon />} value={visitors} change={12.4} format="compact" changeLabel="vs previous period" trend={totals} trendLabels={labels} />
          <KpiCard
            title="Signups"
            icon={<SparklesIcon />}
            tone="success"
            value={signups}
            change={8.1}
            changeLabel="vs previous period"
            trend={totals.map((value) => Math.round(value * 0.034))}
            trendLabels={labels}
            trendType="bar"
          />
          <KpiCard title="Conversion rate" icon={<BarChartIcon />} tone="warning" value={3.4} change={-0.6} format="percent" changeLabel="vs previous period" />
          <KpiCard
            title="Revenue"
            value={Math.round(48290 * factor)}
            target={Math.round(60000 * factor)}
            targetLabel="Goal"
            format="compact-currency"
            change={9.7}
            changeLabel="vs previous period"
          />
        </section>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle as="h2">Traffic by source</CardTitle>
              <CardDescription>Visitors per {range === "90d" ? "week" : "day"}. Click the legend to hide a source.</CardDescription>
            </CardHeader>
            <CardContent>
              <AreaChart
                data={traffic}
                x="date"
                series={[
                  { key: "search", label: "Search" },
                  { key: "direct", label: "Direct" },
                  { key: "social", label: "Social" },
                ]}
                stack="stacked"
                format="compact"
                height={280}
                aria-label={`Visitors by source, ${rangeLabels[range].toLowerCase()}`}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Devices</CardTitle>
              <CardDescription>Share of visitors</CardDescription>
            </CardHeader>
            <CardContent>
              <DonutChart data={devices} category="device" value="visitors" format="compact" centerCaption="Visitors" height={200} aria-label="Visitors by device" />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle as="h2">Top pages</CardTitle>
            <CardDescription>Most visited pages in the period</CardDescription>
          </CardHeader>
          <CardContent>
            <BarList data={pages} nameLabel="Page" valueLabel="Visitors" format="compact" showShare limit={5} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

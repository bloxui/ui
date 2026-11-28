"use client";

import * as React from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { chartColor, formatValue, type FormatSettings, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";
import { ChartContainer, ChartState, ChartTooltip, usePrefersReducedMotion } from "./chart";

export interface RadialChartProps<Row extends Record<string, unknown>> extends FormatSettings {
  /** One ring per row, innermost first. The centre label describes the first. */
  data: readonly Row[];
  /** The key holding each ring's name. */
  category: keyof Row & string;
  /** The key holding each ring's value. */
  value: keyof Row & string;
  /** The value that fills a ring. Rings past it are shown full. */
  max?: number;
  colors?: readonly string[];
  format?: ValueFormat;
  /** Text in the middle. Defaults to the first ring's share of max. */
  centerLabel?: React.ReactNode;
  centerCaption?: React.ReactNode;
  /** List each ring with its value and share of max. */
  showLegend?: boolean;
  /** "full" is a closed ring; "semi" a half ring, like a gauge. */
  shape?: "full" | "semi";
  height?: number;
  loading?: boolean;
  emptyMessage?: React.ReactNode;
  animate?: boolean;
  "aria-label"?: string;
  className?: string;
}

/** Progress towards a goal as rings: one for a single score, several to compare goals. */
export function RadialChart<Row extends Record<string, unknown>>({
  data,
  category,
  value,
  max = 100,
  colors,
  format = "number",
  locale,
  currency,
  centerLabel,
  centerCaption,
  showLegend,
  shape = "full",
  height = 220,
  loading = false,
  emptyMessage = "No data to show yet.",
  animate = true,
  "aria-label": ariaLabel,
  className,
}: RadialChartProps<Row>) {
  const reducedMotion = usePrefersReducedMotion();
  const settings = { locale, currency };
  const write = (number: number) => formatValue(number, format, settings);
  const rings = React.useMemo(
    () =>
      data.map((row, index) => {
        const amount = Number(row[value]) || 0;
        return {
          name: String(row[category]),
          value: amount,
          // Rings never draw past full, but the real value is what the tooltip shows.
          fillValue: Math.min(Math.max(amount, 0), max),
          fill: colors?.[index] ?? chartColor(index),
        };
      }),
    [data, category, value, max, colors],
  );

  if (loading) return <ChartState height={height} loading />;
  if (!rings.length) return <ChartState height={height}>{emptyMessage}</ChartState>;

  const semi = shape === "semi";
  const percent = (amount: number) => `${Math.round((amount / max) * 100)}%`;
  const config = Object.fromEntries(rings.map((ring) => [ring.name, { label: ring.name, color: ring.fill }]));
  const legendShown = showLegend ?? rings.length > 1;
  // Thinner rings when there are more of them, so each one stays readable.
  const band = Math.max(8, Math.min(18, 70 / rings.length));
  const boxHeight = semi ? Math.round(height * 0.62) : height;

  return (
    <div data-slot="radial-chart" className={cn("flex flex-wrap items-center justify-center gap-x-8 gap-y-4", className)}>
      <div className="relative w-full max-w-60 min-w-40 flex-1" style={{ height: boxHeight }}>
        <ChartContainer config={config} role="figure" aria-label={ariaLabel} className="aspect-auto size-full">
          <RadialBarChart
            data={rings}
            cx="50%"
            cy={semi ? "92%" : "50%"}
            startAngle={semi ? 180 : 90}
            endAngle={semi ? 0 : -270}
            innerRadius={semi ? "105%" : "42%"}
            outerRadius={semi ? "175%" : "100%"}
            barSize={band}
            accessibilityLayer
          >
            <PolarAngleAxis type="number" domain={[0, max]} tick={false} axisLine={false} />
            <ChartTooltip
              cursor={false}
              // Every ring shares one data key, so name the row from the hovered ring itself.
              content={({ active, payload }) => {
                const ring = payload?.[0]?.payload as (typeof rings)[number] | undefined;
                if (!active || !ring) return null;
                return (
                  <div data-slot="chart-tooltip" className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-2 text-xs text-fg shadow-raised">
                    <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: ring.fill }} />
                    <span className="text-muted">{ring.name}</span>
                    <span className="ml-auto pl-3 font-medium tabular-nums">
                      {write(ring.value)}
                      {write(ring.value) === percent(ring.value) ? null : ` · ${percent(ring.value)}`}
                    </span>
                  </div>
                );
              }}
            />
            <RadialBar
              dataKey="fillValue"
              cornerRadius={band / 2}
              background={{ fill: "var(--bx-neutral-soft)" }}
              isAnimationActive={animate && !reducedMotion}
              animationDuration={700}
            />
          </RadialBarChart>
        </ChartContainer>
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 flex flex-col items-center text-center",
            semi ? "bottom-[6%]" : "inset-y-0 justify-center",
          )}
        >
          <span className="text-2xl font-semibold tracking-tight tabular-nums">{centerLabel ?? percent(rings[0]!.value)}</span>
          {centerCaption ?? (rings.length === 1 ? rings[0]!.name : null) ? (
            <span className="max-w-[55%] truncate text-xs text-muted">{centerCaption ?? rings[0]!.name}</span>
          ) : null}
        </div>
      </div>

      {legendShown ? (
        <ul data-slot="radial-legend" className="grid min-w-44 gap-1.5 text-sm">
          {rings.map((ring) => (
            <li key={ring.name} className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: ring.fill }} />
              <span className="flex-1 truncate">{ring.name}</span>
              <span className="font-medium tabular-nums">{write(ring.value)}</span>
              {/* Skip the share when the value already says it, e.g. "82%" of 100. */}
              {write(ring.value) === percent(ring.value) ? null : (
                <span className="w-10 text-right text-xs text-muted tabular-nums">{percent(ring.value)}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="sr-only">
          {rings.map((ring) => `${ring.name}: ${write(ring.value)} of ${write(max)}`).join(". ")}
        </p>
      )}
    </div>
  );
}

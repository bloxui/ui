"use client";

import * as React from "react";
import { Bar, ComposedChart, Line, YAxis } from "recharts";
import type { ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";
import {
  ChartContainer,
  ChartState,
  axisFormatter,
  cartesianFrame,
  normalizeSeries,
  seriesConfig,
  useChartLegend,
  usePrefersReducedMotion,
  type CartesianChartProps,
  type ChartSeries,
} from "./chart";

export interface ComboChartProps<Row extends Record<string, unknown>> extends Omit<CartesianChartProps<Row>, "series"> {
  /** Series drawn as bars, read against the left axis. */
  bars: readonly (string | ChartSeries)[];
  /** Series drawn as lines. */
  lines: readonly (string | ChartSeries)[];
  /** Give the lines their own axis on the right, for a different unit such as a percentage. */
  lineAxis?: "shared" | "right";
  /** Format of the line values and right axis. Defaults to `format`. */
  lineFormat?: ValueFormat;
  stackBars?: boolean;
  curve?: "smooth" | "linear";
}

/** Bars and lines on one chart, e.g. revenue as bars and growth rate as a line on its own axis. */
export function ComboChart<Row extends Record<string, unknown>>({
  data,
  x,
  bars,
  lines,
  lineAxis = "right",
  lineFormat,
  stackBars = false,
  curve = "smooth",
  format,
  xFormat,
  locale,
  currency,
  height = 288,
  showLegend = true,
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  yAxisWidth = "auto",
  referenceLines,
  loading = false,
  emptyMessage = "No data to show yet.",
  syncId,
  animate = true,
  "aria-label": ariaLabel,
  className,
}: ComboChartProps<Row>) {
  const barItems = React.useMemo(() => normalizeSeries(bars), [bars]);
  const lineItems = React.useMemo(() => normalizeSeries(lines), [lines]);
  const legend = useChartLegend();
  const reducedMotion = usePrefersReducedMotion();

  if (loading) return <ChartState height={height} loading />;
  if (!data.length) return <ChartState height={height}>{emptyMessage}</ChartState>;

  const rightAxis = lineAxis === "right";
  const lineKeys = new Set(lineItems.map((item) => item.key));
  const visibleBars = barItems.filter((item) => !legend.hidden.includes(item.key));
  const animation = { isAnimationActive: animate && !reducedMotion, animationDuration: 600 };

  return (
    <ChartContainer
      config={seriesConfig([...barItems, ...lineItems])}
      role="figure"
      aria-label={ariaLabel}
      style={{ height }}
      className={cn("aspect-auto", className)}
    >
      <ComposedChart data={data as Row[]} syncId={syncId} barGap={2} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer>
        {cartesianFrame({
          legend,
          x,
          format,
          xFormat,
          locale,
          currency,
          showLegend,
          showGrid,
          showXAxis,
          showYAxis,
          yAxisWidth,
          referenceLines,
          formatFor: (key) => (lineKeys.has(key) ? (lineFormat ?? format) : format),
        })}
        {rightAxis ? (
          <YAxis
            yAxisId="right"
            orientation="right"
            hide={!showYAxis}
            width={yAxisWidth}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tick={{ fontSize: 12 }}
            tickFormatter={axisFormatter(lineFormat ?? format, { locale, currency })}
          />
        ) : null}
        {barItems.map((item) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            name={item.key}
            stackId={stackBars ? "bars" : undefined}
            hide={legend.hidden.includes(item.key)}
            fill={`var(--color-${item.key})`}
            fillOpacity={legend.opacity(item.key)}
            radius={!stackBars || item.key === visibleBars[visibleBars.length - 1]?.key ? [4, 4, 0, 0] : 0}
            maxBarSize={44}
            {...animation}
          />
        ))}
        {lineItems.map((item) => {
          const color = `var(--color-${item.key})`;
          return (
            <Line
              key={item.key}
              dataKey={item.key}
              name={item.key}
              yAxisId={rightAxis ? "right" : undefined}
              type={curve === "smooth" ? "monotone" : "linear"}
              hide={legend.hidden.includes(item.key)}
              stroke={color}
              strokeWidth={2.5}
              strokeOpacity={legend.opacity(item.key)}
              strokeDasharray={item.dashed ? "5 4" : undefined}
              dot={{ r: 3, fill: color, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: color, stroke: "var(--bx-surface)", strokeWidth: 2 }}
              {...animation}
            />
          );
        })}
      </ComposedChart>
    </ChartContainer>
  );
}

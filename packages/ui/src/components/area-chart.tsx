"use client";

import * as React from "react";
import { Area, AreaChart as RechartsAreaChart } from "recharts";
import { cn } from "../lib/cn";
import {
  ChartContainer,
  ChartState,
  cartesianFrame,
  normalizeSeries,
  seriesConfig,
  useChartLegend,
  usePrefersReducedMotion,
  type CartesianChartProps,
} from "./chart";

export interface AreaChartProps<Row extends Record<string, unknown>> extends CartesianChartProps<Row> {
  /** "stacked" adds the series up; "percent" shows each as a share of the total. */
  stack?: "none" | "stacked" | "percent";
  /** Smooth curves never overshoot the data. */
  curve?: "smooth" | "linear" | "step";
  /** How the area under each line is filled. */
  fill?: "gradient" | "solid" | "none";
  /** Mark every data point, not just the hovered one. */
  showDots?: boolean;
}

const curves = { smooth: "monotone", linear: "linear", step: "step" } as const;

/** Values over time as filled areas: one series, several, stacked or as shares of a whole. */
export function AreaChart<Row extends Record<string, unknown>>({
  data,
  x,
  series,
  stack = "none",
  curve = "smooth",
  fill = "gradient",
  showDots = false,
  format,
  xFormat,
  locale,
  currency,
  height = 288,
  showLegend,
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
}: AreaChartProps<Row>) {
  const items = React.useMemo(() => normalizeSeries(series), [series]);
  const legend = useChartLegend();
  const reducedMotion = usePrefersReducedMotion();
  const gradientPrefix = `area-${React.useId().replace(/[^\w-]/g, "")}`;

  if (loading) return <ChartState height={height} loading />;
  if (!data.length) return <ChartState height={height}>{emptyMessage}</ChartState>;

  const stacked = stack !== "none";
  return (
    <ChartContainer
      config={seriesConfig(items)}
      role="figure"
      aria-label={ariaLabel}
      style={{ height }}
      className={cn("aspect-auto", className)}
    >
      <RechartsAreaChart
        data={data as Row[]}
        syncId={syncId}
        stackOffset={stack === "percent" ? "expand" : undefined}
        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        accessibilityLayer
      >
        <defs>
          {items.map((item) => (
            <linearGradient key={item.key} id={`${gradientPrefix}-${item.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={`var(--color-${item.key})`} stopOpacity={stacked ? 0.55 : 0.4} />
              <stop offset="100%" stopColor={`var(--color-${item.key})`} stopOpacity={stacked ? 0.15 : 0.02} />
            </linearGradient>
          ))}
        </defs>
        {cartesianFrame({
          legend,
          x,
          format,
          xFormat,
          locale,
          currency,
          showLegend: showLegend ?? items.length > 1,
          showGrid,
          showXAxis,
          showYAxis,
          yAxisWidth,
          referenceLines,
          percent: stack === "percent",
          showTotal: stacked,
        })}
        {items.map((item) => {
          const color = `var(--color-${item.key})`;
          const opacity = legend.opacity(item.key);
          return (
            <Area
              key={item.key}
              dataKey={item.key}
              name={item.key}
              type={curves[curve]}
              stackId={stacked ? "stack" : undefined}
              hide={legend.hidden.includes(item.key)}
              stroke={color}
              strokeWidth={2}
              strokeOpacity={opacity}
              strokeDasharray={item.dashed ? "5 4" : undefined}
              fill={fill === "none" ? "transparent" : fill === "solid" ? color : `url(#${gradientPrefix}-${item.key})`}
              fillOpacity={(fill === "solid" ? 0.35 : 1) * opacity}
              dot={showDots ? { r: 3, fill: color, strokeWidth: 0 } : false}
              activeDot={{ r: 5, fill: color, stroke: "var(--bx-surface)", strokeWidth: 2 }}
              isAnimationActive={animate && !reducedMotion}
              animationDuration={600}
            />
          );
        })}
      </RechartsAreaChart>
    </ChartContainer>
  );
}

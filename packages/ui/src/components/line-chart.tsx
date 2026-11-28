"use client";

import * as React from "react";
import { Line, LineChart as RechartsLineChart } from "recharts";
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

export interface LineChartProps<Row extends Record<string, unknown>> extends CartesianChartProps<Row> {
  /** Smooth curves never overshoot the data. */
  curve?: "smooth" | "linear" | "step";
  /** Mark every data point, not just the hovered one. */
  showDots?: boolean;
  /** Leave a gap where a value is missing, rather than joining across it. */
  connectNulls?: boolean;
}

const curves = { smooth: "monotone", linear: "linear", step: "step" } as const;

/** Trends over time, one line per series. Mark a series dashed for last period or a forecast. */
export function LineChart<Row extends Record<string, unknown>>({
  data,
  x,
  series,
  curve = "smooth",
  showDots = false,
  connectNulls = false,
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
}: LineChartProps<Row>) {
  const items = React.useMemo(() => normalizeSeries(series), [series]);
  const legend = useChartLegend();
  const reducedMotion = usePrefersReducedMotion();

  if (loading) return <ChartState height={height} loading />;
  if (!data.length) return <ChartState height={height}>{emptyMessage}</ChartState>;

  return (
    <ChartContainer
      config={seriesConfig(items)}
      role="figure"
      aria-label={ariaLabel}
      style={{ height }}
      className={cn("aspect-auto", className)}
    >
      <RechartsLineChart data={data as Row[]} syncId={syncId} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer>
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
        })}
        {items.map((item) => {
          const color = `var(--color-${item.key})`;
          return (
            <Line
              key={item.key}
              dataKey={item.key}
              name={item.key}
              type={curves[curve]}
              hide={legend.hidden.includes(item.key)}
              stroke={color}
              strokeWidth={item.dashed ? 1.75 : 2.25}
              strokeOpacity={legend.opacity(item.key)}
              strokeDasharray={item.dashed ? "5 4" : undefined}
              connectNulls={connectNulls}
              dot={showDots ? { r: 3, fill: color, strokeWidth: 0 } : false}
              activeDot={{ r: 5, fill: color, stroke: "var(--bx-surface)", strokeWidth: 2 }}
              isAnimationActive={animate && !reducedMotion}
              animationDuration={600}
            />
          );
        })}
      </RechartsLineChart>
    </ChartContainer>
  );
}

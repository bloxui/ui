"use client";

import * as React from "react";
import { Bar, BarChart as RechartsBarChart, Cell } from "recharts";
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

export interface BarChartProps<Row extends Record<string, unknown>> extends CartesianChartProps<Row> {
  /** "vertical" draws columns; "horizontal" draws bars, with categories down the side. */
  orientation?: "vertical" | "horizontal";
  /** "stacked" adds the series up; "percent" shows each as a share of the total. */
  stack?: "none" | "stacked" | "percent";
  /**
   * Colour each bar by its sign: green above zero, red below. For profit and loss, or change.
   * Set riseIsGood to false when a rise is bad news.
   */
  colorBySign?: boolean;
  riseIsGood?: boolean;
}

/** Compares values across categories: grouped, stacked, as shares, or positive and negative. */
export function BarChart<Row extends Record<string, unknown>>({
  data,
  x,
  series,
  orientation = "vertical",
  stack = "none",
  colorBySign = false,
  riseIsGood = true,
  format,
  xFormat,
  locale,
  currency,
  height = 288,
  showLegend,
  showGrid = true,
  showXAxis = true,
  showYAxis = true,
  yAxisWidth,
  referenceLines,
  loading = false,
  emptyMessage = "No data to show yet.",
  syncId,
  animate = true,
  "aria-label": ariaLabel,
  className,
}: BarChartProps<Row>) {
  const items = React.useMemo(() => normalizeSeries(series), [series]);
  const legend = useChartLegend();
  const reducedMotion = usePrefersReducedMotion();

  if (loading) return <ChartState height={height} loading />;
  if (!data.length) return <ChartState height={height}>{emptyMessage}</ChartState>;

  const horizontal = orientation === "horizontal";
  const stacked = stack !== "none";
  const visible = items.filter((item) => !legend.hidden.includes(item.key));
  const lastVisible = visible[visible.length - 1]?.key;
  // Round the outer end only: every bar when grouped, the top of the stack when stacked.
  const radius = (key: string): [number, number, number, number] => {
    if (stacked && key !== lastVisible) return [0, 0, 0, 0];
    return horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0];
  };
  const signColor = (value: unknown) =>
    typeof value === "number" && value < 0 === riseIsGood ? "var(--bx-danger)" : "var(--bx-success)";

  return (
    <ChartContainer
      config={seriesConfig(items)}
      role="figure"
      aria-label={ariaLabel}
      style={{ height }}
      className={cn("aspect-auto", className)}
    >
      <RechartsBarChart
        data={data as Row[]}
        layout={horizontal ? "vertical" : "horizontal"}
        syncId={syncId}
        stackOffset={stack === "percent" ? "expand" : colorBySign ? "sign" : undefined}
        barGap={2}
        barCategoryGap={items.length > 1 && !stacked ? "20%" : "28%"}
        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        accessibilityLayer
      >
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
          yAxisWidth: yAxisWidth ?? "auto",
          referenceLines,
          layout: horizontal ? "vertical" : "horizontal",
          percent: stack === "percent",
          showTotal: stacked,
          // The tooltip swatch matches the bar: green or red by sign.
          tooltipColor: colorBySign ? (value) => signColor(value) : undefined,
        })}
        {items.map((item) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            name={item.key}
            stackId={stacked ? "stack" : undefined}
            hide={legend.hidden.includes(item.key)}
            fill={`var(--color-${item.key})`}
            fillOpacity={legend.opacity(item.key)}
            radius={colorBySign ? 3 : radius(item.key)}
            maxBarSize={horizontal ? 28 : 48}
            isAnimationActive={animate && !reducedMotion}
              animationDuration={600}
          >
            {colorBySign ? data.map((row, index) => <Cell key={index} fill={signColor(row[item.key])} />) : null}
          </Bar>
        ))}
      </RechartsBarChart>
    </ChartContainer>
  );
}

"use client";

import * as React from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart as RechartsRadarChart } from "recharts";
import { formatValue, type FormatSettings, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartState,
  ChartTooltip,
  ChartTooltipContent,
  normalizeSeries,
  seriesConfig,
  useChartLegend,
  usePrefersReducedMotion,
  type ChartSeries,
} from "./chart";

export interface RadarChartProps<Row extends Record<string, unknown>> extends FormatSettings {
  /** One row per axis, e.g. one per skill or product attribute. */
  data: readonly Row[];
  /** The key holding each axis name. */
  axis: keyof Row & string;
  series: readonly (string | ChartSeries)[];
  format?: ValueFormat;
  /** The value at the outer edge. Defaults to the largest value in the data. */
  max?: number;
  /** "polygon" or "circle" grid lines. */
  grid?: "polygon" | "circle";
  showDots?: boolean;
  showLegend?: boolean;
  height?: number;
  loading?: boolean;
  emptyMessage?: React.ReactNode;
  animate?: boolean;
  "aria-label"?: string;
  className?: string;
}

/** Compares a few series across several measures, such as two products over five qualities. */
export function RadarChart<Row extends Record<string, unknown>>({
  data,
  axis,
  series,
  format = "number",
  locale,
  currency,
  max,
  grid = "polygon",
  showDots = true,
  showLegend,
  height = 300,
  loading = false,
  emptyMessage = "No data to show yet.",
  animate = true,
  "aria-label": ariaLabel,
  className,
}: RadarChartProps<Row>) {
  const items = React.useMemo(() => normalizeSeries(series), [series]);
  const legend = useChartLegend();
  const reducedMotion = usePrefersReducedMotion();

  if (loading) return <ChartState height={height} loading />;
  if (!data.length) return <ChartState height={height}>{emptyMessage}</ChartState>;

  const write = (value: number) => formatValue(value, format, { locale, currency });

  return (
    <ChartContainer
      config={seriesConfig(items)}
      role="figure"
      aria-label={ariaLabel}
      style={{ height }}
      className={cn("aspect-auto", className)}
    >
      <RechartsRadarChart data={data as Row[]} outerRadius="80%" accessibilityLayer>
        <PolarGrid gridType={grid} />
        <PolarAngleAxis dataKey={String(axis)} tick={{ fontSize: 12 }} />
        <PolarRadiusAxis domain={[0, max ?? "auto"]} tick={false} axisLine={false} />
        <ChartTooltip
          content={<ChartTooltipContent valueFormatter={(value) => (typeof value === "number" ? write(value) : String(value ?? ""))} />}
        />
        {showLegend ?? items.length > 1 ? (
          <ChartLegend
            itemSorter={null}
            content={<ChartLegendContent hidden={legend.hidden} onToggle={legend.toggle} onHighlight={legend.setHighlight} />}
          />
        ) : null}
        {items.map((item) => {
          const color = `var(--color-${item.key})`;
          const opacity = legend.opacity(item.key);
          return (
            <Radar
              key={item.key}
              dataKey={item.key}
              name={item.key}
              hide={legend.hidden.includes(item.key)}
              stroke={color}
              strokeWidth={2}
              strokeOpacity={opacity}
              strokeDasharray={item.dashed ? "5 4" : undefined}
              fill={color}
              fillOpacity={0.22 * opacity}
              dot={showDots ? { r: 3, fill: color, strokeWidth: 0, fillOpacity: opacity } : false}
              activeDot={{ r: 5, fill: color, stroke: "var(--bx-surface)", strokeWidth: 2 }}
              isAnimationActive={animate && !reducedMotion}
              animationDuration={600}
            />
          );
        })}
      </RechartsRadarChart>
    </ChartContainer>
  );
}

"use client";

import * as React from "react";
import { Cell, Pie, PieChart, Sector, type PieSectorDataItem } from "recharts";
import { chartColor, formatValue, type FormatSettings, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";
import { ChartContainer, ChartState, ChartTooltip, ChartTooltipContent, usePrefersReducedMotion } from "./chart";

export interface DonutChartProps<Row extends Record<string, unknown>> extends FormatSettings {
  data: readonly Row[];
  /** The key holding each slice's name. */
  category: keyof Row & string;
  /** The key holding each slice's value. */
  value: keyof Row & string;
  /** "pie" fills the middle; "semi" is a half ring, good for a single score or split. */
  variant?: "donut" | "pie" | "semi";
  /** Slice colours in order. Defaults to the chart palette. */
  colors?: readonly string[];
  format?: ValueFormat;
  /** Text in the middle. Defaults to the total; shows the hovered slice while hovering. */
  centerLabel?: React.ReactNode;
  /** Small text under the centre label. */
  centerCaption?: React.ReactNode;
  /** The list of slices with values and shares. Click one to leave it out of the chart. */
  showLegend?: boolean;
  /** Height of the chart in pixels (the legend sits beside or below it). */
  height?: number;
  loading?: boolean;
  emptyMessage?: React.ReactNode;
  animate?: boolean;
  "aria-label"?: string;
  className?: string;
}

/** Grows the hovered slice a little, so it's clear which one the centre and tooltip describe. */
function ActiveSlice(props: PieSectorDataItem) {
  return <Sector {...props} outerRadius={(props.outerRadius ?? 0) + 6} />;
}

/** Parts of a whole: a donut, a pie or a half ring, with a legend of values and shares. */
export function DonutChart<Row extends Record<string, unknown>>({
  data,
  category,
  value,
  variant = "donut",
  colors,
  format = "number",
  locale,
  currency,
  centerLabel,
  centerCaption = "Total",
  showLegend = true,
  height = 240,
  loading = false,
  emptyMessage = "No data to show yet.",
  animate = true,
  "aria-label": ariaLabel,
  className,
}: DonutChartProps<Row>) {
  const reducedMotion = usePrefersReducedMotion();
  const [hidden, setHidden] = React.useState<string[]>([]);
  const [active, setActive] = React.useState<string | null>(null);
  const settings = { locale, currency };
  const write = (number: number) => formatValue(number, format, settings);

  // Colours belong to the slice, not its position, so hiding one never repaints the others.
  const slices = React.useMemo(
    () =>
      data.map((row, index) => ({
        name: String(row[category]),
        value: Number(row[value]) || 0,
        color: colors?.[index] ?? chartColor(index),
      })),
    [data, category, value, colors],
  );

  if (loading) return <ChartState height={height} loading />;
  if (!slices.length) return <ChartState height={height}>{emptyMessage}</ChartState>;

  const shown = slices.filter((slice) => !hidden.includes(slice.name));
  const total = shown.reduce((sum, slice) => sum + slice.value, 0);
  const share = (amount: number) => (total ? `${Math.round((amount / total) * 1000) / 10}%` : "0%");
  const focus = shown.find((slice) => slice.name === active);
  const semi = variant === "semi";
  // A half ring is twice as wide as it is tall.
  const boxHeight = semi ? Math.round(height * 0.6) : height;
  const config = Object.fromEntries(slices.map((slice) => [slice.name, { label: slice.name, color: slice.color }]));

  function toggle(name: string) {
    setHidden((current) => (current.includes(name) ? current.filter((item) => item !== name) : [...current, name]));
  }

  return (
    <div data-slot="donut-chart" className={cn("flex flex-wrap items-center justify-center gap-x-8 gap-y-4", className)}>
      <div className="relative w-full max-w-64 min-w-40 flex-1" style={{ height: boxHeight }}>
        <ChartContainer config={config} role="figure" aria-label={ariaLabel} className="aspect-auto size-full">
          <PieChart accessibilityLayer>
            <ChartTooltip
              content={<ChartTooltipContent hideLabel valueFormatter={(amount) => `${write(Number(amount))} · ${share(Number(amount))}`} />}
            />
            <Pie
              data={shown}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy={semi ? "78%" : "50%"}
              startAngle={semi ? 180 : 90}
              endAngle={semi ? 0 : -270}
              innerRadius={variant === "pie" ? 0 : semi ? "100%" : "62%"}
              outerRadius={semi ? "140%" : "88%"}
              paddingAngle={variant === "pie" || shown.length < 2 ? 0 : 2}
              cornerRadius={variant === "pie" ? 0 : 4}
              stroke="var(--bx-surface)"
              strokeWidth={variant === "pie" ? 2 : 0}
              activeShape={ActiveSlice}
              onMouseEnter={(_, index) => setActive(shown[index]?.name ?? null)}
              onMouseLeave={() => setActive(null)}
              isAnimationActive={animate && !reducedMotion}
              animationDuration={600}
            >
              {shown.map((slice) => (
                <Cell key={slice.name} fill={slice.color} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        {variant === "pie" ? null : (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-x-0 flex flex-col items-center text-center",
              semi ? "bottom-[22%]" : "inset-y-0 justify-center",
            )}
          >
            <span className="text-2xl font-semibold tracking-tight tabular-nums">
              {focus ? write(focus.value) : (centerLabel ?? write(total))}
            </span>
            <span className="max-w-[60%] truncate text-xs text-muted">{focus ? focus.name : centerCaption}</span>
          </div>
        )}
      </div>

      {showLegend ? (
        <ul data-slot="donut-legend" aria-label={ariaLabel ? `${ariaLabel}, values` : "Values"} className="grid min-w-44 gap-1 text-sm">
          {slices.map((slice) => {
            const off = hidden.includes(slice.name);
            return (
              <li key={slice.name}>
                <button
                  type="button"
                  aria-pressed={!off}
                  onClick={() => toggle(slice.name)}
                  onPointerEnter={() => setActive(slice.name)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(slice.name)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1 text-left outline-none transition-colors hover:bg-neutral-soft focus-visible:ring-2 focus-visible:ring-ring",
                    off && "opacity-50",
                    active && active !== slice.name && !off && "opacity-60",
                  )}
                >
                  <span aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: off ? "var(--bx-border-strong)" : slice.color }} />
                  <span className={cn("flex-1 truncate", off && "line-through")}>{slice.name}</span>
                  <span className="font-medium tabular-nums">{write(slice.value)}</span>
                  <span className="w-12 text-right text-xs text-muted tabular-nums">{off ? "–" : share(slice.value)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

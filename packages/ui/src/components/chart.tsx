"use client";

import * as React from "react";
import { CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartColor, formatValue, type FormatSettings, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";

export { CHART_COLOR_COUNT } from "../lib/chart-format";

export interface ChartSeriesConfig {
  /** Name shown in the tooltip and legend. */
  label?: React.ReactNode;
  /** Any CSS colour. Defaults to the next colour in the Blox chart palette. */
  color?: string;
}

/** Maps each data key to its label and colour, e.g. { desktop: { label: "Desktop" } }. */
export type ChartConfig = Record<string, ChartSeriesConfig>;

const ChartContext = React.createContext<ChartConfig>({});

/**
 * Colours are assigned in the order the keys appear and never cycled, so a series
 * keeps its colour when others are filtered out. Past eight series the last colour
 * repeats: group the rest as "Other" or split the chart instead.
 */
function seriesColor(config: ChartConfig, key: string) {
  const explicit = config[key]?.color;
  if (explicit) return explicit;
  return chartColor(Object.keys(config).indexOf(key));
}

export interface ChartContainerProps extends React.ComponentProps<"div"> {
  config: ChartConfig;
  /** A single Recharts chart, e.g. <BarChart>. */
  children: React.ReactElement;
}

/**
 * Wraps a Recharts chart: sizes it responsively, themes its grid, axes and cursor
 * with Blox tokens, and exposes each series colour as `var(--color-<key>)`.
 *
 * Give the chart a text alternative (a caption or a table of the same data):
 * on a light background the aqua, yellow and magenta series are under 3:1 contrast.
 */
export function ChartContainer({ className, config, children, style, ...props }: ChartContainerProps) {
  const colorVariables = Object.fromEntries(
    Object.keys(config).map((key) => [`--color-${key}`, seriesColor(config, key)]),
  );
  return (
    <ChartContext.Provider value={config}>
      <div
        data-slot="chart"
        style={{ ...colorVariables, ...style } as React.CSSProperties}
        className={cn(
          "flex aspect-video w-full justify-center text-xs",
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted [&_.recharts-polar-angle-axis-tick_text]:fill-muted",
          "[&_.recharts-cartesian-grid_line]:stroke-border [&_.recharts-polar-grid_line]:stroke-border",
          "[&_.recharts-cartesian-axis-line]:stroke-border-strong [&_.recharts-reference-line_line]:stroke-border-strong",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-border-strong [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-neutral-soft",
          "[&_.recharts-layer]:outline-none [&_.recharts-sector]:outline-none [&_.recharts-surface]:outline-none",
          className,
        )}
        {...props}
      >
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

interface PayloadItem {
  dataKey?: string | number | ((...args: never[]) => unknown);
  name?: string | number;
  value?: unknown;
  color?: string;
}

function itemKey(item: PayloadItem) {
  return typeof item.dataKey === "string" || typeof item.dataKey === "number"
    ? String(item.dataKey)
    : String(item.name ?? "");
}

function Swatch({ color }: { color: string }) {
  return <span aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: color }} />;
}

export const ChartTooltip = Tooltip;

export interface ChartTooltipContentProps {
  // Recharts fills these in when the element is passed to <ChartTooltip content={…} />.
  active?: boolean;
  payload?: readonly PayloadItem[];
  label?: React.ReactNode;
  /** Hide the heading (the x-axis value). */
  hideLabel?: boolean;
  labelFormatter?: (label: React.ReactNode) => React.ReactNode;
  valueFormatter?: (value: unknown, key: string) => React.ReactNode;
  /** A shorthand for valueFormatter, e.g. "currency" or "compact". Ignored when valueFormatter is set. */
  format?: ValueFormat;
  /** Add a total row, for stacked series that add up. */
  showTotal?: boolean;
  /** Swatch colour for one value, when it differs from its series (e.g. bars coloured by sign). */
  colorFor?: (value: unknown, key: string) => string | undefined;
  className?: string;
}

/** Tooltip body. Text uses the normal text colours; the swatch alone carries the series colour. */
export function ChartTooltipContent({
  active,
  payload,
  label,
  hideLabel = false,
  labelFormatter,
  valueFormatter,
  format,
  showTotal = false,
  colorFor,
  className,
}: ChartTooltipContentProps) {
  const config = React.useContext(ChartContext);
  if (!active || !payload?.length) return null;

  const writeValue = (value: unknown, key: string): React.ReactNode => {
    if (valueFormatter) return valueFormatter(value, key);
    if (typeof value === "number") return formatValue(value, format ?? "number");
    return String(value ?? "");
  };
  const total = payload.reduce((sum, item) => sum + (typeof item.value === "number" ? item.value : 0), 0);

  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        "grid min-w-32 gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-2 text-xs text-fg shadow-raised",
        className,
      )}
    >
      {hideLabel || label === undefined || label === null ? null : (
        <div className="font-medium">{labelFormatter ? labelFormatter(label) : label}</div>
      )}
      <div className="grid gap-1">
        {payload.map((item, index) => {
          const key = itemKey(item);
          return (
            <div key={`${key}-${index}`} className="flex items-center gap-2">
              <Swatch color={colorFor?.(item.value, key) ?? item.color ?? seriesColor(config, key)} />
              <span className="text-muted">{config[key]?.label ?? item.name ?? key}</span>
              <span className="ml-auto pl-3 font-medium tabular-nums">{writeValue(item.value, key)}</span>
            </div>
          );
        })}
      </div>
      {showTotal && payload.length > 1 ? (
        <div className="flex items-center gap-2 border-t border-border pt-1.5 font-medium">
          <span>Total</span>
          <span className="ml-auto pl-3 tabular-nums">{writeValue(total, "total")}</span>
        </div>
      ) : null}
    </div>
  );
}

export const ChartLegend = Legend;

export interface ChartLegendContentProps {
  // Recharts fills this in when the element is passed to <ChartLegend content={…} />.
  payload?: readonly PayloadItem[];
  /** Keys of the series that are hidden. Shown struck through. */
  hidden?: readonly string[];
  /** Makes each entry a button that shows or hides its series. */
  onToggle?: (key: string) => void;
  /** Called with a key while an entry is hovered or focused, and null after. */
  onHighlight?: (key: string | null) => void;
  className?: string;
}

/** Legend row. Show it whenever the chart has two or more series. */
export function ChartLegendContent({ payload, hidden = [], onToggle, onHighlight, className }: ChartLegendContentProps) {
  const config = React.useContext(ChartContext);
  if (!payload?.length) return null;
  return (
    <ul
      data-slot="chart-legend"
      className={cn("flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-3 text-xs text-muted", className)}
    >
      {payload.map((item, index) => {
        const key = itemKey(item);
        const color = item.color ?? seriesColor(config, key);
        const label = config[key]?.label ?? key;
        if (!onToggle) {
          return (
            <li key={`${key}-${index}`} className="flex items-center gap-1.5">
              <Swatch color={color} />
              {label}
            </li>
          );
        }
        const off = hidden.includes(key);
        return (
          <li key={`${key}-${index}`}>
            <button
              type="button"
              aria-pressed={!off}
              onClick={() => onToggle(key)}
              onPointerEnter={() => onHighlight?.(key)}
              onPointerLeave={() => onHighlight?.(null)}
              onFocus={() => onHighlight?.(key)}
              onBlur={() => onHighlight?.(null)}
              className={cn(
                "flex items-center gap-1.5 rounded-sm px-1 py-0.5 outline-none transition-opacity hover:text-fg focus-visible:ring-2 focus-visible:ring-ring",
                off && "opacity-50 line-through",
              )}
            >
              <Swatch color={off ? "var(--bx-border-strong)" : color} />
              {label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// --- Shared by AreaChart, BarChart and LineChart ------------------------------------------

/** One series in a ready-made chart: a key of each data row, with an optional label and colour. */
export interface ChartSeries {
  key: string;
  label?: React.ReactNode;
  /** Any CSS colour. Defaults to the palette colour for its position. */
  color?: string;
  /** Draw it dashed, e.g. for last period or a forecast (lines and areas). */
  dashed?: boolean;
}

/** Accepts ["revenue", "costs"] or full series objects. */
export function normalizeSeries(series: readonly (string | ChartSeries)[]): ChartSeries[] {
  return series.map((item) => (typeof item === "string" ? { key: item } : item));
}

export function seriesConfig(series: readonly ChartSeries[]): ChartConfig {
  return Object.fromEntries(series.map((item) => [item.key, { label: item.label, color: item.color }]));
}

/** Which series are hidden or highlighted through the legend. */
export function useChartLegend() {
  const [hidden, setHidden] = React.useState<string[]>([]);
  const [highlight, setHighlight] = React.useState<string | null>(null);
  const toggle = React.useCallback((key: string) => {
    setHidden((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));
  }, []);
  /** Opacity for a series: full normally, faded while another one is highlighted. */
  const opacity = (key: string) => (highlight && highlight !== key ? 0.2 : 1);
  return { hidden, toggle, highlight, setHighlight, opacity };
}

/** Axis ticks use the short form of the value format, so long numbers don't crowd the axis. */
export function axisFormatter(format: ValueFormat = "number", settings?: FormatSettings) {
  const short: ValueFormat = format === "currency" ? "compact-currency" : format === "number" ? "compact" : format;
  return (value: number) => formatValue(value, short, settings);
}

/** A reference line across the chart, such as a target or an average. */
export interface ChartReferenceLine {
  value: number;
  label?: string;
  /** Any CSS colour. Defaults to the strong border colour. */
  color?: string;
}

export interface CartesianChartProps<Row extends Record<string, unknown>> extends FormatSettings {
  data: readonly Row[];
  /** The key that holds each row's category or date, drawn along the x-axis. */
  x: keyof Row & string;
  series: readonly (string | ChartSeries)[];
  /** How values are written in the tooltip and on the axis. */
  format?: ValueFormat;
  /** How x values are written, e.g. turning "2025-01" into "Jan". */
  xFormat?: (value: string) => string;
  /** Height in pixels. */
  height?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  /** Width kept for y-axis labels. "auto" (the default) fits the longest label. */
  yAxisWidth?: number | "auto";
  referenceLines?: readonly ChartReferenceLine[];
  /** Shows a placeholder while the data loads. */
  loading?: boolean;
  /** Shown instead of the chart when there is no data. */
  emptyMessage?: React.ReactNode;
  /** Charts with the same syncId show their tooltips together. */
  syncId?: string;
  /** Animate the series in. Always off for people who prefer reduced motion. */
  animate?: boolean;
  /** Describes the chart for screen readers. A visible title nearby is even better. */
  "aria-label"?: string;
  className?: string;
}

/** True when the person has asked their system for less motion. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

/** The placeholder or empty message shown in a chart's place. */
export function ChartState({ height, loading, children }: { height: number; loading?: boolean; children?: React.ReactNode }) {
  return (
    <div
      data-slot="chart-state"
      role={loading ? "status" : undefined}
      aria-busy={loading || undefined}
      style={{ height }}
      className={cn(
        "flex w-full items-center justify-center rounded-lg text-sm text-muted",
        loading ? "animate-pulse bg-neutral-soft" : "border border-dashed border-border",
      )}
    >
      {loading ? <span className="sr-only">Loading chart</span> : children}
    </div>
  );
}

interface FrameOptions extends FormatSettings {
  legend: ReturnType<typeof useChartLegend>;
  x: string;
  format?: ValueFormat;
  xFormat?: (value: string) => string;
  showLegend: boolean;
  showGrid: boolean;
  showXAxis: boolean;
  showYAxis: boolean;
  yAxisWidth: number | "auto";
  referenceLines?: readonly ChartReferenceLine[];
  /** "horizontal" bars put categories on the y-axis. */
  layout?: "horizontal" | "vertical";
  /** Value axis as a percentage of the stack. */
  percent?: boolean;
  showTotal?: boolean;
  /** A different format for some series, e.g. a percentage line over currency bars. */
  formatFor?: (key: string) => ValueFormat | undefined;
  /** Swatch colour for one value in the tooltip. */
  tooltipColor?: (value: unknown, key: string) => string | undefined;
}

/**
 * Grid, axes, tooltip, legend and reference lines, the same in every ready-made chart.
 * Returned as an array so Recharts sees them as direct children of the chart.
 */
export function cartesianFrame({
  legend,
  x,
  format = "number",
  xFormat,
  locale,
  currency,
  showLegend,
  showGrid,
  showXAxis,
  showYAxis,
  yAxisWidth,
  referenceLines = [],
  layout = "horizontal",
  percent = false,
  showTotal = false,
  formatFor,
  tooltipColor,
}: FrameOptions) {
  const settings = { locale, currency };
  const valueTick = percent ? (value: number) => `${Math.round(value * 100)}%` : axisFormatter(format, settings);
  const categoryTick = (value: unknown) => (xFormat ? xFormat(String(value)) : String(value));
  const horizontalBars = layout === "vertical";
  const tick = { fontSize: 12 };

  return [
    showGrid ? <CartesianGrid key="grid" vertical={horizontalBars} horizontal={!horizontalBars} strokeDasharray="3 3" /> : null,
    horizontalBars ? (
      <XAxis key="x" type="number" hide={!showXAxis} tickLine={false} axisLine={false} tickMargin={8} tick={tick} tickFormatter={valueTick} />
    ) : (
      <XAxis key="x" dataKey={x} hide={!showXAxis} tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} tick={tick} tickFormatter={categoryTick} />
    ),
    horizontalBars ? (
      <YAxis key="y" type="category" dataKey={x} hide={!showYAxis} width={yAxisWidth} tickLine={false} axisLine={false} tickMargin={8} tick={tick} tickFormatter={categoryTick} />
    ) : (
      <YAxis key="y" hide={!showYAxis} width={yAxisWidth} tickLine={false} axisLine={false} tickMargin={8} tick={tick} tickFormatter={valueTick} />
    ),
    <ChartTooltip
      key="tooltip"
      cursor={horizontalBars ? { fill: "var(--bx-neutral-soft)" } : true}
      content={
        <ChartTooltipContent
          labelFormatter={(label) => categoryTick(label)}
          valueFormatter={(value, key) =>
            typeof value === "number" ? formatValue(value, formatFor?.(key) ?? format, settings) : String(value ?? "")
          }
          showTotal={showTotal}
          colorFor={tooltipColor}
        />
      }
    />,
    showLegend ? (
      <ChartLegend
        key="legend"
        // Keep the order the series were given in, not alphabetical.
        itemSorter={null}
        content={<ChartLegendContent hidden={legend.hidden} onToggle={legend.toggle} onHighlight={legend.setHighlight} />}
      />
    ) : null,
    ...referenceLines.map((line, index) => (
      <ReferenceLine
        key={`reference-${index}`}
        {...(horizontalBars ? { x: line.value } : { y: line.value })}
        stroke={line.color ?? "var(--bx-border-strong)"}
        strokeDasharray="4 4"
        ifOverflow="extendDomain"
        label={line.label ? { value: line.label, position: horizontalBars ? "top" : "insideTopRight", fill: "var(--bx-muted)", fontSize: 11 } : undefined}
      />
    )),
  ];
}

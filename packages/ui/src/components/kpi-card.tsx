"use client";

import * as React from "react";
import { formatValue, percentChange, type FormatSettings, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "../lib/icons";
import { toneClasses, type Tone } from "../lib/tone";
import { Card } from "./card";
import { Progress } from "./progress";
import { Skeleton } from "./skeleton";
import { Sparkline, type SparklineProps } from "./sparkline";

export interface KpiCardProps extends Omit<React.ComponentProps<"div">, "title">, FormatSettings {
  title: React.ReactNode;
  value: number;
  format?: ValueFormat;
  /** The same number for the previous period. The change is worked out from it. */
  previousValue?: number;
  /** The change in percent, when you already have it. Wins over previousValue. */
  change?: number;
  /** Text after the change, e.g. "vs last month". */
  changeLabel?: React.ReactNode;
  /** Whether a rise is good news. False for costs, churn, refunds or response times. */
  riseIsGood?: boolean;
  /** An icon shown in a tinted square beside the title. */
  icon?: React.ReactNode;
  /** Colour of the icon square. */
  tone?: Tone;
  /** Recent values, oldest first, drawn as a sparkline. */
  trend?: readonly number[];
  /** A label for each trend value, such as a date, shown on hover. */
  trendLabels?: readonly string[];
  trendType?: SparklineProps["type"];
  /** Sparkline colour. "trend" (the default) is green or red, matching the change. */
  trendColor?: string;
  /** A goal for the value; shows progress towards it. */
  target?: number;
  /** What the target is, e.g. "Monthly goal". */
  targetLabel?: React.ReactNode;
  /** A short note at the bottom of the card. */
  footer?: React.ReactNode;
  /** Shows placeholders while the numbers load. */
  loading?: boolean;
  /** "compact" puts the sparkline beside the value. */
  variant?: "default" | "compact";
}

/** The change pill: an arrow and the words carry the direction, not colour alone. */
function ChangeBadge({ change, riseIsGood }: { change: number; riseIsGood: boolean }) {
  const rounded = Math.round(change * 10) / 10;
  const flat = rounded === 0;
  const rose = rounded > 0;
  const good = rose === riseIsGood;
  const Icon = flat ? MinusIcon : rose ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span
      data-slot="kpi-change"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums",
        flat ? "bg-neutral-soft text-muted" : good ? "bg-success-soft text-success-text" : "bg-danger-soft text-danger-text",
      )}
    >
      <Icon className="size-3" />
      {Math.abs(rounded).toLocaleString("en-US", { maximumFractionDigits: 1 })}%
      <span className="sr-only">{flat ? "no change" : rose ? "increase" : "decrease"}</span>
    </span>
  );
}

/** A key number with its change, recent trend and progress towards a goal. */
export function KpiCard({
  title,
  value,
  format = "number",
  locale,
  currency,
  previousValue,
  change,
  changeLabel,
  riseIsGood = true,
  icon,
  tone = "brand",
  trend,
  trendLabels,
  trendType = "area",
  trendColor = "trend",
  target,
  targetLabel = "Target",
  footer,
  loading = false,
  variant = "default",
  className,
  ...props
}: KpiCardProps) {
  const settings = { locale, currency };
  const write = (number: number) => formatValue(number, format, settings);
  const delta = change ?? (previousValue === undefined ? undefined : percentChange(value, previousValue));
  // The sparkline goes green or red with the reported change, so card and chart never disagree.
  const goodChange = delta === undefined ? undefined : delta === 0 || delta > 0 === riseIsGood;
  const sparkColor =
    trendColor === "trend" && goodChange !== undefined ? (goodChange ? "var(--bx-success)" : "var(--bx-danger)") : trendColor;
  const compact = variant === "compact";
  const progress = target ? (value / target) * 100 : undefined;

  if (loading) {
    return (
      <Card data-slot="kpi-card" aria-busy className={cn("gap-3 p-(--card-pad)", className)} {...props}>
        <span className="sr-only">Loading {typeof title === "string" ? title : "metric"}</span>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-32" />
        {trend ? <Skeleton className="h-10 w-full" /> : <Skeleton className="h-3 w-40" />}
      </Card>
    );
  }

  const sparkline = trend?.length ? (
    <Sparkline
      data={trend}
      labels={trendLabels}
      type={trendType}
      color={sparkColor}
      riseIsGood={riseIsGood}
      format={format}
      label={typeof title === "string" ? `${title} trend` : "Trend"}
      className={compact ? "h-12 w-28 shrink-0" : "h-14"}
    />
  ) : null;

  return (
    <Card data-slot="kpi-card" className={cn("gap-3 p-(--card-pad)", className)} {...props}>
      <div className="flex items-start justify-between gap-3">
        <div className="text-sm font-medium text-muted">{title}</div>
        {icon ? (
          <span
            aria-hidden
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--t-soft) text-(--t-text) [&_svg]:size-4",
              toneClasses[tone],
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>

      <div className={cn("flex gap-4", compact ? "items-end justify-between" : "flex-col gap-2")}>
        <div className="grid gap-1.5">
          <div className="text-3xl font-semibold tracking-tight tabular-nums">{write(value)}</div>
          {delta !== undefined ? (
            <p className="flex flex-wrap items-center gap-1.5 text-xs">
              <ChangeBadge change={delta} riseIsGood={riseIsGood} />
              {changeLabel ? <span className="text-muted">{changeLabel}</span> : null}
            </p>
          ) : null}
        </div>
        {sparkline}
      </div>

      {target && progress !== undefined ? (
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-muted">{targetLabel}</span>
            <span className="font-medium tabular-nums">
              {Math.round(progress)}% <span className="font-normal text-muted">of {write(target)}</span>
            </span>
          </div>
          <Progress
            value={Math.min(progress, 100)}
            tone={progress >= 100 ? "success" : tone}
            size="md"
            aria-label={`${typeof targetLabel === "string" ? targetLabel : "Target"}: ${Math.round(progress)}% of ${write(target)}`}
          />
        </div>
      ) : null}

      {footer ? <div className="border-t border-border pt-3 text-xs text-muted">{footer}</div> : null}
    </Card>
  );
}

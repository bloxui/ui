"use client";

import * as React from "react";
import { chartColor, formatValue, type FormatSettings, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";

export interface BarSegment {
  label: string;
  value: number;
  /** Any CSS colour. Defaults to the palette colour for its position. */
  color?: string;
}

export interface SegmentedBarProps extends React.ComponentProps<"div">, FormatSettings {
  segments: readonly BarSegment[];
  /**
   * The full length of the bar, e.g. a storage quota. What's left shows as an empty track
   * labelled `remainderLabel`. Defaults to the sum of the segments.
   */
  max?: number;
  remainderLabel?: string;
  format?: ValueFormat;
  /** A pin on the bar, such as a target or the company average. */
  marker?: { value: number; label: string };
  showLegend?: boolean;
  size?: "sm" | "md" | "lg";
  /** What the bar shows, read before the summary, e.g. "Storage". */
  label?: string;
}

const heights = { sm: "h-2", md: "h-3", lg: "h-4" } as const;

/** One bar split into parts, such as storage by file type or a budget by category. */
export function SegmentedBar({
  segments,
  max,
  remainderLabel = "Free",
  format = "number",
  locale,
  currency,
  marker,
  showLegend = true,
  size = "md",
  label,
  className,
  ...props
}: SegmentedBarProps) {
  const [active, setActive] = React.useState<number | null>(null);
  const write = (value: number) => formatValue(value, format, { locale, currency });
  const parts = segments.map((segment, index) => ({ ...segment, value: Math.max(segment.value, 0), color: segment.color ?? chartColor(index) }));
  const used = parts.reduce((sum, part) => sum + part.value, 0);
  const length = Math.max(max ?? used, used) || 1;
  const remainder = max !== undefined ? Math.max(max - used, 0) : 0;
  const share = (value: number) => `${Math.round((value / length) * 1000) / 10}%`;
  const summary = [
    ...parts.map((part) => `${part.label} ${write(part.value)} (${share(part.value)})`),
    remainder ? `${remainderLabel} ${write(remainder)}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const focus = active === null ? null : parts[active];
  const focusStart = active === null ? 0 : parts.slice(0, active).reduce((sum, part) => sum + part.value, 0);

  return (
    <div data-slot="segmented-bar" className={cn("grid gap-3", className)} {...props}>
      <div className="relative">
        <div
          role="img"
          aria-label={[label, summary].filter(Boolean).join(": ")}
          className={cn("flex w-full gap-0.5 overflow-hidden rounded-full bg-neutral-soft", heights[size])}
          onPointerLeave={() => setActive(null)}
        >
          {parts.map((part, index) =>
            part.value > 0 ? (
              <span
                key={part.label}
                onPointerEnter={() => setActive(index)}
                className="h-full transition-opacity duration-150 first:rounded-l-full last:rounded-r-full"
                style={{
                  width: `${(part.value / length) * 100}%`,
                  backgroundColor: part.color,
                  opacity: active === null || active === index ? 1 : 0.35,
                }}
              />
            ) : null,
          )}
        </div>
        {marker ? (
          <span
            aria-hidden
            className="absolute -top-1 -bottom-1 w-0.5 -translate-x-1/2 rounded-full bg-fg"
            style={{ left: `${Math.min(Math.max(marker.value / length, 0), 1) * 100}%` }}
            title={marker.label}
          />
        ) : null}
        {focus ? (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full z-10 mb-2 -translate-x-1/2 rounded-md border border-border bg-surface px-2 py-1 text-xs whitespace-nowrap text-fg shadow-raised"
            style={{ left: `${Math.min(Math.max(((focusStart + focus.value / 2) / length) * 100, 10), 90)}%` }}
          >
            <span className="text-muted">{focus.label}</span>{" "}
            <span className="font-medium tabular-nums">{write(focus.value)}</span>{" "}
            <span className="text-muted tabular-nums">· {share(focus.value)}</span>
          </span>
        ) : null}
      </div>

      {marker ? (
        <p className="text-xs text-muted">
          <span aria-hidden className="mr-1.5 inline-block h-3 w-0.5 translate-y-0.5 rounded-full bg-fg" />
          {marker.label}: <span className="font-medium text-fg tabular-nums">{write(marker.value)}</span>
        </p>
      ) : null}

      {showLegend ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
          {parts.map((part, index) => (
            <li
              key={part.label}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(null)}
              className={cn("flex items-center gap-1.5 transition-opacity", active !== null && active !== index && "opacity-50")}
            >
              <span aria-hidden className="size-2.5 rounded-[2px]" style={{ backgroundColor: part.color }} />
              <span className="text-muted">{part.label}</span>
              <span className="font-medium tabular-nums">{write(part.value)}</span>
            </li>
          ))}
          {remainder ? (
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-[2px] bg-neutral-soft ring-1 ring-border ring-inset" />
              <span className="text-muted">{remainderLabel}</span>
              <span className="font-medium tabular-nums">{write(remainder)}</span>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}

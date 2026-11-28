"use client";

import * as React from "react";
import { chartColor, formatValue, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";

export interface SparklineProps extends Omit<React.ComponentProps<"div">, "children" | "color"> {
  /** The values, oldest first. */
  data: readonly number[];
  /** A label for each value, such as a date, shown on hover. */
  labels?: readonly string[];
  type?: "line" | "area" | "bar";
  /**
   * Any CSS colour, or "trend" for green when the series went the good way and red when it
   * didn't (see riseIsGood). Defaults to the first chart colour.
   */
  color?: string;
  /** Whether a rise is good news, for color="trend". False for costs, churn or response times. */
  riseIsGood?: boolean;
  /** Smooth curves never overshoot the data, so a peak on the line is a real peak. */
  curve?: "smooth" | "linear";
  format?: ValueFormat;
  /** Show the value under the pointer or keyboard focus. */
  interactive?: boolean;
  /** What the numbers are, e.g. "Revenue, last 12 months". Read before the summary. */
  label?: string;
}

interface Point {
  x: number;
  y: number;
}

// Geometry lives in a 100 × 100 box; the SVG stretches to fill the element.
const TOP = 8;
const BOTTOM = 92;

/**
 * A monotone cubic curve (Fritsch–Carlson): smooth, but it never bends past a data point,
 * so the line can't suggest a high or low that wasn't there.
 */
function smoothPath(points: Point[]) {
  const n = points.length;
  if (n < 3) return linearPath(points);
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    slopes.push((points[i + 1]!.y - points[i]!.y) / (points[i + 1]!.x - points[i]!.x));
  }
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0]!;
    if (i === n - 1) return slopes[n - 2]!;
    const before = slopes[i - 1]!;
    const after = slopes[i]!;
    return before * after <= 0 ? 0 : (before + after) / 2;
  });
  for (let i = 0; i < n - 1; i += 1) {
    const slope = slopes[i]!;
    if (slope === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
      continue;
    }
    const a = tangents[i]! / slope;
    const b = tangents[i + 1]! / slope;
    const length = a * a + b * b;
    if (length > 9) {
      const scale = 3 / Math.sqrt(length);
      tangents[i] = scale * a * slope;
      tangents[i + 1] = scale * b * slope;
    }
  }
  let path = `M${points[0]!.x},${points[0]!.y}`;
  for (let i = 0; i < n - 1; i += 1) {
    const from = points[i]!;
    const to = points[i + 1]!;
    const third = (to.x - from.x) / 3;
    path += ` C${from.x + third},${from.y + tangents[i]! * third} ${to.x - third},${to.y - tangents[i + 1]! * third} ${to.x},${to.y}`;
  }
  return path;
}

function linearPath(points: Point[]) {
  return points.map((point, i) => `${i === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
}

/** A small chart for a trend, sized by its container. Default size: full width, 40px tall. */
export function Sparkline({
  data,
  labels,
  type = "line",
  color,
  riseIsGood = true,
  curve = "smooth",
  format = "number",
  interactive = true,
  label,
  className,
  ...props
}: SparklineProps) {
  // useId can contain characters that break url(#…), so keep only safe ones.
  const gradientId = `sparkline-${React.useId().replace(/[^\w-]/g, "")}`;
  const [active, setActive] = React.useState<number | null>(null);
  const values = data.filter((value) => Number.isFinite(value));
  const count = values.length;

  const first = values[0] ?? 0;
  const last = values[count - 1] ?? 0;
  const rose = last >= first;
  const stroke =
    color === "trend" ? (rose === riseIsGood ? "var(--bx-success)" : "var(--bx-danger)") : (color ?? chartColor(0));

  // Bars grow from zero, so they include it; lines only need the data's own range.
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (type === "bar") {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  const range = max - min;
  const toY = (value: number) => (range === 0 ? 50 : BOTTOM - ((value - min) / range) * (BOTTOM - TOP));
  const slot = 100 / Math.max(count, 1);
  const toX = (index: number) => (type === "bar" ? (index + 0.5) * slot : count === 1 ? 50 : (index / (count - 1)) * 100);
  const points = values.map((value, index) => ({ x: toX(index), y: toY(value) }));

  const write = (value: number) => formatValue(value, format);
  const summary =
    count === 0
      ? "No data."
      : `From ${write(first)} to ${write(last)}, low ${write(Math.min(...values))}, high ${write(Math.max(...values))}.`;

  function pick(clientX: number, element: HTMLElement) {
    if (!count) return;
    const box = element.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    setActive(type === "bar" ? Math.min(count - 1, Math.floor(fraction * count)) : Math.round(fraction * (count - 1)));
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (!count) return;
    const moves: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    if (event.key in moves) {
      event.preventDefault();
      setActive((current) => Math.min(count - 1, Math.max(0, (current ?? (moves[event.key]! > 0 ? -1 : count)) + moves[event.key]!)));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActive(event.key === "Home" ? 0 : count - 1);
    } else if (event.key === "Escape") {
      setActive(null);
    }
  }

  const activePoint = active === null ? null : points[active];
  const zeroY = toY(0);

  return (
    <div
      data-slot="sparkline"
      role={interactive ? "group" : "img"}
      aria-roledescription="sparkline"
      aria-label={[label, summary].filter(Boolean).join(". ")}
      tabIndex={interactive && count ? 0 : undefined}
      onPointerMove={interactive ? (event) => pick(event.clientX, event.currentTarget) : undefined}
      onPointerLeave={interactive ? () => setActive(null) : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      onBlur={interactive ? () => setActive(null) : undefined}
      className={cn("relative h-10 w-full min-w-12 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      {...props}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="block size-full overflow-visible">
        {type === "bar" ? (
          values.map((value, index) => {
            const top = Math.min(toY(value), zeroY);
            const height = Math.max(Math.abs(toY(value) - zeroY), 1.5);
            return (
              <rect
                key={index}
                x={index * slot + slot * 0.15}
                width={slot * 0.7}
                y={top}
                height={height}
                rx={Math.min(slot * 0.15, 1.5)}
                fill={stroke}
                className="transition-opacity duration-150"
                opacity={active === null || active === index ? 1 : 0.35}
              />
            );
          })
        ) : count ? (
          <>
            {type === "area" ? (
              <>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={stroke} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={stroke} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <path
                  d={`${curve === "smooth" ? smoothPath(points) : linearPath(points)} L${points[count - 1]!.x},100 L${points[0]!.x},100 Z`}
                  fill={`url(#${gradientId})`}
                />
              </>
            ) : null}
            <path
              d={curve === "smooth" ? smoothPath(points) : linearPath(points)}
              fill="none"
              stroke={stroke}
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </>
        ) : null}
      </svg>

      {/* Dots are HTML so they stay round however the SVG is stretched. */}
      {type !== "bar" && count && active === null ? (
        <span
          aria-hidden
          className="pointer-events-none absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${points[count - 1]!.x}%`, top: `${points[count - 1]!.y}%`, backgroundColor: stroke }}
        />
      ) : null}
      {activePoint && type !== "bar" ? (
        <span
          aria-hidden
          className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface shadow-sm"
          style={{ left: `${activePoint.x}%`, top: `${activePoint.y}%`, backgroundColor: stroke }}
        />
      ) : null}
      {activePoint && active !== null ? (
        <span
          data-slot="sparkline-tooltip"
          aria-hidden
          className="pointer-events-none absolute bottom-full z-10 mb-1.5 -translate-x-1/2 rounded-md border border-border bg-surface px-2 py-1 text-xs whitespace-nowrap text-fg shadow-raised"
          style={{ left: `${Math.min(88, Math.max(12, activePoint.x))}%` }}
        >
          {labels?.[active] ? <span className="mr-1.5 text-muted">{labels[active]}</span> : null}
          <span className="font-medium tabular-nums">{write(values[active]!)}</span>
        </span>
      ) : null}
      {interactive ? (
        <span aria-live="polite" className="sr-only">
          {active === null ? "" : `${labels?.[active] ? `${labels[active]}: ` : ""}${write(values[active]!)}`}
        </span>
      ) : null}
    </div>
  );
}

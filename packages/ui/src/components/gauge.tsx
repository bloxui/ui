import * as React from "react";
import { chartColor, formatValue, type FormatSettings, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";

export interface GaugeThreshold {
  /** The band runs up to this value. */
  upTo: number;
  color: string;
  /** Name of the band, e.g. "Healthy". Shown under the value. */
  label?: string;
}

export interface GaugeProps extends Omit<React.ComponentProps<"div">, "children">, FormatSettings {
  value: number;
  min?: number;
  max?: number;
  format?: ValueFormat;
  /** What is measured, e.g. "CPU". Shown under the value and used as the accessible name. */
  label?: string;
  /**
   * Colour bands in rising order, e.g. green up to 60, amber up to 85, red up to 100.
   * The value arc takes the colour of the band it falls in.
   */
  thresholds?: readonly GaugeThreshold[];
  /** Draw the bands as a thin scale around the arc. */
  showBands?: boolean;
  /** "arc" fills up to the value; "needle" points at it. */
  variant?: "arc" | "needle";
  /** Show min and max under the ends of the arc. */
  showRange?: boolean;
}

// Geometry in a 200 × 112 box: the arc's centre sits near the bottom edge.
const CX = 100;
const CY = 100;
const R = 80;

function point(fraction: number, radius: number) {
  const angle = Math.PI * (1 - fraction);
  return { x: CX + radius * Math.cos(angle), y: CY - radius * Math.sin(angle) };
}

function arc(from: number, to: number, radius: number) {
  const start = point(from, radius);
  const end = point(to, radius);
  return `M${start.x},${start.y} A${radius},${radius} 0 0 1 ${end.x},${end.y}`;
}

/** A half-circle meter for one value in a known range: CPU load, a credit score, a goal. */
export function Gauge({
  value,
  min = 0,
  max = 100,
  format = "number",
  locale,
  currency,
  label,
  thresholds,
  showBands = false,
  variant = "arc",
  showRange = true,
  className,
  ...props
}: GaugeProps) {
  const write = (number: number) => formatValue(number, format, { locale, currency });
  const span = max - min || 1;
  const fraction = Math.min(Math.max((value - min) / span, 0), 1);
  const band = thresholds?.find((threshold) => value <= threshold.upTo) ?? thresholds?.[thresholds.length - 1];
  const color = band?.color ?? chartColor(0);
  const needleTip = point(fraction, R - 14);

  const reading = (
    <>
      <span className="text-2xl font-semibold tracking-tight tabular-nums">{write(value)}</span>
      {label || band?.label ? (
        <span className="text-xs text-muted">
          {label}
          {label && band?.label ? " · " : null}
          {/* Text stays in the text colour (amber text fails contrast); a dot carries the band colour. */}
          {band?.label ? (
            <span className="inline-flex items-center gap-1 font-medium text-fg">
              <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
              {band.label}
            </span>
          ) : null}
        </span>
      ) : null}
    </>
  );

  return (
    <div
      data-slot="gauge"
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${write(value)}${band?.label ? `, ${band.label}` : ""}`}
      className={cn("relative w-full max-w-60", className)}
      {...props}
    >
      <div className="relative">
        <svg viewBox="0 0 200 112" aria-hidden className="block w-full overflow-visible">
          {showBands && thresholds?.length
            ? thresholds.map((threshold, index) => {
                const from = index === 0 ? 0 : (thresholds[index - 1]!.upTo - min) / span;
                const to = Math.min((threshold.upTo - min) / span, 1);
                return (
                  <path
                    key={index}
                    d={arc(Math.max(from, 0) + 0.004, to - 0.004, R + 13)}
                    fill="none"
                    stroke={threshold.color}
                    strokeWidth={4}
                    strokeLinecap="round"
                    opacity={0.85}
                  />
                );
              })
            : null}
          <path d={arc(0, 1, R)} fill="none" stroke="var(--bx-neutral-soft)" strokeWidth={16} strokeLinecap="round" />
          {variant === "arc" ? (
            fraction > 0 ? (
              <path
                d={arc(0, 1, R)}
                fill="none"
                stroke={color}
                strokeWidth={16}
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${fraction * 100} 100`}
                className="motion-safe:transition-[stroke-dasharray] motion-safe:duration-700 motion-safe:ease-out"
              />
            ) : null
          ) : (
            <>
              <line
                x1={CX}
                y1={CY}
                x2={needleTip.x}
                y2={needleTip.y}
                stroke="var(--bx-fg)"
                strokeWidth={3}
                strokeLinecap="round"
                className="motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out"
              />
              <circle cx={CX} cy={CY} r={7} fill="var(--bx-fg)" />
              <circle cx={CX} cy={CY} r={3} fill="var(--bx-surface)" />
            </>
          )}
        </svg>
        {variant === "arc" ? (
          // Inside the arc, on the baseline of its bowl.
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center text-center">{reading}</div>
        ) : null}
      </div>

      {showRange ? (
        <div className="mt-1 flex justify-between px-1 text-xs text-muted tabular-nums">
          <span>{write(min)}</span>
          <span>{write(max)}</span>
        </div>
      ) : null}
      {variant === "needle" ? <div className="mt-1 flex flex-col items-center text-center">{reading}</div> : null}
    </div>
  );
}

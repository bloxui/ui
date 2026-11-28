"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export type UptimeStatus = "up" | "degraded" | "down" | "none";

export interface UptimeDay {
  /** What the block stands for, e.g. "12 Mar" or "14:00". */
  label: string;
  status: UptimeStatus;
  /** Extra detail shown on hover, e.g. "18 min outage in eu-west". */
  note?: string;
}

export interface UptimeTrackerProps extends React.ComponentProps<"div"> {
  data: readonly UptimeDay[];
  /** Words for each status, shown on hover and read by screen readers. */
  statusLabels?: Partial<Record<UptimeStatus, string>>;
  /** Show the uptime percentage and the period above the blocks. */
  showSummary?: boolean;
  /** Name of what is tracked, e.g. "API". */
  label?: string;
}

const statusColor: Record<UptimeStatus, string> = {
  up: "bg-success",
  degraded: "bg-warning",
  down: "bg-danger",
  none: "bg-neutral-soft",
};

const defaultLabels: Record<UptimeStatus, string> = {
  up: "Operational",
  degraded: "Degraded",
  down: "Outage",
  none: "No data",
};

/**
 * Share of tracked periods that were up. A degraded period counts as up (the service
 * answered); periods with no data are left out rather than counted as failures.
 */
export function uptimePercent(data: readonly UptimeDay[]) {
  const tracked = data.filter((day) => day.status !== "none");
  if (!tracked.length) return undefined;
  return (tracked.filter((day) => day.status !== "down").length / tracked.length) * 100;
}

/** A row of blocks, one per day or hour, coloured by status: the uptime strip of a status page. */
export function UptimeTracker({ data, statusLabels, showSummary = true, label, className, ...props }: UptimeTrackerProps) {
  const [active, setActive] = React.useState<number | null>(null);
  const words = { ...defaultLabels, ...statusLabels };
  const percent = uptimePercent(data);
  const percentText = percent === undefined ? "No data" : `${percent >= 99.95 ? "100" : percent.toFixed(2).replace(/\.?0+$/, "")}% uptime`;
  const incidents = data.filter((day) => day.status === "down" || day.status === "degraded").length;
  const count = data.length;

  function onKeyDown(event: React.KeyboardEvent) {
    if (!count) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      setActive((current) => Math.min(count - 1, Math.max(0, (current ?? (step > 0 ? -1 : count)) + step)));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActive(event.key === "Home" ? 0 : count - 1);
    } else if (event.key === "Escape") {
      setActive(null);
    }
  }

  const focus = active === null ? null : data[active];

  return (
    <div data-slot="uptime-tracker" className={cn("grid gap-2", className)} {...props}>
      {showSummary ? (
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="font-medium">{label}</span>
          <span className="text-muted">
            <span className="font-medium text-fg tabular-nums">{percentText}</span>
            {count ? ` · ${incidents} ${incidents === 1 ? "incident" : "incidents"}` : null}
          </span>
        </div>
      ) : null}

      <div
        role="group"
        aria-roledescription="uptime tracker"
        aria-label={`${label ? `${label}: ` : ""}${percentText}, ${incidents} ${incidents === 1 ? "incident" : "incidents"} in ${count} periods. Use the arrow keys to read each one.`}
        tabIndex={count ? 0 : undefined}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="relative flex h-8 gap-px rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:gap-0.5"
      >
        {data.map((day, index) => (
          <span
            key={`${day.label}-${index}`}
            onPointerEnter={() => setActive(index)}
            className={cn(
              "h-full min-w-0.5 flex-1 rounded-[2px] transition-[opacity,transform] duration-150",
              statusColor[day.status],
              active === index ? "scale-y-110" : active !== null && "opacity-60",
            )}
          />
        ))}
        {focus && active !== null ? (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full z-10 mb-2 grid -translate-x-1/2 gap-0.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs whitespace-nowrap text-fg shadow-raised"
            style={{ left: `${Math.min(Math.max(((active + 0.5) / count) * 100, 12), 88)}%` }}
          >
            <span className="font-medium">{focus.label}</span>
            <span className="flex items-center gap-1.5 text-muted">
              <span className={cn("size-2 rounded-full", statusColor[focus.status])} />
              {words[focus.status]}
            </span>
            {focus.note ? <span className="text-muted">{focus.note}</span> : null}
          </span>
        ) : null}
      </div>

      <span aria-live="polite" className="sr-only">
        {focus ? `${focus.label}: ${words[focus.status]}${focus.note ? `. ${focus.note}` : ""}` : ""}
      </span>

      {count ? (
        <div className="flex justify-between text-xs text-muted">
          <span>{data[0]!.label}</span>
          <span>{data[count - 1]!.label}</span>
        </div>
      ) : null}
    </div>
  );
}

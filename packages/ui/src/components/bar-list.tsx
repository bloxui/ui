"use client";

import * as React from "react";
import { chartColor, formatValue, type FormatSettings, type ValueFormat } from "../lib/chart-format";
import { cn } from "../lib/cn";

export interface BarListItem {
  name: string;
  value: number;
  /** Makes the row a link. */
  href?: string;
  /** Shown before the name, e.g. a flag or a favicon. */
  icon?: React.ReactNode;
}

export interface BarListProps extends Omit<React.ComponentProps<"div">, "onSelect">, FormatSettings {
  data: readonly BarListItem[];
  format?: ValueFormat;
  /** "desc" puts the largest first. "none" keeps the order given. */
  sort?: "desc" | "asc" | "none";
  /** Bar colour. Defaults to the first chart colour, kept light so the text stays readable. */
  color?: string;
  /** Show each row's share of the total after its value. */
  showShare?: boolean;
  /** Show only this many rows, with a button for the rest. */
  limit?: number;
  /** Makes each row a button. */
  onSelect?: (item: BarListItem) => void;
  /** Heading for the name column, e.g. "Page". */
  nameLabel?: React.ReactNode;
  /** Heading for the value column, e.g. "Visitors". */
  valueLabel?: React.ReactNode;
}

/** A ranked list with a bar behind each row: top pages, countries, referrers or products. */
export function BarList({
  data,
  format = "number",
  locale,
  currency,
  sort = "desc",
  color = chartColor(0),
  showShare = false,
  limit,
  onSelect,
  nameLabel,
  valueLabel,
  className,
  ...props
}: BarListProps) {
  const [expanded, setExpanded] = React.useState(false);
  const write = (value: number) => formatValue(value, format, { locale, currency });

  const rows = React.useMemo(() => {
    const copy = [...data];
    if (sort === "desc") copy.sort((a, b) => b.value - a.value);
    if (sort === "asc") copy.sort((a, b) => a.value - b.value);
    return copy;
  }, [data, sort]);
  const max = Math.max(0, ...rows.map((row) => row.value));
  const total = rows.reduce((sum, row) => sum + Math.max(row.value, 0), 0);
  const visible = limit && !expanded ? rows.slice(0, limit) : rows;

  return (
    <div data-slot="bar-list" className={cn("grid gap-1.5 text-sm", className)} {...props}>
      {nameLabel || valueLabel ? (
        <div className="flex items-center justify-between px-2 pb-1 text-xs font-medium text-muted">
          <span>{nameLabel}</span>
          <span>{valueLabel}</span>
        </div>
      ) : null}
      <ul className="grid gap-1.5">
        {visible.map((row) => {
          const width = max > 0 ? Math.max((Math.max(row.value, 0) / max) * 100, 1) : 0;
          const share = total ? `${Math.round((row.value / total) * 1000) / 10}%` : "0%";
          const content = (
            <>
              {/* The bar sits behind the text; the soft colour keeps the name readable on top. */}
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 rounded-md opacity-20 transition-opacity duration-150 group-hover:opacity-30"
                style={{ width: `${width}%`, backgroundColor: color }}
              />
              <span className="relative flex min-w-0 flex-1 items-center gap-2 truncate [&_svg]:size-4 [&_svg]:shrink-0">
                {row.icon}
                <span className="truncate">{row.name}</span>
              </span>
              <span className="relative font-medium tabular-nums">{write(row.value)}</span>
              {showShare ? <span className="relative w-12 text-right text-xs text-muted tabular-nums">{share}</span> : null}
            </>
          );
          const rowClass =
            "group relative flex h-8 w-full items-center gap-3 rounded-md px-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring";
          return (
            <li key={row.name}>
              {row.href ? (
                <a href={row.href} className={cn(rowClass, "hover:bg-neutral-soft/60")}>
                  {content}
                </a>
              ) : onSelect ? (
                <button type="button" onClick={() => onSelect(row)} className={cn(rowClass, "cursor-pointer hover:bg-neutral-soft/60")}>
                  {content}
                </button>
              ) : (
                <div className={rowClass}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      {limit && rows.length > limit ? (
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          className="justify-self-start rounded-md px-2 py-1 text-xs font-medium text-brand-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {expanded ? "Show less" : `Show all ${rows.length}`}
        </button>
      ) : null}
    </div>
  );
}

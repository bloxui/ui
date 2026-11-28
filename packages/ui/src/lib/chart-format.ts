/** Number formats and colours shared by the charts, sparklines and KPI cards. */

/** Number of validated series colours (--bx-chart-1 … --bx-chart-8). */
export const CHART_COLOR_COUNT = 8;

/**
 * How a value is written:
 * - "number": 12,480
 * - "compact": 12.5K
 * - "percent": 12.5% (the value is already a percentage, not a ratio)
 * - "currency": $12,480
 * - "compact-currency": $12.5K
 * - any Intl.NumberFormat options, or your own function
 */
export type ValueFormat =
  | "number"
  | "compact"
  | "percent"
  | "currency"
  | "compact-currency"
  | Intl.NumberFormatOptions
  | ((value: number) => string);

export interface FormatSettings {
  /** Fixed by default so server and client render the same text. */
  locale?: string;
  /** ISO code used by the currency formats, e.g. "USD" or "INR". */
  currency?: string;
}

const formatters = new Map<string, Intl.NumberFormat>();

function numberFormat(locale: string, options: Intl.NumberFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options);
    formatters.set(key, formatter);
  }
  return formatter;
}

function presetOptions(format: Exclude<ValueFormat, Intl.NumberFormatOptions | ((value: number) => string)>, currency: string) {
  switch (format) {
    case "compact":
      return { notation: "compact", maximumFractionDigits: 1 } satisfies Intl.NumberFormatOptions;
    case "percent":
      return { maximumFractionDigits: 1 } satisfies Intl.NumberFormatOptions;
    case "currency":
      return { style: "currency", currency, maximumFractionDigits: 2, minimumFractionDigits: 0 } satisfies Intl.NumberFormatOptions;
    case "compact-currency":
      return { style: "currency", currency, notation: "compact", maximumFractionDigits: 1, minimumFractionDigits: 0 } satisfies Intl.NumberFormatOptions;
    default:
      return { maximumFractionDigits: 2 } satisfies Intl.NumberFormatOptions;
  }
}

/** Writes a number in one of the chart formats. Non-finite values come back as "–". */
export function formatValue(value: number, format: ValueFormat = "number", { locale = "en-US", currency = "USD" }: FormatSettings = {}) {
  if (!Number.isFinite(value)) return "–";
  if (typeof format === "function") return format(value);
  if (typeof format === "object") return numberFormat(locale, format).format(value);
  const text = numberFormat(locale, presetOptions(format, currency)).format(value);
  return format === "percent" ? `${text}%` : text;
}

/** The nth palette colour (0-based). Past the eighth, the last colour repeats rather than cycling. */
export function chartColor(index: number) {
  return `var(--bx-chart-${Math.min(Math.max(Math.trunc(index), 0) + 1, CHART_COLOR_COUNT)})`;
}

/** Change from `previous` to `current` in percent, or undefined when there is no fair comparison. */
export function percentChange(current: number, previous: number) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return undefined;
  return ((current - previous) / Math.abs(previous)) * 100;
}

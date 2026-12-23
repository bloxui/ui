import { cn } from "../lib/cn";
import { CheckIcon, MinusIcon } from "../lib/icons";

export interface ComparisonRow {
  feature: string;
  /** One value per column. "yes" shows a tick and "no" a dash; anything else is shown as it is. */
  values: string[];
}

export interface ComparisonBlockProps {
  id?: string;
  title?: string;
  description?: string;
  /** What is compared, e.g. your product and the alternatives. */
  columns?: string[];
  /** Which column to highlight, counting from 0. Pass null for none. */
  highlight?: number | null;
  rows?: ComparisonRow[];
}

const defaultColumns = ["Nimbus", "Spreadsheets", "Classic analytics"];

const defaultRows: ComparisonRow[] = [
  { feature: "Set up in minutes", values: ["yes", "no", "no"] },
  { feature: "Funnels and retention", values: ["yes", "no", "yes"] },
  { feature: "No cookie banner needed", values: ["yes", "yes", "no"] },
  { feature: "SQL on every chart", values: ["yes", "no", "no"] },
  { feature: "Price for 1M events", values: ["$49 a month", "Free", "$300+ a month"] },
];

function Value({ value }: { value: string }) {
  const word = value.trim().toLowerCase();
  if (word === "yes") {
    return (
      <>
        <CheckIcon aria-hidden="true" className="mx-auto size-5 text-success-text" />
        <span className="sr-only">Yes</span>
      </>
    );
  }
  if (word === "no" || word === "") {
    return (
      <>
        <MinusIcon aria-hidden="true" className="mx-auto size-5 text-muted" />
        <span className="sr-only">No</span>
      </>
    );
  }
  return <span className="text-sm font-medium">{value}</span>;
}

/** A table comparing your product with the alternatives, feature by feature. */
export function ComparisonBlock({
  id = "compare",
  title = "How Nimbus compares",
  description = "What you get with Nimbus, next to the tools teams usually start with.",
  columns = defaultColumns,
  highlight = 0,
  rows = defaultRows,
}: ComparisonBlockProps) {
  const headingId = `${id}-heading`;
  const marked = (index: number) => highlight === index;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="mx-auto max-w-2xl space-y-3 text-center">
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
        </header>
        {/* Scrolls sideways on narrow screens instead of squeezing the columns. */}
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table aria-labelledby={headingId} className="w-full min-w-[36rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-border">
                <td className="w-2/5 p-4" />
                {columns.map((column, index) => (
                  <th key={`${index}-${column}`} scope="col" className={cn("p-4 text-center text-sm font-semibold", marked(index) && "bg-brand-soft text-brand-text")}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={`${rowIndex}-${row.feature}`} className="border-b border-border last:border-0">
                  <th scope="row" className="p-4 text-sm font-medium">
                    {row.feature}
                  </th>
                  {columns.map((column, index) => (
                    <td key={`${index}-${column}`} className={cn("p-4 text-center", marked(index) && "bg-brand-soft/60")}>
                      <Value value={row.values[index] ?? ""} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

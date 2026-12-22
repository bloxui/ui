export interface Stat {
  /** The figure, already formatted, e.g. "4,000+" or "99.99%". */
  value: string;
  label: string;
  description?: string;
}

export interface StatsBlockProps {
  id?: string;
  title?: string;
  description?: string;
  stats?: Stat[];
}

const defaultStats: Stat[] = [
  { value: "4,000+", label: "Teams", description: "from startups to public companies" },
  { value: "12B", label: "Events a month", description: "collected at the edge" },
  { value: "99.99%", label: "Uptime", description: "over the last twelve months" },
  { value: "< 1 s", label: "Query time", description: "for 95% of dashboards" },
];

/** A row of headline numbers with a label and a short note each. */
export function StatsBlock({
  id = "stats",
  title = "Numbers that speak for themselves",
  description = "Built to handle the traffic of the biggest launches, and fast enough that nobody waits for a chart.",
  stats = defaultStats,
}: StatsBlockProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="max-w-2xl space-y-3">
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
        </header>
        <dl className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div key={`${index}-${stat.label}`} className="flex flex-col gap-1 bg-surface p-6">
              <dt className="order-2 text-sm font-medium">{stat.label}</dt>
              <dd className="order-1 text-4xl font-bold tracking-tight text-brand-text">{stat.value}</dd>
              {stat.description ? <dd className="order-3 text-sm text-muted">{stat.description}</dd> : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

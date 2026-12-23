import { Badge } from "../components/badge";

export type ChangeKind = "new" | "improved" | "fixed";

export interface ChangelogEntry {
  /** e.g. "2.4". Shown before the date. */
  version?: string;
  /** Written as YYYY-MM-DD. */
  date: string;
  title: string;
  description: string;
  kind?: ChangeKind;
}

export interface ChangelogBlockProps {
  id?: string;
  title?: string;
  description?: string;
  entries?: ChangelogEntry[];
  /** Heading level of the section title: h1 on a changelog page, h2 inside another page. */
  headingLevel?: "h1" | "h2";
}

const defaultEntries: ChangelogEntry[] = [
  { version: "2.4", date: "2026-03-10", kind: "new", title: "SQL on every chart", description: "Open any chart as a query, change it, and save it back as a chart the whole team can use." },
  { version: "2.3", date: "2026-02-18", kind: "improved", title: "Dashboards load twice as fast", description: "A new cache in front of the query engine means most dashboards now open in under half a second." },
  { version: "2.2", date: "2026-01-29", kind: "fixed", title: "Time zones in weekly reports", description: "Weekly reports now start on the day and in the time zone set for your workspace." },
];

const kinds: Record<ChangeKind, { label: string; tone: "brand" | "success" | "neutral" }> = {
  new: { label: "New", tone: "brand" },
  improved: { label: "Improved", tone: "success" },
  fixed: { label: "Fixed", tone: "neutral" },
};

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** What changed and when: dated releases on a timeline, each with a title, a short note and its kind. */
export function ChangelogBlock({
  id = "changelog",
  title = "Changelog",
  description = "New features, improvements and fixes, as they ship.",
  entries = defaultEntries,
  headingLevel: Heading = "h2",
}: ChangelogBlockProps) {
  const headingId = `${id}-heading`;
  const EntryHeading = Heading === "h1" ? "h2" : "h3";
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-3xl space-y-12">
        <header className="space-y-3">
          <Heading id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</Heading>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
        </header>
        <ol className="space-y-10 border-l border-border pl-6 sm:pl-8">
          {entries.map((entry, index) => {
            const kind = entry.kind ? kinds[entry.kind] : null;
            return (
              <li key={`${index}-${entry.title}`} className="relative space-y-2">
                <span aria-hidden="true" className="absolute top-1.5 -left-[1.8rem] size-3 rounded-full border-2 border-bg bg-brand sm:-left-[2.3rem]" />
                <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                  {entry.version ? <span className="font-mono font-medium text-fg">v{entry.version}</span> : null}
                  <time dateTime={entry.date}>{dateFormat.format(new Date(entry.date))}</time>
                  {kind ? (
                    <Badge variant="soft" tone={kind.tone} size="sm">
                      {kind.label}
                    </Badge>
                  ) : null}
                </p>
                <EntryHeading className="text-lg font-semibold text-pretty">{entry.title}</EntryHeading>
                <p className="text-pretty text-muted">{entry.description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

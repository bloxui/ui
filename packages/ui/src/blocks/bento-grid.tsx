import * as React from "react";
import { Avatar, AvatarGroup } from "../components/avatar";
import { Badge } from "../components/badge";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";

export interface BentoItem {
  title: string;
  description: string;
  /** Something to look at above the text: a small chart, a list, a screenshot. */
  visual?: React.ReactNode;
  /** How many of the three columns it spans on wide screens. */
  span?: 1 | 2;
}

export interface BentoGridBlockProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: BentoItem[];
}

const spans = { 1: "lg:col-span-1", 2: "lg:col-span-2" } as const;

const bars = [38, 52, 44, 63, 58, 72, 66, 81, 77, 92];

function ChartVisual() {
  return (
    <div className="flex h-36 items-end gap-2 rounded-xl border border-border bg-sunken p-4">
      {bars.map((height, index) => (
        <div
          key={index}
          className={cn("flex-1 rounded-t-md", index === bars.length - 1 ? "bg-brand" : "bg-brand/25")}
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  );
}

function TeamVisual() {
  return (
    <div className="flex h-36 flex-col justify-center gap-4 rounded-xl border border-border bg-sunken p-4">
      <AvatarGroup size="md" max={5}>
        {["Maya Chen", "Leo Park", "Sara Ali", "Tom Reyes", "Ines Duarte", "Kai Moreau"].map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>
      <p className="text-sm text-muted">
        <span className="font-medium text-fg">Maya</span> shared “Activation funnel” with the team
      </p>
    </div>
  );
}

function AlertsVisual() {
  const alerts = [
    { label: "Sign-ups up 24%", tone: "success" as const },
    { label: "Checkout errors spiking", tone: "danger" as const },
    { label: "Weekly report sent", tone: "neutral" as const },
  ];
  return (
    <ul className="flex h-36 flex-col justify-center gap-2 rounded-xl border border-border bg-sunken p-4">
      {alerts.map((alert) => (
        <li key={alert.label} className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2 text-sm shadow-xs">
          {alert.label}
          <Badge size="sm" tone={alert.tone}>{alert.tone === "danger" ? "Alert" : alert.tone === "success" ? "Trend" : "Done"}</Badge>
        </li>
      ))}
    </ul>
  );
}

function PrivacyVisual() {
  return (
    <ul className="grid h-36 content-center gap-2.5 rounded-xl border border-border bg-sunken p-4 text-sm">
      {["No cookies", "No personal data", "Hosted in the EU"].map((item) => (
        <li key={item} className="flex items-center gap-2">
          <span className="flex size-5 items-center justify-center rounded-full bg-success-soft text-success-text">
            <CheckIcon className="size-3.5" />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

function SqlVisual() {
  return (
    <pre className="h-36 overflow-hidden rounded-xl border border-border bg-sunken p-4 font-mono text-xs leading-6 text-muted">
      <code>
        <span className="text-brand-text">select</span> page, count(*) <span className="text-brand-text">as</span> views{"\n"}
        <span className="text-brand-text">from</span> events{"\n"}
        <span className="text-brand-text">where</span> day &gt; now() - <span className="text-success-text">interval &apos;7 days&apos;</span>{"\n"}
        <span className="text-brand-text">group by</span> page <span className="text-brand-text">order by</span> views <span className="text-brand-text">desc</span>
      </code>
    </pre>
  );
}

function ReachVisual() {
  return (
    <dl className="grid h-36 grid-cols-2 content-center gap-4 rounded-xl border border-border bg-sunken p-4">
      {[
        ["4,000+", "teams"],
        ["60", "countries"],
      ].map(([value, label]) => (
        <div key={label}>
          <dt className="sr-only">{label}</dt>
          <dd className="text-3xl font-bold tracking-tight">{value}</dd>
          <dd className="text-sm text-muted">{label}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The built-in tile visuals, to reuse with your own tiles: `visual: bentoVisuals.chart`. */
export const bentoVisuals = {
  chart: <ChartVisual />,
  team: <TeamVisual />,
  alerts: <AlertsVisual />,
  sql: <SqlVisual />,
  privacy: <PrivacyVisual />,
  reach: <ReachVisual />,
};

const defaultItems: BentoItem[] = [
  { title: "Real-time dashboards", description: "Watch launches land as they happen, with numbers that update every second.", visual: bentoVisuals.chart, span: 2 },
  { title: "Made for teams", description: "Share any view with a link, and discuss it right where the data is.", visual: bentoVisuals.team },
  { title: "Alerts that matter", description: "Get told about real changes, not noise, in Slack or by email.", visual: bentoVisuals.alerts },
  { title: "SQL when you want it", description: "Every chart is a query you can open, change and save as your own.", visual: bentoVisuals.sql, span: 2 },
  { title: "Privacy built in", description: "Measure everything without tracking anyone.", visual: bentoVisuals.privacy, span: 2 },
  { title: "Loved by 4,000 teams", description: "From two-person startups to public companies, in 60 countries.", visual: bentoVisuals.reach },
];

/** Product highlights as a grid of tiles in two sizes, each with a small visual. */
export function BentoGridBlock({
  id = "product",
  eyebrow = "Product",
  title = "One place for every product question",
  description = "Dashboards, alerts and raw SQL share the same data, so everyone works from the same numbers.",
  items = defaultItems,
}: BentoGridBlockProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-sunken px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="max-w-2xl space-y-4">
          {eyebrow ? <Badge tone="brand" className="rounded-full">{eyebrow}</Badge> : null}
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
        </header>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <li
              key={`${index}-${item.title}`}
              className={cn("flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-xs", spans[item.span ?? 1], item.span === 2 && "sm:col-span-2")}
            >
              {item.visual ? <div aria-hidden="true">{item.visual}</div> : null}
              <div className="space-y-1.5">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm leading-6 text-muted">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

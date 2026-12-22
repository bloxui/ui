import * as React from "react";
import { Badge } from "../components/badge";
import { CodeIcon, GlobeIcon, LayersIcon, ShieldIcon, UsersIcon, ZapIcon } from "../lib/icons";

export interface Feature {
  /** An icon, sized and coloured for you. */
  icon?: React.ReactNode;
  title: string;
  description: string;
}

export interface FeaturesBlockProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  features?: Feature[];
}

const defaultFeatures: Feature[] = [
  { icon: <ZapIcon />, title: "Live in minutes", description: "Add one script tag or the SDK and see your first events before your coffee cools." },
  { icon: <LayersIcon />, title: "Every view you need", description: "Funnels, retention, paths and dashboards from the same events, without extra setup." },
  { icon: <UsersIcon />, title: "Built for the whole team", description: "Share boards, leave comments and set alerts so product, design and growth stay in step." },
  { icon: <ShieldIcon />, title: "Private by default", description: "No cookies, no personal data stored, and EU hosting. Compliant without a consent banner." },
  { icon: <CodeIcon />, title: "An API for everything", description: "Query any metric over REST or SQL, and stream raw events to your own warehouse." },
  { icon: <GlobeIcon />, title: "Fast everywhere", description: "Collected at the edge in 30 regions, so tracking never slows your pages down." },
];

/** A grid of product features, each with an icon, a title and a short description. */
export function FeaturesBlock({
  id = "features",
  eyebrow = "Features",
  title = "Everything you need to understand your product",
  description = "From the first event to the board meeting, one tool answers the questions your team asks every day.",
  features = defaultFeatures,
}: FeaturesBlockProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-14">
        <header className="mx-auto max-w-2xl space-y-4 text-center">
          {eyebrow ? <Badge tone="brand" className="rounded-full">{eyebrow}</Badge> : null}
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
        </header>
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <li key={`${index}-${feature.title}`} className="space-y-3">
              {feature.icon ? (
                <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-text [&_svg]:size-5">
                  {feature.icon}
                </span>
              ) : null}
              <h3 className="text-base font-semibold">{feature.title}</h3>
              <p className="text-sm leading-6 text-muted">{feature.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import type * as React from "react";
import { Badge } from "../components/badge";
import { Button } from "../components/button";

export interface HeroSectionBlockProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  /** Pass null to show only the main button. */
  secondaryHref?: string | null;
  /** A short line under the buttons. Pass an empty string to hide it. */
  note?: string;
  /** Shown beside the text, e.g. a product screenshot. Defaults to a sketch of an app window. */
  visual?: React.ReactNode;
  /** The title's heading level: h1 when this is the page's main heading, h2 further down a page. */
  headingLevel?: "h1" | "h2";
}

/** A responsive marketing hero with a clear primary action and product preview. */
export function HeroSectionBlock({
  eyebrow = "Introducing Blox UI",
  title = "Build interfaces that feel like you.",
  description = "A thoughtful set of accessible components and ready-made blocks to help you ship polished products faster.",
  primaryLabel = "Get started",
  primaryHref = "#get-started",
  secondaryLabel = "Explore components",
  secondaryHref = "#components",
  note = "Free and open source · Built for React",
  visual,
  headingLevel: Heading = "h1",
}: HeroSectionBlockProps) {
  return (
    <section className="relative isolate overflow-hidden bg-bg px-6 py-20 sm:py-28 lg:py-32">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(ellipse_at_top,var(--color-brand-soft),transparent_65%)]" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-7">
          <Badge tone="brand" className="rounded-full px-3 py-1">{eyebrow}</Badge>
          <div className="space-y-5">
            <Heading className="max-w-2xl text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">{title}</Heading>
            <p className="max-w-xl text-lg leading-8 text-muted">{description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><a href={primaryHref}>{primaryLabel} <span aria-hidden="true">→</span></a></Button>
            {secondaryHref ? <Button asChild size="lg" variant="outline" tone="neutral"><a href={secondaryHref}>{secondaryLabel}</a></Button> : null}
          </div>
          {note ? <p className="text-sm text-muted">{note}</p> : null}
        </div>
        {visual ? <div className="relative mx-auto w-full max-w-xl">{visual}</div> : (
        <div className="relative mx-auto w-full max-w-lg">
          <div aria-hidden="true" className="absolute -inset-4 rounded-[2rem] bg-brand-soft/70 blur-2xl" />
          <div className="relative rounded-2xl border border-border bg-surface p-3 shadow-raised sm:p-5">
            <div className="flex items-center gap-2 border-b border-border px-2 pb-4">
              <span className="size-2.5 rounded-full bg-danger" /><span className="size-2.5 rounded-full bg-warning" /><span className="size-2.5 rounded-full bg-success" />
              <span className="ml-auto text-xs text-muted">your-next-project.tsx</span>
            </div>
            <div className="grid gap-4 p-3 sm:p-5">
              <div className="h-3 w-1/3 rounded bg-brand/70" />
              <div className="h-3 w-4/5 rounded bg-border-strong" />
              <div className="h-3 w-2/3 rounded bg-border-strong" />
              <div className="grid grid-cols-2 gap-3 pt-3">
                <div className="h-24 rounded-xl border border-border bg-sunken" />
                <div className="h-24 rounded-xl border border-border bg-sunken" />
              </div>
              <div className="flex gap-3 pt-2"><div className="h-9 w-28 rounded-lg bg-brand" /><div className="h-9 w-24 rounded-lg border border-border" /></div>
            </div>
          </div>
        </div>
        )}
      </div>
    </section>
  );
}

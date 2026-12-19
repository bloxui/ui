import { Button } from "../components/button";
import { ArrowRightIcon } from "../lib/icons";

export interface CtaBlockProps {
  id?: string;
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  /** Pass null to show only the main button. */
  secondaryHref?: string | null;
  /** A short line under the buttons, e.g. "No card needed". */
  note?: string;
}

/** A closing call to action on a brand-coloured panel, with one or two buttons. */
export function CtaBlock({
  id = "cta",
  title = "Start understanding your product today",
  description = "Set up in minutes and see your first insights before the end of the day. Free for 14 days, no card needed.",
  primaryLabel = "Start free trial",
  primaryHref = "#get-started",
  secondaryLabel = "Talk to sales",
  secondaryHref = "#contact",
  note = "Free for 14 days · No card needed · Cancel any time",
}: CtaBlockProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-16 sm:px-6 sm:py-20">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand px-6 py-16 text-center text-brand-fg shadow-raised sm:px-12 sm:py-20">
        {/* Soft light from the top and a faint grid, so the panel has depth in any brand colour. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,rgb(255_255_255/0.22),transparent)]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--color-brand-fg)_8%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--color-brand-fg)_8%,transparent)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(70%_70%_at_50%_30%,black,transparent)]" />
        <div className="mx-auto max-w-2xl space-y-6">
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty opacity-85">{description}</p> : null}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {/* Swaps the brand colours, so the main button stands out on the brand panel. */}
            <Button
              asChild
              size="lg"
              rightIcon={<ArrowRightIcon />}
              className="[--t-fg:var(--color-brand)] [--t-hover:color-mix(in_oklab,var(--color-brand-fg),var(--color-brand)_12%)] [--t:var(--color-brand-fg)] focus-visible:ring-brand-fg focus-visible:ring-offset-brand"
            >
              <a href={primaryHref}>{primaryLabel}</a>
            </Button>
            {secondaryHref ? (
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="text-brand-fg ring-1 ring-brand-fg/40 hover:bg-brand-fg/10 focus-visible:ring-2 focus-visible:ring-brand-fg focus-visible:ring-offset-brand"
              >
                <a href={secondaryHref}>{secondaryLabel}</a>
              </Button>
            ) : null}
          </div>
          {note ? <p className="text-sm opacity-75">{note}</p> : null}
        </div>
      </div>
    </section>
  );
}

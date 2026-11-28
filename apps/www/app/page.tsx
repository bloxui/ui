import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@blox-ui/ui";
import { CopyButton } from "@/components/docs/copy-button";
import { ExampleCards } from "@/components/home/example-cards";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { blocks } from "@/lib/blocks";
import { chartSections } from "@/lib/chart-gallery";
import { getComponentList } from "@/lib/docs";

const initCommand = "npx @bloxui/cli init";

export default function HomePage() {
  // Counted from the registry and galleries, so the numbers stay true as things are added.
  const componentCount = getComponentList().length;
  const chartCount = new Set(chartSections.flatMap((section) => section.variants.flatMap((variant) => variant.components))).size;
  const blockCount = Object.keys(blocks).length;
  const stats = [
    { value: componentCount, label: "components" },
    { value: chartCount, label: "charts" },
    { value: blockCount, label: "ready-made screens" },
    { value: "MIT", label: "free and open source" },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 sm:px-6">
        <section className="relative isolate flex flex-col items-center gap-7 py-16 text-center sm:py-24">
          {/* A soft glow and a faint grid behind the heading; purely decorative. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-10 -z-10 h-136 overflow-hidden mask-[linear-gradient(to_bottom,black_55%,transparent)]"
          >
            <div className="absolute left-1/2 top-0 h-80 w-184 -translate-x-1/2 rounded-full bg-brand/20 blur-3xl dark:bg-brand/25" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--bx-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--bx-border)_1px,transparent_1px)] bg-size-[44px_44px] opacity-50 mask-[radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
          </div>

          <Link
            href="/charts"
            className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-medium shadow-xs backdrop-blur transition-colors outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="size-1.5 rounded-full bg-brand" aria-hidden />
            New: {chartCount} charts and an analytics dashboard
            <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <h1 className="max-w-5xl text-4xl font-bold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
            Everything your UI needs,{" "}
            {/* On wider screens the promise gets its own line. */}
            <br className="hidden sm:block" />
            <span className="bg-[linear-gradient(90deg,var(--bx-brand),var(--bx-chart-1))] bg-clip-text text-transparent">in one place.</span>
          </h1>

          <p className="max-w-2xl text-lg text-pretty text-muted sm:text-xl">
            Accessible React components, charts and ready-made screens. One command adds the code to your project, and from
            then on it&apos;s yours to change.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" tone="neutral">
              <Link href="/docs/installation">Get started</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" tone="neutral" rightIcon={<ArrowRight />}>
              <Link href="/docs/components/button">Browse components</Link>
            </Button>
            <div className="flex h-11 items-center gap-2 rounded-lg border border-border bg-sunken pr-1.5 pl-4 font-mono text-sm">
              <span aria-hidden className="text-muted">
                $
              </span>
              <code>{initCommand}</code>
              <CopyButton value={initCommand} label="Copy the install command" />
            </div>
          </div>

          <ul aria-label="What's included" className="mt-2 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-muted">
            {stats.map((stat) => (
              <li key={stat.label} className="flex items-baseline gap-1.5">
                <span className="text-base font-semibold text-fg tabular-nums">{stat.value}</span>
                {stat.label}
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Examples built with Blox UI" className="pb-16">
          <ExampleCards />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

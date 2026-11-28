import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { ChartGalleryCard } from "@/components/chart-gallery-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { chartSections } from "@/lib/chart-gallery";
import { toProjectImports } from "@/lib/docs";
import { highlight } from "@/lib/highlight";

export const metadata: Metadata = {
  title: "Charts",
  description: "Ready-made charts, sparklines, gauges and KPI cards. Preview each one, copy its code, or install it with the CLI.",
};

const variantCount = chartSections.reduce((total, section) => total + section.variants.length, 0);

export default async function ChartsPage() {
  // Read each variant's source at build time, written with the imports a project would use.
  const sections = await Promise.all(
    chartSections.map(async (section) => ({
      ...section,
      variants: await Promise.all(
        section.variants.map(async (variant) => {
          const source = readFileSync(join(process.cwd(), "chart-gallery", `${variant.id}.tsx`), "utf8").replace(/\r\n/g, "\n");
          const code = toProjectImports(source);
          return { ...variant, code, codeHtml: await highlight(code, "tsx") };
        }),
      ),
    })),
  );

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <header className="max-w-2xl space-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Charts</h1>
          <p className="text-lg text-muted">
            {variantCount} ready-made charts, sparklines, gauges and KPI cards. Hover them, open the code, and copy what you need, or
            install a component with the CLI.
          </p>
          <p className="text-sm text-muted">
            Every chart has its own page with the full API:{" "}
            <Link href="/docs/components/area-chart" className="font-medium text-brand-text hover:underline">
              start with Area Chart
            </Link>
            .
          </p>
        </header>

        <nav aria-label="Chart types" className="sticky top-14 z-10 -mx-4 overflow-x-auto border-y border-border bg-bg/90 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
          <ul className="flex gap-1 text-sm whitespace-nowrap">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="inline-flex rounded-md px-3 py-1.5 text-muted outline-none hover:bg-neutral-soft hover:text-fg focus-visible:ring-2 focus-visible:ring-ring">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {sections.map((section) => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-32 space-y-5">
            <div className="space-y-1">
              <h2 id={`${section.id}-title`} className="text-xl font-semibold tracking-tight">
                {section.title}
              </h2>
              <p className="text-sm text-muted">{section.description}</p>
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              {section.variants.map((variant) => (
                <ChartGalleryCard key={variant.id} {...variant} />
              ))}
            </div>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}

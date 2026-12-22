import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge, Card, CardDescription, CardHeader, CardTitle } from "@blox-ui/ui";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TemplateShot } from "@/components/templates/template-shot";
import { getTemplates } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Templates",
  description: "Whole Next.js apps built with Blox UI. Start one with a single command, with your own theme.",
};

export default function TemplatesPage() {
  const templates = getTemplates().filter((template) => template.listed);
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Templates</h1>
          <p className="max-w-2xl text-muted">
            Whole Next.js apps built with Blox UI. Start one with a single command, and add a theme from the{" "}
            <Link href="/themes" className="font-medium text-fg underline underline-offset-4 hover:text-brand">
              theme builder
            </Link>{" "}
            to make it yours.
          </p>
        </header>

        <ul className="grid gap-6">
          {templates.map((template) => (
            <li key={template.name}>
              <Link
                href={`/templates/${template.name}`}
                className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <Card interactive className="grid overflow-hidden md:grid-cols-[3fr_2fr]">
                  <div className="border-b border-border bg-sunken md:border-r md:border-b-0">
                    <TemplateShot name={template.name} page="overview" alt="" priority />
                  </div>
                  <CardHeader className="justify-center gap-3 p-6">
                    <CardTitle as="h2" className="flex items-center justify-between gap-2 text-xl">
                      {template.title}
                      <ArrowRight aria-hidden="true" className="size-4 text-muted transition-transform group-hover:translate-x-0.5" />
                    </CardTitle>
                    <CardDescription>{template.description}</CardDescription>
                    <div className="flex flex-wrap gap-2">
                      <Badge size="sm">Next.js</Badge>
                      <Badge size="sm">{template.pages.length} pages</Badge>
                      {template.blocks.length ? <Badge size="sm">{template.blocks.length} blocks</Badge> : null}
                      <Badge size="sm">{template.components.length} components</Badge>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            </li>
          ))}
        </ul>

        <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
          More templates are on the way. Missing one you need?{" "}
          <a href="https://github.com/bloxui/ui/issues" className="font-medium text-fg underline underline-offset-4 hover:text-brand">
            Ask for it on GitHub
          </a>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}

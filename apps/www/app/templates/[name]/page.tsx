import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@blox-ui/ui";
import { CodeBlock } from "@/components/docs/code-block";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TemplateActions } from "@/components/templates/template-actions";
import { TemplateScreens } from "@/components/templates/template-screens";
import { blocks } from "@/lib/blocks";
import { getComponentList } from "@/lib/docs";
import { highlight } from "@/lib/highlight";
import { getTemplate, getTemplates } from "@/lib/templates";

interface PageProps {
  params: Promise<{ name: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getTemplates()
    .filter((template) => template.listed)
    .map((template) => ({ name: template.name }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { name } = await params;
  const template = getTemplate(name);
  return template ? { title: `${template.title} template`, description: template.description } : {};
}

export default async function TemplatePage({ params }: PageProps) {
  const { name } = await params;
  const template = getTemplate(name);
  if (!template) notFound();

  const titles = new Map(getComponentList().map((item) => [item.name, item.title]));
  const themed = `npx @bloxui/cli create my-app --template ${name} --theme "https://bloxui-kit.vercel.app/themes?hue=150"`;
  const themedHtml = await highlight(themed, "bash");

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
        <div className="space-y-6">
          <Link
            href="/templates"
            className="inline-flex items-center gap-2 rounded-sm text-sm text-muted outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" /> All templates
          </Link>
          <header className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight">{template.title}</h1>
            <p className="max-w-3xl text-muted">{template.description}</p>
            <div className="flex flex-wrap gap-2">
              <Badge size="sm">Next.js 15</Badge>
              <Badge size="sm">React 19</Badge>
              <Badge size="sm">Tailwind CSS v4</Badge>
              <Badge size="sm">Light and dark</Badge>
            </div>
          </header>
          <TemplateActions name={name} title={template.title} openFile={template.entryFile} />
        </div>

        <section aria-labelledby="pages-heading" className="space-y-4">
          <h2 id="pages-heading" className="text-xl font-semibold tracking-tight">
            Pages
          </h2>
          <TemplateScreens name={name} title={template.title} pages={template.pages} />
        </section>

        <div className="grid gap-10 lg:grid-cols-2">
          <section aria-labelledby="theme-heading" className="min-w-0 space-y-3">
            <h2 id="theme-heading" className="text-xl font-semibold tracking-tight">
              Start with your own theme
            </h2>
            <p className="text-muted">
              Make a theme in the{" "}
              <Link href="/themes" className="font-medium text-fg underline underline-offset-4 hover:text-brand">
                theme builder
              </Link>
              , copy its link, and pass it with <code className="rounded bg-neutral-soft px-1 py-0.5 text-sm">--theme</code>. The app starts in your
              colours, radius and font. Change it later with <code className="rounded bg-neutral-soft px-1 py-0.5 text-sm">blox theme &lt;link&gt;</code>.
            </p>
            <CodeBlock html={themedHtml} code={themed} />
          </section>

          <section aria-labelledby="inside-heading" className="min-w-0 space-y-3">
            <h2 id="inside-heading" className="text-xl font-semibold tracking-tight">
              What you get
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted marker:text-border">
              <li>Every file in your project, to change as you like. Nothing to upgrade or eject.</li>
              {template.dataFile ? (
                <li>
                  The sample data and copy live in <code className="rounded bg-neutral-soft px-1 py-0.5 text-sm">{template.dataFile}</code>, so you
                  change them in one place.
                </li>
              ) : null}
              <li>
                A <code className="rounded bg-neutral-soft px-1 py-0.5 text-sm">blox.json</code>, so{" "}
                <code className="rounded bg-neutral-soft px-1 py-0.5 text-sm">npx @bloxui/cli add</code> keeps working for more components.
              </li>
            </ul>
            {template.blocks.length ? (
              <>
                <p className="pt-2 text-sm font-medium">Built from {template.blocks.length} blocks</p>
                <ul className="flex flex-wrap gap-1.5">
                  {template.blocks.map((block) => (
                    <li key={block}>
                      <Link href={`/blocks/${block}`} className="inline-flex rounded-full border border-border px-2.5 py-0.5 text-xs text-muted outline-none hover:border-fg/30 hover:text-fg focus-visible:ring-2 focus-visible:ring-ring">
                        {blocks[block]?.title ?? block}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            <p className="pt-2 text-sm font-medium">{template.blocks.length ? "and" : "Built with"} {template.components.length} Blox UI components</p>
            <ul className="flex flex-wrap gap-1.5">
              {template.components.map((component) => (
                <li key={component}>
                  <Link
                    href={`/docs/components/${component}`}
                    className="inline-flex rounded-full border border-border px-2.5 py-0.5 text-xs text-muted outline-none hover:border-fg/30 hover:text-fg focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {titles.get(component) ?? component}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

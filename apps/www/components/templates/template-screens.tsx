"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@blox-ui/ui";
import { shotName, TemplateShot } from "@/components/templates/template-shot";
import type { TemplatePage } from "@/lib/templates";

/** The template's pages, one screenshot each, with what the page does. */
export function TemplateScreens({ name, title, pages }: { name: string; title: string; pages: TemplatePage[] }) {
  return (
    <Tabs defaultValue={pages[0]?.path}>
      <TabsList aria-label={`${title} pages`} className="max-w-full overflow-x-auto">
        {pages.map((page) => (
          <TabsTrigger key={page.path} value={page.path}>
            {page.title}
          </TabsTrigger>
        ))}
      </TabsList>
      {pages.map((page, index) => (
        <TabsContent key={page.path} value={page.path} className="space-y-3">
          <p className="text-sm text-muted">{page.description}</p>
          <div className="overflow-hidden rounded-xl border border-border bg-sunken shadow-sm">
            <TemplateShot name={name} page={shotName(page.path)} alt={`The ${page.title} page of the ${title} template`} priority={index === 0} />
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}

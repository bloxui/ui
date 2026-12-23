"use client";

import * as React from "react";
import sdk from "@stackblitz/sdk";
import {
  Button,
  cn,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@blox-ui/ui";
import { StackBlitzIcon } from "@/components/docs/brand-icons";
import { CopyButton } from "@/components/docs/copy-button";
import { siteProject } from "@/lib/page-builder/project";
import { isSinglePage, siteBlocks, siteFiles, type SiteState } from "@/lib/page-builder/site";
import { DEFAULT_THEME, sameTheme, themeCss, themeQuery, type Theme } from "@/lib/theme";

/** Code with a copy button. Long lines wrap, so there is never a sideways scrollbar. */
function CodePanel({ code, title, copyLabel, scroll }: { code: string; title: string; copyLabel: string; scroll?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden rounded-lg border border-border bg-sunken", scroll ? "flex min-h-40 flex-col" : "shrink-0")}>
      <div className="border-b border-border px-4 py-2 font-mono text-xs text-muted">{title}</div>
      <CopyButton value={code} label={copyLabel} className="absolute top-1.5 right-2" />
      <pre
        className={cn(
          "p-4 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]",
          // Takes the height the dialog has left, so the page's code is the only thing that
          // scrolls and the dialog itself never does.
          scroll && "min-h-0 overflow-y-auto",
        )}
      >
        {code}
      </pre>
    </div>
  );
}

/**
 * One command on one line. A share link is long, so the line ends in "…" on screen, and the
 * copy button copies the whole command.
 */
function Command({ label, command }: { label: string; command: string }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex items-center gap-1 rounded-lg border border-border bg-sunken py-1 pr-1 pl-4">
        <code className="min-w-0 flex-1 truncate font-mono text-[0.8125rem]" title={command}>
          {command}
        </code>
        <CopyButton value={command} label={`Copy: ${label}`} />
      </div>
    </div>
  );
}

const inlineCode = "rounded bg-neutral-soft px-1 py-0.5 font-mono text-[0.8125rem] text-fg";

/** How to take the page or site away: the CLI, the code itself, or the whole app in StackBlitz. */
export function ExportDialog({ site, theme, link, disabled }: { site: SiteState; theme: Theme; link: string; disabled?: boolean }) {
  const [opening, setOpening] = React.useState(false);
  const [error, setError] = React.useState("");
  const [shownFile, setShownFile] = React.useState("page.tsx");
  const hasTheme = !sameTheme(theme, DEFAULT_THEME);
  const origin = link ? new URL(link).origin : "https://bloxui-kit.vercel.app";
  const single = isSinglePage(site);
  const what = single ? "page" : "site";
  const files = siteFiles(site);
  const file = files.find((item) => item.file === shownFile) ?? files[0]!;

  const blocks = siteBlocks(site);
  const setup = [
    blocks.length ? `npx @bloxui/cli@latest add ${blocks.join(" ")}` : null,
    hasTheme ? `npx @bloxui/cli@latest theme "${origin}/themes?${themeQuery(theme)}"` : null,
  ]
    .filter(Boolean)
    .join("\n");

  async function openStackBlitz() {
    setOpening(true);
    setError("");
    try {
      const read = async (url: string) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url} returned ${response.status}`);
        return response.json();
      };
      const project = await siteProject(site, {
        starter: await read("/templates/starter/files"),
        load: (name) => read(`/r/${name}.json`),
        themeCss: hasTheme ? themeCss(theme, { comment: `Blox UI theme: ${origin}/themes?${themeQuery(theme)}` }) : undefined,
      });
      sdk.openProject(
        { title: `My ${what} - Blox UI`, description: `A ${what} made in the Blox UI page builder`, template: "node", files: project },
        { openFile: "app/page.tsx", newWindow: true },
      );
    } catch {
      setError("StackBlitz couldn't be opened. Check your connection and try again.");
    } finally {
      setOpening(false);
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" disabled={disabled}>
          Use this {what}
        </Button>
      </DialogTrigger>
      {/* One height for both tabs, so switching tabs doesn't make the dialog jump. */}
      <DialogContent size="xl" className="h-[min(46rem,calc(100dvh-2rem))]">
        <DialogHeader>
          <DialogTitle>Use this {what}</DialogTitle>
          <DialogDescription>
            {single ? "Start a new app with it, add it to your project, or copy the code." : `Start a new app with its ${files.length} pages, add them to your project, or copy the code.`}
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <Tabs defaultValue="cli" variant="pills" size="sm" className="min-h-0 flex-1">
            <TabsList aria-label={`How to use the ${what}`}>
              <TabsTrigger value="cli">CLI</TabsTrigger>
              <TabsTrigger value="code">Code</TabsTrigger>
            </TabsList>
            <TabsContent value="cli" className="space-y-3">
              <Command label={`Start a new Next.js app with this ${what}`} command={`npx @bloxui/cli@latest create my-site --page "${link}"`} />
              <Command label="Add it to a project that already uses Blox UI" command={`npx @bloxui/cli@latest page "${link}"`} />
              {single ? (
                <p className="text-sm text-muted">
                  <code className={inlineCode}>page</code> adds the blocks the page uses and writes it to{" "}
                  <code className={inlineCode}>app/page.tsx</code>; pass <code className={inlineCode}>--out</code> to put it
                  somewhere else.{hasTheme ? " Both commands also add your theme." : ""} The copy buttons copy the whole link.
                </p>
              ) : (
                <p className="text-sm text-muted">
                  <code className={inlineCode}>page</code> adds the blocks the site uses and writes each page to its own file in{" "}
                  <code className={inlineCode}>app/</code>: {files.map((item, index) => (
                    <React.Fragment key={item.file}>
                      {index ? ", " : ""}
                      <code className={inlineCode}>app/{item.file}</code>
                    </React.Fragment>
                  ))}
                  . Pages that already exist are kept unless you pass <code className={inlineCode}>--overwrite</code>.{hasTheme ? " Both commands also add your theme." : ""} The copy
                  buttons copy the whole link.
                </p>
              )}
            </TabsContent>
            <TabsContent value="code" className="flex min-h-0 flex-col gap-3">
              {setup ? <CodePanel code={setup} title={hasTheme ? "First, add the blocks and the theme" : "First, add the blocks"} copyLabel="Copy commands" /> : null}
              {single ? null : (
                <Select value={file.file} onValueChange={setShownFile}>
                  <SelectTrigger size="sm" className="w-64 shrink-0" aria-label="Page to show the code of">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {files.map((item) => (
                      <SelectItem key={item.file} value={item.file}>
                        {item.name} ({item.path})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <CodePanel code={file.code} title={`app/${file.file}`} copyLabel={single ? "Copy page code" : `Copy the code of ${file.name}`} scroll />
            </TabsContent>
          </Tabs>
          <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button variant="outline" tone="neutral" leftIcon={<StackBlitzIcon />} loading={opening} onClick={openStackBlitz}>
              Open in StackBlitz
            </Button>
            <p className="text-sm text-muted" role={error ? "alert" : undefined}>
              {error || "Runs the whole app in your browser."}
            </p>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

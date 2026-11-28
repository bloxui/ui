"use client";

import * as React from "react";
import { Code2, Eye } from "lucide-react";
import { Card, cn } from "@blox-ui/ui";
import { chartVariants } from "@/chart-gallery";
import { CodeBlock } from "@/components/docs/code-block";
import { CopyButton } from "@/components/docs/copy-button";

export interface ChartGalleryCardProps {
  id: string;
  title: string;
  description: string;
  components: string[];
  code: string;
  codeHtml: string;
  wide?: boolean;
}

/** One chart variant: a live preview, its code, and the command that installs what it uses. */
export function ChartGalleryCard({ id, title, description, components, code, codeHtml, wide }: ChartGalleryCardProps) {
  const [view, setView] = React.useState<"preview" | "code">("preview");
  const Variant = chartVariants[id];
  const install = `npx @bloxui/cli add ${components.join(" ")}`;
  const headingId = `chart-${id}`;

  return (
    <Card id={id} className={cn("scroll-mt-20 overflow-hidden", wide && "lg:col-span-2")}>
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1 space-y-0.5">
          <h3 id={headingId} className="font-medium">
            {title}
          </h3>
          <p className="text-sm text-muted">{description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-sunken p-0.5" role="group" aria-label={`${title}: view`}>
          {(
            [
              { value: "preview", label: "Preview", Icon: Eye },
              { value: "code", label: "Code", Icon: Code2 },
            ] as const
          ).map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                view === value ? "bg-surface text-fg shadow-xs" : "text-muted hover:text-fg",
              )}
            >
              <Icon aria-hidden className="size-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === "preview" ? (
        <div className="flex flex-1 flex-col justify-center p-5">{Variant ? <Variant /> : null}</div>
      ) : (
        <div className="grid flex-1 content-start gap-3 p-5">
          <CodeBlock html={codeHtml} code={code} maxHeight />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-border bg-sunken/50 px-5 py-2.5">
        <code className="truncate font-mono text-xs text-muted">{install}</code>
        <CopyButton value={install} label="Copy install command" />
      </div>
    </Card>
  );
}

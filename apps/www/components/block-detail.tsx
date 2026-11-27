"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Moon, Monitor, Smartphone, Sun, Tablet } from "lucide-react";
import { Button } from "@blox-ui/ui";
import { CodeBlock } from "@/components/docs/code-block";
import { CopyButton } from "@/components/docs/copy-button";
import { ScaledFrame } from "@/components/scaled-frame";

type Viewport = "desktop" | "tablet" | "mobile";
const viewports: { id: Viewport; label: string; width: number; Icon: typeof Monitor }[] = [
  { id: "desktop", label: "Desktop", width: 1280, Icon: Monitor },
  { id: "tablet", label: "Tablet", width: 768, Icon: Tablet },
  { id: "mobile", label: "Mobile", width: 390, Icon: Smartphone },
];

export function BlockDetail({
  name,
  title,
  description,
  registryName,
  code,
  codeHtml,
  codePath,
}: {
  name: string;
  title: string;
  description: string;
  registryName: string;
  /** The block's source, with imports as they read in a project. */
  code: string;
  codeHtml: string;
  /** Where the CLI puts the file, e.g. components/blocks/pricing.tsx. */
  codePath: string;
}) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [dark, setDark] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const selectedViewport = viewports.find((item) => item.id === viewport)!;
  const installCommand = `npx @bloxui/cli add ${registryName}`;

  // Start in the site's theme, and follow it when the header toggle changes it.
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // The preview has its own document, so its theme is set separately.
  useEffect(() => {
    frame.current?.contentDocument?.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <Link href="/blocks" className="inline-flex items-center gap-2 rounded-sm text-sm text-muted outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring">
        <ArrowLeft aria-hidden="true" className="size-4" /> All blocks
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="max-w-2xl text-muted">{description}</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface p-1" role="tablist" aria-label="Block view">
          {(["preview", "code"] as const).map((item) => (
            <button
              key={item}
              id={`block-tab-${item}`}
              type="button"
              role="tab"
              aria-controls={`block-panel-${item}`}
              aria-selected={tab === item}
              onClick={() => setTab(item)}
              className={`rounded-md px-3 py-1.5 text-sm capitalize outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === item ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
            >
              {item}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">Install this block</p>
          <code className="mt-1 block truncate text-sm text-muted">{installCommand}</code>
        </div>
        <CopyButton value={installCommand} label="Copy install command" />
      </div>

      {tab === "preview" ? (
        <section id="block-panel-preview" role="tabpanel" aria-labelledby="block-tab-preview">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-xl border border-border bg-surface px-3 py-2">
            <div className="flex items-center gap-1" role="group" aria-label="Preview size">
              {viewports.map(({ id, label, width, Icon }) => (
                <Button
                  key={id}
                  variant={viewport === id ? "soft" : "ghost"}
                  tone="neutral"
                  size="sm"
                  aria-label={`${label}, ${width} pixels wide`}
                  aria-pressed={viewport === id}
                  onClick={() => setViewport(id)}
                >
                  <Icon /> <span className="hidden sm:inline">{label}</span>
                  <span className="hidden text-xs text-muted sm:inline">{width}</span>
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" tone="neutral" size="sm" leftIcon={dark ? <Sun /> : <Moon />} onClick={() => setDark(!dark)}>
                {dark ? "Light" : "Dark"}
              </Button>
              <Button asChild variant="outline" tone="neutral" size="sm" leftIcon={<ExternalLink />}>
                <a href={`/blocks/${name}/preview`} target="_blank" rel="noreferrer">
                  Full screen
                </a>
              </Button>
            </div>
          </div>
          <div className="rounded-b-xl border-x border-b border-border bg-sunken p-3 sm:p-6">
            {/* Wider screens than the box are scaled down to fit, so nothing is cut off. */}
            <div className="mx-auto transition-[max-width] duration-200" style={{ maxWidth: selectedViewport.width }}>
              <ScaledFrame
                key={`${name}-${viewport}`}
                ref={frame}
                src={`/blocks/${name}/preview`}
                title={`${title} preview, ${selectedViewport.label.toLowerCase()} width`}
                width={selectedViewport.width}
                onLoad={() => frame.current?.contentDocument?.documentElement.classList.toggle("dark", dark)}
                className="h-[min(72vh,800px)] min-h-120 rounded-lg border border-border bg-bg shadow-sm"
              />
            </div>
          </div>
        </section>
      ) : (
        <section id="block-panel-code" role="tabpanel" aria-labelledby="block-tab-code">
          <CodeBlock html={codeHtml} code={code} title={codePath} maxHeight />
        </section>
      )}
    </main>
  );
}

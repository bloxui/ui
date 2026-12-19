"use client";

import * as React from "react";
import sdk from "@stackblitz/sdk";
import { Button } from "@blox-ui/ui";
import { CopyButton } from "@/components/docs/copy-button";
import { StackBlitzIcon } from "@/components/docs/brand-icons";

/** The create command to copy, and a button that opens the whole app in StackBlitz. */
export function TemplateActions({ name, title }: { name: string; title: string }) {
  const [loading, setLoading] = React.useState(false);
  const command = `npx @bloxui/cli create my-app --template ${name}`;

  async function openStackBlitz() {
    setLoading(true);
    try {
      const files = (await fetch(`/templates/${name}/files`).then((response) => response.json())) as Record<string, string>;
      sdk.openProject(
        { title: `${title} - Blox UI`, description: `The ${title} template from Blox UI`, template: "node", files },
        { openFile: "app/(dashboard)/page.tsx", newWindow: true },
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">Start an app from it</p>
          <code className="mt-1 block truncate text-sm text-muted">{command}</code>
        </div>
        <CopyButton value={command} label="Copy create command" />
      </div>
      <Button variant="outline" tone="neutral" size="lg" className="sm:h-auto" loading={loading} leftIcon={<StackBlitzIcon />} onClick={openStackBlitz}>
        Open in StackBlitz
      </Button>
    </div>
  );
}

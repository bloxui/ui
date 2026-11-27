"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Badge, Card, CardDescription, CardHeader, CardTitle, Input, ToggleGroup, ToggleGroupItem } from "@blox-ui/ui";
import { ScaledFrame } from "@/components/scaled-frame";
import { blocks } from "@/lib/blocks";

const categories = ["All", "Auth", "App", "Marketing", "Pages"] as const;

export function BlocksGallery() {
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [query, setQuery] = useState("");
  const visibleBlocks = useMemo(() => Object.entries(blocks).filter(([, block]) => {
    const matchesCategory = category === "All" || block.category === category;
    const text = `${block.title} ${block.description} ${block.registryName} ${block.category}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  }), [category, query]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search blocks..."
          aria-label="Search blocks"
          leading={<Search aria-hidden="true" />}
        />
        <ToggleGroup
          type="single"
          tone="neutral"
          size="sm"
          value={category}
          // Clicking the selected category again would clear it; keep one chosen.
          onValueChange={(value) => value && setCategory(value as (typeof categories)[number])}
          aria-label="Filter blocks by category"
          className="flex-wrap"
        >
          {categories.map((item) => (
            <ToggleGroupItem key={item} value={item} className="rounded-full px-3">
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {visibleBlocks.length ? (
        <ul className="grid gap-5 sm:grid-cols-2">
          {visibleBlocks.map(([name, block]) => (
            <li key={name}>
              <Link href={`/blocks/${name}`} className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg">
                <Card interactive className="h-full overflow-hidden">
                  <div className="relative border-b border-border bg-sunken" aria-hidden="true">
                    {/* Rendered at desktop width and scaled down, so the card shows the real layout. */}
                    <ScaledFrame src={`/blocks/${name}/preview`} title={`${block.title} preview`} width={1280} interactive={false} className="h-48 sm:h-56" />
                    <span className="absolute inset-0" />
                  </div>
                  <CardHeader>
                    <CardTitle as="h2" className="flex items-center justify-between gap-2">
                      {block.title}
                      <ArrowRight aria-hidden="true" className="size-4 text-muted transition-transform group-hover:translate-x-0.5" />
                    </CardTitle>
                    <CardDescription>{block.description}</CardDescription>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge size="sm">{block.category}</Badge>
                      <Badge size="sm" className="font-mono">{block.registryName}</Badge>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">No blocks match your search.</p>
      )}
    </>
  );
}

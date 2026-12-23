"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Copy, GripVertical, Plus, Trash2 } from "lucide-react";
import { Button, cn, Popover, PopoverContent, PopoverTrigger } from "@blox-ui/ui";
import { BLOCK_TYPES, blockSpec, type BlockType, type Values } from "@/lib/page-builder/blocks";
import { sectionValues } from "@/lib/page-builder/page";

export interface EditorSection {
  key: string;
  type: BlockType;
  props: Values;
}

/** A line that tells sections of the same kind apart, e.g. the section's title. */
function summaryOf(section: EditorSection) {
  const values = sectionValues(section);
  for (const key of ["title", "brand", "eyebrow"]) {
    const value = values[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return blockSpec(section.type).description;
}

/** The sections a page can take, header first and footer last. */
function AddSection({ sections, shared, onAdd }: { sections: EditorSection[]; shared: boolean; onAdd: (type: BlockType) => void }) {
  const [open, setOpen] = React.useState(false);
  const has = (role: string) => sections.some((section) => blockSpec(section.type).role === role);
  const order = { header: 0, section: 1, footer: 2 } as const;
  const types = [...BLOCK_TYPES].sort((a, b) => order[blockSpec(a).role] - order[blockSpec(b).role]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" tone="neutral" size="sm" fullWidth>
          <Plus />
          Add section
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-1.5">
        <ul aria-label="Sections you can add" className="max-h-[min(28rem,70vh)] space-y-0.5 overflow-y-auto">
          {types.map((type) => {
            const spec = blockSpec(type);
            const taken = spec.role !== "section" && has(spec.role);
            return (
              <li key={type}>
                <button
                  type="button"
                  disabled={taken}
                  onClick={() => {
                    onAdd(type);
                    setOpen(false);
                  }}
                  className="flex w-full flex-col items-start rounded-md px-2.5 py-2 text-left outline-none hover:bg-neutral-soft focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                >
                  <span className="text-sm font-medium">{spec.title}</span>
                  <span className="text-xs text-muted">{taken ? (shared ? "Already on every page" : "Already on the page") : spec.description}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/**
 * The page's sections in order. Pick one to edit it; move sections with the arrows or by
 * dragging. A header stays first and a footer last. In a site of more than one page (`shared`),
 * the header and footer are the same on every page, and the list says so.
 */
export function SectionList({
  sections,
  selected,
  shared = false,
  onSelect,
  onMove,
  onDuplicate,
  onRemove,
  onAdd,
}: {
  sections: EditorSection[];
  selected: string | null;
  shared?: boolean;
  onSelect: (key: string) => void;
  onMove: (key: string, to: number) => void;
  onDuplicate: (key: string) => void;
  onRemove: (key: string) => void;
  onAdd: (type: BlockType) => void;
}) {
  const [dragging, setDragging] = React.useState<string | null>(null);
  const [drop, setDrop] = React.useState<number | null>(null);

  // Sections can only move between the header and the footer.
  const first = sections.findIndex((section) => blockSpec(section.type).role === "section");
  const last = sections.length - 1 - [...sections].reverse().findIndex((section) => blockSpec(section.type).role === "section");

  /** Where a dragged section would land, from the pointer's place over a row. */
  const dropIndex = (event: React.DragEvent, index: number) => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const after = event.clientY > rect.top + rect.height / 2;
    return Math.min(Math.max(index + (after ? 1 : 0), first), last + 1);
  };

  const finishDrop = () => {
    if (dragging !== null && drop !== null) {
      const from = sections.findIndex((section) => section.key === dragging);
      const to = drop > from ? drop - 1 : drop;
      if (from !== -1 && to !== from) onMove(dragging, to);
    }
    setDragging(null);
    setDrop(null);
  };

  return (
    <div className="space-y-3">
      {sections.length ? (
        <ol aria-label="Sections on the page" className="space-y-1" onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node) && setDrop(null)}>
          {sections.map((section, index) => {
            const spec = blockSpec(section.type);
            const movable = spec.role === "section";
            const active = section.key === selected;
            return (
              <li
                key={section.key}
                draggable={movable}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", spec.title);
                  setDragging(section.key);
                }}
                onDragEnd={() => {
                  setDragging(null);
                  setDrop(null);
                }}
                onDragOver={(event) => {
                  if (!dragging) return;
                  event.preventDefault();
                  setDrop(dropIndex(event, index));
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  finishDrop();
                }}
                className={cn(
                  "group relative flex items-center gap-1 rounded-lg border bg-surface pr-1 transition-colors",
                  active ? "border-brand ring-1 ring-brand" : "border-border hover:border-border-strong",
                  dragging === section.key && "opacity-50",
                )}
              >
                {drop === index && dragging ? <span aria-hidden className="absolute -top-1 right-1 left-1 h-0.5 rounded-full bg-brand" /> : null}
                {drop === index + 1 && dragging && index === sections.length - 1 ? (
                  <span aria-hidden className="absolute right-1 -bottom-1 left-1 h-0.5 rounded-full bg-brand" />
                ) : null}
                <span aria-hidden className={cn("pl-1.5 text-muted", movable ? "cursor-grab" : "invisible")}>
                  <GripVertical className="size-4" />
                </span>
                <button
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => onSelect(section.key)}
                  className="min-w-0 flex-1 rounded-md py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="block text-sm font-medium">{spec.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {shared && !movable ? "Every page · " : ""}
                    {summaryOf(section)}
                  </span>
                </button>
                <div className="flex shrink-0 items-center">
                  {movable ? (
                    <>
                      <Button variant="ghost" tone="neutral" size="xs" iconOnly aria-label={`Move ${spec.title} up`} disabled={index <= first} onClick={() => onMove(section.key, index - 1)}>
                        <ArrowUp />
                      </Button>
                      <Button variant="ghost" tone="neutral" size="xs" iconOnly aria-label={`Move ${spec.title} down`} disabled={index >= last} onClick={() => onMove(section.key, index + 1)}>
                        <ArrowDown />
                      </Button>
                      <Button variant="ghost" tone="neutral" size="xs" iconOnly aria-label={`Duplicate ${spec.title}`} onClick={() => onDuplicate(section.key)}>
                        <Copy />
                      </Button>
                    </>
                  ) : null}
                  <Button variant="ghost" tone="neutral" size="xs" iconOnly aria-label={`Remove ${spec.title}`} onClick={() => onRemove(section.key)}>
                    <Trash2 />
                  </Button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted">No sections yet.</p>
      )}
      <AddSection sections={sections} shared={shared} onAdd={onAdd} />
    </div>
  );
}

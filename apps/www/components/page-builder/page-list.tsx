"use client";

import * as React from "react";
import { Copy, FileText, House, Pencil, Plus, Trash2 } from "lucide-react";
import { Button, Checkbox, cn, Field, Input, Label, Popover, PopoverContent, PopoverTrigger, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@blox-ui/ui";
import { HOME_PATH, isPagePath, MAX_NAME_LENGTH, MAX_PAGES, normalizePath, pathFromName } from "@/lib/page-builder/site";

export interface PageListItem {
  key: string;
  name: string;
  path: string;
  /** How many sections of its own the page has. */
  sections: number;
}

export interface NewPage {
  name: string;
  path: string;
  /** A ready-made page's name to take the sections from, or "" for none. */
  start: string;
  addToNavbar: boolean;
}

/** The ready-made pages a new page can start from. */
export const PAGE_STARTS = ["Pricing", "Contact", "Blog", "Product launch"] as const;

/** Why a name and path can't be used, or null when they can. */
function problem(name: string, path: string, taken: string[], home: boolean) {
  if (!name.trim()) return "Give the page a name.";
  if (home) return null;
  if (!path || path === HOME_PATH) return "Give the page a path, e.g. /pricing.";
  if (!isPagePath(path)) return "Use lowercase letters, numbers and dashes, up to three parts, e.g. /docs/start.";
  if (taken.includes(path)) return `Another page already uses ${path}.`;
  return null;
}

/** The name and path of a page, for adding one or changing one. */
function PageForm({
  initial,
  taken,
  home,
  submitLabel,
  extra,
  onSubmit,
}: {
  initial: { name: string; path: string };
  /** Paths of the other pages. */
  taken: string[];
  /** The home page keeps its path. */
  home: boolean;
  submitLabel: string;
  extra?: React.ReactNode;
  onSubmit: (value: { name: string; path: string }) => void;
}) {
  const id = React.useId();
  const [name, setName] = React.useState(initial.name);
  const [pathText, setPathText] = React.useState(initial.path);
  // A new page's path follows its name until the path is typed in.
  const [pathTouched, setPathTouched] = React.useState(Boolean(initial.path));
  const [tried, setTried] = React.useState(false);
  const path = home ? HOME_PATH : normalizePath(pathTouched ? pathText : pathFromName(name));
  const error = problem(name, path, taken, home);

  return (
    <form
      className="space-y-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (!error) onSubmit({ name: name.replace(/\s+/g, " ").trim(), path });
      }}
    >
      <Field label="Name">
        <Input value={name} maxLength={MAX_NAME_LENGTH} autoFocus autoComplete="off" onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field label="Path" hint={home ? "The home page is always at /." : pathTouched && path && path !== pathText ? `Saved as ${path}` : undefined}>
        <Input
          value={home ? HOME_PATH : pathTouched ? pathText : path}
          disabled={home}
          placeholder="/pricing"
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => {
            setPathTouched(true);
            setPathText(event.target.value);
          }}
        />
      </Field>
      {extra}
      {tried && error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-danger-text">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="sm" fullWidth>
        {submitLabel}
      </Button>
    </form>
  );
}

function AddPage({ taken, canLink, full, onAdd }: { taken: string[]; canLink: boolean; full: boolean; onAdd: (page: NewPage) => void }) {
  const [open, setOpen] = React.useState(false);
  const [start, setStart] = React.useState("");
  const [addToNavbar, setAddToNavbar] = React.useState(true);
  const linkId = React.useId();

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setStart("");
          setAddToNavbar(true);
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" tone="neutral" size="sm" fullWidth disabled={full} title={full ? `A site has up to ${MAX_PAGES} pages` : undefined}>
          <Plus />
          Add page
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <PageForm
          initial={{ name: "", path: "" }}
          taken={taken}
          home={false}
          submitLabel="Add page"
          extra={
            <>
              <Field label="Start with">
                <Select value={start || "none"} onValueChange={(value) => setStart(value === "none" ? "" : value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">An empty page</SelectItem>
                    {PAGE_STARTS.map((name) => (
                      <SelectItem key={name} value={name}>
                        The {name.toLowerCase()} page&apos;s sections
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              {canLink ? (
                <div className="flex items-center gap-2">
                  <Checkbox id={linkId} checked={addToNavbar} onCheckedChange={(checked) => setAddToNavbar(checked === true)} />
                  <Label htmlFor={linkId} className="font-normal">
                    Add a link to it in the navbar
                  </Label>
                </div>
              ) : null}
            </>
          }
          onSubmit={({ name, path }) => {
            onAdd({ name, path, start, addToNavbar: canLink && addToNavbar });
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function EditPage({ page, taken, onEdit }: { page: PageListItem; taken: string[]; onEdit: (value: { name: string; path: string }) => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" tone="neutral" size="xs" iconOnly aria-label={`Rename ${page.name}`} title="Name and path">
          <Pencil />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <PageForm
          initial={{ name: page.name, path: page.path }}
          taken={taken}
          home={page.path === HOME_PATH}
          submitLabel="Save"
          onSubmit={(value) => {
            onEdit(value);
            setOpen(false);
          }}
        />
        {page.path !== HOME_PATH ? <p className="mt-3 text-xs text-muted">Links to this page move with its path.</p> : null}
      </PopoverContent>
    </Popover>
  );
}

/** The site's pages. Pick one to edit its sections; the navbar and footer are on every page. */
export function PageList({
  pages,
  current,
  canLink,
  onSelect,
  onAdd,
  onEdit,
  onDuplicate,
  onRemove,
}: {
  pages: PageListItem[];
  current: string;
  /** Whether a new page can get a link in the navbar. */
  canLink: boolean;
  onSelect: (key: string) => void;
  onAdd: (page: NewPage) => void;
  onEdit: (key: string, value: { name: string; path: string }) => void;
  onDuplicate: (key: string) => void;
  onRemove: (key: string) => void;
}) {
  const full = pages.length >= MAX_PAGES;
  const paths = pages.map((page) => page.path);
  return (
    <div className="space-y-2">
      <ol aria-label="Pages of the site" className="space-y-1">
        {pages.map((page) => {
          const active = page.key === current;
          const home = page.path === HOME_PATH;
          const Icon = home ? House : FileText;
          return (
            <li
              key={page.key}
              className={cn(
                "flex items-center gap-1 rounded-lg border bg-surface pr-1 transition-colors",
                active ? "border-brand ring-1 ring-brand" : "border-border hover:border-border-strong",
              )}
            >
              <button
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onSelect(page.key)}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-1.5 pl-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon aria-hidden className="size-4 shrink-0 text-muted" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{page.name}</span>
                  <span className="block truncate font-mono text-xs text-muted">{page.path}</span>
                </span>
              </button>
              <div className="flex shrink-0 items-center">
                <EditPage page={page} taken={paths.filter((path) => path !== page.path)} onEdit={(value) => onEdit(page.key, value)} />
                <Button variant="ghost" tone="neutral" size="xs" iconOnly aria-label={`Duplicate ${page.name}`} disabled={full} onClick={() => onDuplicate(page.key)}>
                  <Copy />
                </Button>
                {home ? null : (
                  <Button variant="ghost" tone="neutral" size="xs" iconOnly aria-label={`Remove ${page.name}`} onClick={() => onRemove(page.key)}>
                    <Trash2 />
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <AddPage taken={paths} canLink={canLink} full={full} onAdd={onAdd} />
    </div>
  );
}

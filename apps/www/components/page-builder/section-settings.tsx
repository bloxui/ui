"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ChevronRight, Plus, Trash2, X } from "lucide-react";
import { Button, cn, Field, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Textarea } from "@blox-ui/ui";
import type { Field as FieldSpec, FieldValue, Values } from "@/lib/page-builder/blocks";
import { getValue, setValue } from "@/lib/page-builder/page";

/** Reports a change. `field` names what changed, so typing in one box becomes one undo step. */
export type ChangeHandler = (key: string, value: FieldValue | undefined, field: string) => void;

const NONE = "__none";
const LINK_PLACEHOLDER = "#anchor, /page or https://…";

/** The id of the list of links the builder suggests in link boxes: the site's pages and anchors. */
export const LINK_SUGGESTIONS = "page-builder-links";

function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

/** One setting, drawn from its description. */
function SettingField({ field, values, onChange, path }: { field: FieldSpec; values: Values; onChange: ChangeHandler; path: string }) {
  const value = getValue(values, field.key);
  const id = `${path}.${field.key}`;
  const set = (next: FieldValue | undefined) => onChange(field.key, next, id);

  switch (field.kind) {
    case "text": {
      const text = typeof value === "string" ? value : "";
      const props = {
        value: text,
        placeholder: field.placeholder,
        maxLength: field.maxLength,
        onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
          set(field.optional && event.target.value === "" ? undefined : event.target.value),
      };
      return (
        <Field label={field.label} hint={field.hint}>
          {field.multiline ? <Textarea {...props} rows={2} autoResize /> : <Input {...props} />}
        </Field>
      );
    }
    case "link":
      return (
        <Field label={field.label} hint={field.hint}>
          <Input
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder ?? LINK_PLACEHOLDER}
            list={LINK_SUGGESTIONS}
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => set(field.optional && event.target.value === "" ? undefined : event.target.value)}
          />
        </Field>
      );
    case "optionalLink": {
      const on = value !== null && value !== undefined;
      return (
        <div className="space-y-2">
          <Field label={field.toggleLabel} orientation="horizontal">
            <Switch checked={on} onCheckedChange={(checked) => set(checked ? "#" : null)} size="sm" />
          </Field>
          {on ? (
            <Field label={field.label} hint={field.hint}>
              <Input
                value={typeof value === "string" ? value : ""}
                placeholder={field.placeholder ?? LINK_PLACEHOLDER}
                list={LINK_SUGGESTIONS}
                spellCheck={false}
                autoComplete="off"
                onChange={(event) => set(event.target.value)}
              />
            </Field>
          ) : null}
        </div>
      );
    }
    case "number":
      return (
        <Field label={field.label} hint={field.hint}>
          <Input
            type="number"
            inputMode="decimal"
            min={field.min}
            max={field.max}
            step={field.step ?? 1}
            leading={field.prefix}
            value={typeof value === "number" ? value : 0}
            onChange={(event) => {
              const number = event.target.valueAsNumber;
              set(Number.isFinite(number) ? Math.min(field.max, Math.max(field.min, number)) : 0);
            }}
          />
        </Field>
      );
    case "toggle":
      return (
        <Field label={field.label} hint={field.hint} orientation="horizontal">
          <Switch checked={value === true} onCheckedChange={(checked) => set(checked)} size="sm" />
        </Field>
      );
    case "date":
      return (
        <Field label={field.label} hint={field.hint}>
          <Input type="date" value={typeof value === "string" ? value : ""} onChange={(event) => event.target.value && set(event.target.value)} />
        </Field>
      );
    case "select": {
      const current = value === undefined || value === null ? NONE : String(value);
      return (
        <Field label={field.label} hint={field.hint}>
          <Select
            value={current}
            onValueChange={(next) => set(next === NONE ? undefined : field.options.find((option) => String(option.value) === next)?.value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {field.optional ? <SelectItem value={NONE}>{field.noneLabel ?? "None"}</SelectItem> : null}
              {field.options.map((option) => (
                <SelectItem key={String(option.value)} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      );
    }
    case "strings":
      return <StringsField field={field} items={Array.isArray(value) ? (value as string[]) : []} onChange={set} path={id} />;
    case "list":
      return <ListField field={field} items={Array.isArray(value) ? (value as Values[]) : []} onChange={(items, what) => onChange(field.key, items, what)} path={id} />;
  }
}

function StringsField({
  field,
  items,
  onChange,
  path,
}: {
  field: Extract<FieldSpec, { kind: "strings" }>;
  items: string[];
  onChange: (items: FieldValue) => void;
  path: string;
}) {
  const labelId = `${path}-label`.replace(/[^\w-]/g, "-");
  const min = field.min ?? 0;
  return (
    <div role="group" aria-labelledby={labelId} className="space-y-2">
      <Label id={labelId}>{field.label}</Label>
      <ul className="space-y-1.5">
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1.5">
            <Input
              aria-label={`${field.itemLabel} ${index + 1}`}
              value={item}
              maxLength={120}
              onChange={(event) => onChange(items.map((other, at) => (at === index ? event.target.value : other)))}
              wrapperClassName="flex-1"
            />
            <Button
              variant="ghost"
              tone="neutral"
              size="sm"
              iconOnly
              aria-label={`Remove ${field.itemLabel.toLowerCase()} ${index + 1}`}
              disabled={items.length <= min}
              onClick={() => onChange(items.filter((_, at) => at !== index))}
            >
              <X />
            </Button>
          </li>
        ))}
      </ul>
      <Button variant="outline" tone="neutral" size="sm" disabled={items.length >= field.max} onClick={() => onChange([...items, ""])}>
        <Plus />
        Add {field.itemLabel.toLowerCase()}
      </Button>
    </div>
  );
}

/** A list of entries, each opened to edit its own settings, with buttons to move and remove it. */
function ListField({
  field,
  items,
  onChange,
  path,
}: {
  field: Extract<FieldSpec, { kind: "list" }>;
  items: Values[];
  onChange: (items: FieldValue, field: string) => void;
  path: string;
}) {
  const [open, setOpen] = React.useState<Set<number>>(new Set());
  const labelId = `${path}-label`.replace(/[^\w-]/g, "-");
  const min = field.min ?? 0;
  const noun = field.itemLabel.toLowerCase();

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  /** Keeps the open entries open when entries move. */
  const remap = (mapping: (index: number) => number | null) =>
    setOpen((current) => new Set([...current].map(mapping).filter((index): index is number => index !== null)));

  const moveItem = (from: number, to: number) => {
    onChange(move(items, from, to), `${path}#order`);
    remap((index) => (index === from ? to : index === to ? from : index));
  };

  return (
    <div role="group" aria-labelledby={labelId} className="space-y-2">
      <Label id={labelId}>{field.label}</Label>
      {field.hint ? <p className="text-sm text-muted">{field.hint}</p> : null}
      <ul className="space-y-1.5">
        {items.map((item, index) => {
          const expanded = open.has(index);
          const summary = String(getValue(item, field.summaryKey) ?? "").trim() || `${field.itemLabel} ${index + 1}`;
          const panelId = `${path}-${index}`.replace(/[^\w-]/g, "-");
          return (
            <li key={index} className="rounded-lg border border-border bg-surface">
              <div className="flex items-center gap-0.5 pr-1">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => toggle(index)}
                  className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-2.5 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronRight aria-hidden className={cn("size-4 shrink-0 text-muted transition-transform", expanded && "rotate-90")} />
                  <span className="truncate">{summary}</span>
                </button>
                <Button variant="ghost" tone="neutral" size="xs" iconOnly aria-label={`Move ${summary} up`} disabled={index === 0} onClick={() => moveItem(index, index - 1)}>
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  tone="neutral"
                  size="xs"
                  iconOnly
                  aria-label={`Move ${summary} down`}
                  disabled={index === items.length - 1}
                  onClick={() => moveItem(index, index + 1)}
                >
                  <ArrowDown />
                </Button>
                <Button
                  variant="ghost"
                  tone="neutral"
                  size="xs"
                  iconOnly
                  aria-label={`Remove ${summary}`}
                  disabled={items.length <= min}
                  onClick={() => {
                    onChange(
                      items.filter((_, at) => at !== index),
                      `${path}#remove`,
                    );
                    remap((at) => (at === index ? null : at > index ? at - 1 : at));
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
              {expanded ? (
                <div id={panelId} className="space-y-3 border-t border-border p-3">
                  <Fields
                    fields={field.fields}
                    values={item}
                    path={`${path}.${index}`}
                    onChange={(key, value, what) =>
                      onChange(
                        items.map((other, at) => (at === index ? setValue(other, key, value) : other)),
                        what,
                      )
                    }
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <Button
        variant="outline"
        tone="neutral"
        size="sm"
        disabled={items.length >= field.max}
        onClick={() => {
          onChange([...items, field.newItem], `${path}#add`);
          setOpen((current) => new Set(current).add(items.length));
        }}
      >
        <Plus />
        Add {noun}
      </Button>
      {items.length >= field.max ? <p className="text-xs text-muted">Up to {field.max} entries.</p> : null}
    </div>
  );
}

/** Every setting in a list of fields, skipping ones that only apply when another is on. */
export function Fields({ fields, values, onChange, path }: { fields: FieldSpec[]; values: Values; onChange: ChangeHandler; path: string }) {
  return (
    <>
      {fields
        .filter((field) => !field.showIf || field.showIf(values))
        .map((field) => (
          <SettingField key={field.key} field={field} values={values} onChange={onChange} path={path} />
        ))}
    </>
  );
}

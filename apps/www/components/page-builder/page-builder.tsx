"use client";

import * as React from "react";
import Link from "next/link";
import { Check, CircleAlert, Link2, Monitor, Moon, Palette, Redo2, RotateCcw, Smartphone, Sun, Tablet, Trash2, Undo2 } from "lucide-react";
import {
  Button,
  cn,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ToggleGroup,
  ToggleGroupItem,
} from "@blox-ui/ui";
import { ScaledFrame } from "@/components/scaled-frame";
import { blockSpec, type BlockType, type FieldValue } from "@/lib/page-builder/blocks";
import { arrange, decodePage, DEFAULT_PAGE, encodePage, pageChecks, PAGE_PRESETS, resolvePage, sectionValues, updateSection, type PageState } from "@/lib/page-builder/page";
import { brandTokens, DEFAULT_THEME, FONTS, parseTheme, sameTheme, themeCss, THEME_PRESETS, themeQuery, type Theme } from "@/lib/theme";
import { ExportDialog } from "./export-dialog";
import type { PreviewEvent, PreviewPageMessage } from "./page-preview";
import { SectionList, type EditorSection } from "./section-list";
import { Fields } from "./section-settings";

// --- State with undo ------------------------------------------------------------------------

interface History {
  past: EditorSection[][];
  present: EditorSection[];
  future: EditorSection[][];
  /** The last change, so typing in one box is one undo step rather than one per letter. */
  last: string | null;
}

type Action =
  | { type: "change"; sections: EditorSection[]; change: string | null }
  | { type: "load"; sections: EditorSection[] }
  | { type: "undo" }
  | { type: "redo" };

const LIMIT = 100;

function reducer(state: History, action: Action): History {
  switch (action.type) {
    case "change":
      if (action.change !== null && action.change === state.last) return { ...state, present: action.sections };
      return { past: [...state.past, state.present].slice(-LIMIT), present: action.sections, future: [], last: action.change };
    case "load":
      return { past: [], present: action.sections, future: [], last: null };
    case "undo": {
      const previous = state.past.at(-1);
      if (!previous) return state;
      return { past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future], last: null };
    }
    case "redo": {
      const next = state.future[0];
      if (!next) return state;
      return { past: [...state.past, state.present], present: next, future: state.future.slice(1), last: null };
    }
  }
}

let nextKey = 0;
const withKeys = (page: PageState): EditorSection[] => page.sections.map((section) => ({ ...section, key: `section-${(nextKey += 1)}` }));
const toPage = (sections: EditorSection[]): PageState => ({ sections: sections.map(({ type, props }) => ({ type, props })) });

// --- Preview --------------------------------------------------------------------------------

const VIEWPORTS = {
  desktop: { label: "Desktop", width: 1280, icon: Monitor },
  tablet: { label: "Tablet", width: 768, icon: Tablet },
  phone: { label: "Phone", width: 390, icon: Smartphone },
} as const;
type Viewport = keyof typeof VIEWPORTS;

const STYLE_ID = "blox-page-builder-theme";

/** Puts the theme and mode into the preview, which is a separate document on the same origin. */
function applyToFrame(frame: HTMLIFrameElement | null, css: string, dark: boolean) {
  const doc = frame?.contentDocument;
  if (!doc?.head) return;
  let style = doc.getElementById(STYLE_ID);
  if (!style) {
    style = doc.createElement("style");
    style.id = STYLE_ID;
    doc.head.appendChild(style);
  }
  style.textContent = css;
  doc.documentElement.classList.toggle("dark", dark);
}

/** A theme from the theme builder, picked from its starting points or pasted as a link. */
function ThemePicker({ theme, onChange }: { theme: Theme; onChange: (theme: Theme) => void }) {
  const [draft, setDraft] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);
  const query = themeQuery(theme);
  const preset = THEME_PRESETS.find((item) => sameTheme(item.theme, theme));
  const swatch = brandTokens(theme.hue, theme.chroma).light["--bx-brand"];

  const usePasted = () => {
    try {
      const url = new URL(draft.trim());
      if (!/\/themes\/?$/.test(url.pathname)) throw new Error("not a theme link");
      onChange(parseTheme(url.searchParams));
      setDraft("");
      setInvalid(false);
    } catch {
      setInvalid(true);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" tone="neutral" size="sm">
          <span aria-hidden className="size-3.5 rounded-full" style={{ backgroundColor: swatch }} />
          Theme: {preset?.name ?? "Custom"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 space-y-4">
        <div className="space-y-2">
          <p id="page-theme-label" className="text-sm font-medium">
            Theme
          </p>
          <div role="group" aria-labelledby="page-theme-label" className="grid grid-cols-2 gap-1.5">
            {THEME_PRESETS.map((item) => {
              const active = sameTheme(item.theme, theme);
              return (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange(item.theme)}
                  className={cn(
                    "flex items-center gap-2 border px-2.5 py-1.5 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "border-fg font-medium" : "border-border hover:border-border-strong",
                  )}
                  style={{ borderRadius: `${item.theme.radius}rem`, fontFamily: FONTS[item.theme.font].stack ?? undefined }}
                >
                  <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ backgroundColor: brandTokens(item.theme.hue, item.theme.chroma).light["--bx-brand"] }} />
                  {item.name}
                  {active ? <Check aria-hidden className="ml-auto size-3.5" /> : null}
                </button>
              );
            })}
          </div>
        </div>
        <form
          className="space-y-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            usePasted();
          }}
        >
          <Label htmlFor="page-theme-link">Or paste a theme builder link</Label>
          <div className="flex gap-1.5">
            <Input
              id="page-theme-link"
              value={draft}
              invalid={invalid}
              aria-describedby={invalid ? "page-theme-link-error" : undefined}
              placeholder="https://…/themes?hue=150"
              spellCheck={false}
              autoComplete="off"
              onChange={(event) => {
                setDraft(event.target.value);
                setInvalid(false);
              }}
              wrapperClassName="flex-1"
            />
            <Button type="submit" variant="outline" tone="neutral" disabled={!draft.trim()}>
              Use
            </Button>
          </div>
          {invalid ? (
            <p id="page-theme-link-error" className="text-xs text-danger-text">
              That is not a theme builder link. Copy it from the theme builder with Share link.
            </p>
          ) : null}
        </form>
        <Link
          href={`/themes${query ? `?${query}` : ""}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-text underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Palette aria-hidden className="size-4" />
          Make your own in the theme builder
        </Link>
      </PopoverContent>
    </Popover>
  );
}

function ShareButton({ link, disabled }: { link: string; disabled?: boolean }) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Button
      variant="outline"
      tone="neutral"
      size="sm"
      disabled={disabled}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(link);
          setCopied(true);
        } catch {
          // Clipboard access can be blocked; the address bar has the same link.
        }
      }}
    >
      {copied ? <Check /> : <Link2 />}
      {copied ? "Link copied" : "Share link"}
    </Button>
  );
}

/** Whether a key press happens while typing, where undo belongs to the text box. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

// --- Builder --------------------------------------------------------------------------------

export function PageBuilder() {
  const [history, dispatch] = React.useReducer(reducer, null, () => ({ past: [], present: withKeys(DEFAULT_PAGE), future: [], last: null }));
  const sections = history.present;
  const [selected, setSelected] = React.useState<string | null>(null);
  const [theme, setTheme] = React.useState<Theme>(DEFAULT_THEME);
  const [viewport, setViewport] = React.useState<Viewport>("desktop");
  const [dark, setDark] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);
  const [link, setLink] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const frame = React.useRef<HTMLIFrameElement>(null);
  const frameReady = React.useRef(false);
  const scrollNext = React.useRef(false);

  const page = React.useMemo(() => toPage(sections), [sections]);
  const resolved = React.useMemo(() => resolvePage(page), [page]);
  const checks = pageChecks(page);
  const css = themeCss(theme, { light: ":root", dark: ":root.dark" });
  const selectedSection = sections.find((section) => section.key === selected) ?? null;

  const change = (next: EditorSection[], changeKey: string | null = null) => dispatch({ type: "change", sections: next, change: changeKey });
  const announce = (message: string) => setAnnouncement(message);

  // A shared link opens with its page and theme.
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTheme(parseTheme(params));
    setDark(document.documentElement.classList.contains("dark"));
    const value = params.get("page");
    if (!value) {
      setLoaded(true);
      return;
    }
    decodePage(value).then((decoded) => {
      if (decoded) dispatch({ type: "load", sections: withKeys(decoded) });
      else setNotice("This link couldn't be read, so the builder opened with the SaaS landing page.");
      setLoaded(true);
    });
  }, []);

  // Keep the address bar a link to this page. Debounced, as browsers limit history changes.
  React.useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const encoded = await encodePage(page);
      if (cancelled) return;
      const query = themeQuery(theme);
      const path = `/builder?page=${encoded}${query ? `&${query}` : ""}`;
      window.history.replaceState(window.history.state, "", path);
      setLink(`${window.location.origin}${path}`);
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [page, theme, loaded]);

  // Send the page to the preview whenever it changes.
  const post = React.useCallback(() => {
    const target = frame.current?.contentWindow;
    if (!target || !frameReady.current) return;
    const message: PreviewPageMessage = {
      source: "blox-builder",
      type: "page",
      sections: resolved.map((section, index) => ({ key: sections[index]!.key, type: section.type, values: section.values })),
      selected,
      scroll: scrollNext.current,
    };
    scrollNext.current = false;
    target.postMessage(message, window.location.origin);
  }, [resolved, sections, selected]);

  React.useEffect(post, [post]);
  React.useEffect(() => applyToFrame(frame.current, css, dark), [css, dark]);

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const data = event.data as PreviewEvent | undefined;
      if (data?.source !== "blox-builder-preview") return;
      if (data.type === "ready") {
        frameReady.current = true;
        applyToFrame(frame.current, css, dark);
        post();
      } else if (data.type === "select") {
        setSelected(data.key);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [post, css, dark]);

  // Undo and redo from the keyboard, except while typing, where they undo the text.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || typing(event.target)) return;
      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) dispatch({ type: "undo" });
      else if ((key === "z" && event.shiftKey) || key === "y") dispatch({ type: "redo" });
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // A section removed by undo can't stay selected.
  React.useEffect(() => {
    if (selected && !sections.some((section) => section.key === selected)) setSelected(null);
  }, [sections, selected]);

  const select = (key: string) => {
    scrollNext.current = true;
    setSelected(key);
  };

  const add = (type: BlockType) => {
    const [section] = withKeys({ sections: [{ type, props: {} }] });
    const role = blockSpec(type).role;
    const next = [...sections];
    if (role === "header") next.unshift(section!);
    else if (role === "footer") next.push(section!);
    else {
      // After the selected section, or else before the footer.
      const at = selectedSection && blockSpec(selectedSection.type).role === "section" ? next.indexOf(selectedSection) + 1 : next.findIndex((item) => blockSpec(item.type).role === "footer");
      next.splice(at === -1 ? next.length : at, 0, section!);
    }
    change(next);
    select(section!.key);
    announce(`${blockSpec(type).title} added.`);
  };

  const move = (key: string, to: number) => {
    const from = sections.findIndex((section) => section.key === key);
    if (from === -1) return;
    const next = [...sections];
    const [section] = next.splice(from, 1);
    next.splice(to, 0, section!);
    change(arrange(toPage(next)).sections.map((item, index) => ({ ...item, key: next[index]!.key })));
    announce(`${blockSpec(section!.type).title} moved to position ${to + 1} of ${sections.length}.`);
  };

  const duplicate = (key: string) => {
    const index = sections.findIndex((section) => section.key === key);
    const original = sections[index];
    if (!original) return;
    const [copy] = withKeys({ sections: [{ type: original.type, props: original.props }] });
    const next = [...sections];
    next.splice(index + 1, 0, copy!);
    change(next);
    select(copy!.key);
    announce(`${blockSpec(original.type).title} duplicated.`);
  };

  const remove = (key: string) => {
    const section = sections.find((item) => item.key === key);
    if (!section) return;
    change(sections.filter((item) => item.key !== key));
    if (selected === key) setSelected(null);
    announce(`${blockSpec(section.type).title} removed. Undo brings it back.`);
  };

  const edit = (key: string, value: FieldValue | undefined, field: string) => {
    if (!selectedSection) return;
    const next = sections.map((section) => {
      if (section.key !== selectedSection.key) return section;
      if (value === undefined) {
        const props = { ...section.props };
        delete props[key];
        return { ...section, props };
      }
      return { ...section, ...updateSection(section, key, value) };
    });
    change(next, `${selectedSection.key}:${field}`);
  };

  const startFrom = (name: string) => {
    const preset = PAGE_PRESETS.find((item) => item.name === name);
    if (!preset) return;
    change(withKeys(preset.page));
    setSelected(null);
    announce(`Started from ${preset.name}. Undo brings your page back.`);
  };

  const resetSection = () => {
    if (!selectedSection) return;
    change(sections.map((section) => (section.key === selectedSection.key ? { ...section, props: {} } : section)));
    announce(`${blockSpec(selectedSection.type).title} reset to its defaults.`);
  };

  const Viewport = VIEWPORTS[viewport];

  return (
    <div className="space-y-4">
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {notice ? (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-warning-text">
          <CircleAlert aria-hidden className="size-4 shrink-0" />
          {notice}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Select value="" onValueChange={startFrom}>
          <SelectTrigger size="sm" className="w-44" aria-label="Start from a ready-made page">
            <SelectValue placeholder="Start from…" />
          </SelectTrigger>
          <SelectContent>
            {PAGE_PRESETS.map((preset) => (
              <SelectItem key={preset.name} value={preset.name}>
                {preset.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center">
          <Button variant="ghost" tone="neutral" size="sm" iconOnly aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!history.past.length} onClick={() => dispatch({ type: "undo" })}>
            <Undo2 />
          </Button>
          <Button variant="ghost" tone="neutral" size="sm" iconOnly aria-label="Redo" title="Redo (Ctrl+Shift+Z)" disabled={!history.future.length} onClick={() => dispatch({ type: "redo" })}>
            <Redo2 />
          </Button>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <ShareButton link={link} disabled={!link} />
          <ExportDialog page={page} theme={theme} link={link} disabled={!link || sections.length === 0} />
        </div>
      </div>

      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] items-start gap-4",
          "[grid-template-areas:'list'_'settings'_'preview']",
          "lg:grid-cols-[18rem_minmax(0,1fr)] lg:[grid-template-areas:'list_preview'_'settings_preview']",
          "xl:grid-cols-[16rem_minmax(0,1fr)_20rem] xl:[grid-template-areas:'list_preview_settings']",
        )}
      >
        <section aria-labelledby="page-sections-heading" className="min-w-0 space-y-3 [grid-area:list]">
          <h2 id="page-sections-heading" className="text-sm font-semibold">
            Sections
          </h2>
          <SectionList sections={sections} selected={selected} onSelect={select} onMove={move} onDuplicate={duplicate} onRemove={remove} onAdd={add} />
          {checks.length ? (
            <ul className="space-y-1.5">
              {checks.map((check) => (
                <li key={check} className="flex gap-2 text-xs text-muted">
                  <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0 text-warning-text" />
                  {check}
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section aria-label="Preview" className="min-w-0 space-y-2 [grid-area:preview] lg:sticky lg:top-20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ToggleGroup type="single" variant="outline" size="sm" value={viewport} onValueChange={(value) => value && setViewport(value as Viewport)} aria-label="Preview width">
              {(Object.keys(VIEWPORTS) as Viewport[]).map((name) => {
                const Icon = VIEWPORTS[name].icon;
                return (
                  <ToggleGroupItem key={name} value={name} aria-label={VIEWPORTS[name].label} title={`${VIEWPORTS[name].label}, ${VIEWPORTS[name].width}px`}>
                    <Icon />
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
            <div className="flex items-center gap-2">
              <ToggleGroup type="single" variant="outline" size="sm" value={dark ? "dark" : "light"} onValueChange={(value) => value && setDark(value === "dark")} aria-label="Preview mode">
                <ToggleGroupItem value="light" aria-label="Light">
                  <Sun />
                </ToggleGroupItem>
                <ToggleGroupItem value="dark" aria-label="Dark">
                  <Moon />
                </ToggleGroupItem>
              </ToggleGroup>
              <ThemePicker theme={theme} onChange={setTheme} />
            </div>
          </div>
          <div className={cn("mx-auto transition-[max-width] duration-300", viewport === "desktop" ? "max-w-full" : viewport === "tablet" ? "max-w-[48rem]" : "max-w-[24.375rem]")}>
            <ScaledFrame
              ref={frame}
              src="/builder/preview"
              title={`Preview of the page, ${Viewport.label.toLowerCase()} width`}
              width={Viewport.width}
              onLoad={() => applyToFrame(frame.current, css, dark)}
              className="h-[36rem] rounded-xl border border-border bg-bg lg:h-[calc(100dvh-10.5rem)]"
            />
          </div>
          <p className="text-xs text-muted">Click a section in the preview to edit it. Links don&apos;t leave the preview.</p>
        </section>

        <section
          aria-labelledby="page-settings-heading"
          className="min-w-0 space-y-4 rounded-xl border border-border bg-surface p-4 [grid-area:settings] xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto"
        >
          {selectedSection ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 id="page-settings-heading" className="font-semibold">
                    {blockSpec(selectedSection.type).title}
                  </h2>
                  <p className="text-sm text-muted">{blockSpec(selectedSection.type).description}.</p>
                </div>
                <div className="flex shrink-0">
                  <Button
                    variant="ghost"
                    tone="neutral"
                    size="sm"
                    iconOnly
                    aria-label="Reset this section to its defaults"
                    title="Reset to defaults"
                    disabled={Object.keys(selectedSection.props).length === 0}
                    onClick={resetSection}
                  >
                    <RotateCcw />
                  </Button>
                  <Button variant="ghost" tone="neutral" size="sm" iconOnly aria-label="Remove this section" title="Remove" onClick={() => remove(selectedSection.key)}>
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <div className="space-y-4" key={selectedSection.key}>
                <Fields fields={blockSpec(selectedSection.type).fields} values={sectionValues(selectedSection)} onChange={edit} path={selectedSection.key} />
              </div>
              {blockSpec(selectedSection.type).callbacks ? <p className="border-t border-border pt-3 text-xs text-muted">{blockSpec(selectedSection.type).callbacks}</p> : null}
            </>
          ) : (
            <div className="space-y-1.5">
              <h2 id="page-settings-heading" className="font-semibold">
                Settings
              </h2>
              <p className="text-sm text-muted">Pick a section in the list or the preview to change its text, links and lists.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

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
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  ToggleGroup,
  ToggleGroupItem,
} from "@blox-ui/ui";
import { ScaledFrame } from "@/components/scaled-frame";
import { blockSpec, type BlockType, type FieldValue, type Values } from "@/lib/page-builder/blocks";
import { arrange, DEFAULT_PAGE, pageChecks, PAGE_PRESETS, resolvePage, sectionValues, updateSection, type PageSection, type PageState } from "@/lib/page-builder/page";
import {
  decodeSite,
  encodeSite,
  freePath,
  HOME_PATH,
  linkChecks,
  linkPath,
  moveLinks,
  normalizePath,
  pageOf,
  SITE_PRESETS,
  siteFromPage,
  siteHasSections,
  type SiteState,
} from "@/lib/page-builder/site";
import { brandTokens, DEFAULT_THEME, FONTS, parseTheme, sameTheme, themeCss, THEME_PRESETS, themeQuery, type Theme } from "@/lib/theme";
import { ExportDialog } from "./export-dialog";
import { PageList, type NewPage } from "./page-list";
import type { PreviewEvent, PreviewPageMessage } from "./page-preview";
import { SectionList, type EditorSection } from "./section-list";
import { Fields, LINK_SUGGESTIONS } from "./section-settings";

// --- State with undo ------------------------------------------------------------------------

/** A page of the site as the builder holds it: its own sections, with keys that stay with them. */
interface EditorPage {
  key: string;
  name: string;
  path: string;
  sections: EditorSection[];
}

/** The site as the builder holds it. The navbar and footer are shared by every page. */
interface EditorSite {
  header: EditorSection | null;
  footer: EditorSection | null;
  pages: EditorPage[];
}

interface History {
  past: EditorSite[];
  present: EditorSite;
  future: EditorSite[];
  /** The last change, so typing in one box is one undo step rather than one per letter. */
  last: string | null;
}

type Action =
  | { type: "change"; site: EditorSite; change: string | null }
  | { type: "load"; site: EditorSite }
  | { type: "undo" }
  | { type: "redo" };

const LIMIT = 100;

function reducer(state: History, action: Action): History {
  switch (action.type) {
    case "change":
      if (action.change !== null && action.change === state.last) return { ...state, present: action.site };
      return { past: [...state.past, state.present].slice(-LIMIT), present: action.site, future: [], last: action.change };
    case "load":
      return { past: [], present: action.site, future: [], last: null };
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
const newKey = (kind: string) => `${kind}-${(nextKey += 1)}`;
const withKey = (section: PageSection): EditorSection => ({ ...section, key: newKey("section") });
const toPage = (sections: EditorSection[]): PageState => ({ sections: sections.map(({ type, props }) => ({ type, props })) });

const toEditor = (site: SiteState): EditorSite => ({
  header: site.header ? withKey(site.header) : null,
  footer: site.footer ? withKey(site.footer) : null,
  pages: site.pages.map((page) => ({ key: newKey("page"), name: page.name, path: page.path, sections: page.sections.map(withKey) })),
});

const strip = ({ type, props }: EditorSection): PageSection => ({ type, props });
const toSite = (editor: EditorSite): SiteState => ({
  header: editor.header ? strip(editor.header) : null,
  footer: editor.footer ? strip(editor.footer) : null,
  pages: editor.pages.map((page) => ({ name: page.name, path: page.path, sections: page.sections.map(strip) })),
});

const roleOf = (section: { type: BlockType }) => blockSpec(section.type).role;

/** A ready-made page's own sections, without its navbar and footer. */
const presetSections = (name: string) => (PAGE_PRESETS.find((preset) => preset.name === name)?.page.sections ?? []).filter((section) => roleOf(section) === "section");

/** How many links the navbar can hold. */
const NAVBAR_LINKS = (() => {
  const field = blockSpec("navbar").fields.find((item) => item.key === "links");
  return field?.kind === "list" ? field.max : 0;
})();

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
  const [history, dispatch] = React.useReducer(reducer, null, () => ({ past: [], present: toEditor(siteFromPage(DEFAULT_PAGE)), future: [], last: null }));
  const editor = history.present;
  const [currentKey, setCurrentKey] = React.useState<string | null>(null);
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

  // The page being edited; the home page when the one picked is gone (after undo, say).
  const currentIndex = Math.max(0, editor.pages.findIndex((page) => page.key === currentKey));
  const currentPage = editor.pages[currentIndex]!;
  const multiPage = editor.pages.length > 1;

  // The page as the list and the preview show it: the shared navbar, its sections, the shared footer.
  const sections = React.useMemo(
    () => [...(editor.header ? [editor.header] : []), ...currentPage.sections, ...(editor.footer ? [editor.footer] : [])],
    [editor.header, editor.footer, currentPage.sections],
  );
  const site = React.useMemo(() => toSite(editor), [editor]);
  const page = React.useMemo(() => pageOf(site, currentIndex), [site, currentIndex]);
  const resolved = React.useMemo(() => resolvePage(page), [page]);
  const checks = [...pageChecks(page), ...linkChecks(site)];
  const css = themeCss(theme, { light: ":root", dark: ":root.dark" });
  const selectedSection = sections.find((section) => section.key === selected) ?? null;
  const shared = selectedSection !== null && roleOf(selectedSection) !== "section" && multiPage;

  const changeSite = (next: EditorSite, changeKey: string | null = null) => dispatch({ type: "change", site: next, change: changeKey });
  /** Takes the current page's whole list back apart: the navbar and footer are the site's. */
  const change = (next: EditorSection[], changeKey: string | null = null) =>
    changeSite(
      {
        header: next.find((section) => roleOf(section) === "header") ?? null,
        footer: next.find((section) => roleOf(section) === "footer") ?? null,
        pages: editor.pages.map((item) => (item.key === currentPage.key ? { ...item, sections: next.filter((section) => roleOf(section) === "section") } : item)),
      },
      changeKey,
    );
  const announce = (message: string) => setAnnouncement(message);

  // A shared link opens with its page or site and theme.
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTheme(parseTheme(params));
    setDark(document.documentElement.classList.contains("dark"));
    const value = params.get("page");
    if (!value) {
      setLoaded(true);
      return;
    }
    decodeSite(value).then((decoded) => {
      if (decoded) dispatch({ type: "load", site: toEditor(decoded) });
      else setNotice("This link couldn't be read, so the builder opened with the SaaS landing page.");
      setLoaded(true);
    });
  }, []);

  // Keep the address bar a link to this site. Debounced, as browsers limit history changes.
  React.useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const encoded = await encodeSite(site);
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
  }, [site, theme, loaded]);

  // Send the page to the preview whenever it changes.
  const post = React.useCallback(() => {
    const target = frame.current?.contentWindow;
    if (!target || !frameReady.current) return;
    const message: PreviewPageMessage = {
      source: "blox-builder",
      type: "page",
      page: currentPage.key,
      sections: resolved.map((section, index) => ({ key: sections[index]!.key, type: section.type, values: section.values })),
      selected,
      scroll: scrollNext.current,
    };
    scrollNext.current = false;
    target.postMessage(message, window.location.origin);
  }, [resolved, sections, selected, currentPage.key]);

  React.useEffect(post, [post]);
  React.useEffect(() => applyToFrame(frame.current, css, dark), [css, dark]);

  const showPage = React.useCallback(
    (key: string) => {
      const target = editor.pages.find((item) => item.key === key);
      if (!target) return;
      setCurrentKey(key);
      announce(`Editing ${target.name} (${target.path}).`);
    },
    [editor.pages],
  );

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
      } else if (data.type === "navigate") {
        // A link to another page of the site opens that page, as it would on the real site.
        const path = linkPath(data.href);
        const target = editor.pages.find((item) => item.path === path);
        if (target && target.key !== currentPage.key) showPage(target.key);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [post, css, dark, editor.pages, currentPage.key, showPage]);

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

  // A section removed by undo, or on another page, can't stay selected.
  React.useEffect(() => {
    if (selected && !sections.some((section) => section.key === selected)) setSelected(null);
  }, [sections, selected]);

  const select = (key: string) => {
    scrollNext.current = true;
    setSelected(key);
  };

  const add = (type: BlockType) => {
    const section = withKey({ type, props: {} });
    const role = blockSpec(type).role;
    const next = [...sections];
    if (role === "header") next.unshift(section);
    else if (role === "footer") next.push(section);
    else {
      // After the selected section, or else before the footer.
      const at = selectedSection && roleOf(selectedSection) === "section" ? next.indexOf(selectedSection) + 1 : next.findIndex((item) => roleOf(item) === "footer");
      next.splice(at === -1 ? next.length : at, 0, section);
    }
    change(next);
    select(section.key);
    announce(`${blockSpec(type).title} added${role !== "section" && multiPage ? " to every page" : ""}.`);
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
    const copy = withKey({ type: original.type, props: original.props });
    const next = [...sections];
    next.splice(index + 1, 0, copy);
    change(next);
    select(copy.key);
    announce(`${blockSpec(original.type).title} duplicated.`);
  };

  const remove = (key: string) => {
    const section = sections.find((item) => item.key === key);
    if (!section) return;
    change(sections.filter((item) => item.key !== key));
    if (selected === key) setSelected(null);
    announce(`${blockSpec(section.type).title} removed${roleOf(section) !== "section" && multiPage ? " from every page" : ""}. Undo brings it back.`);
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
    const sitePreset = SITE_PRESETS.find((item) => item.name === name);
    if (sitePreset) {
      changeSite(toEditor(sitePreset.site));
      setCurrentKey(null);
      setSelected(null);
      announce(`Started from ${sitePreset.name}, with ${sitePreset.site.pages.length} pages. Undo brings your site back.`);
      return;
    }
    const preset = PAGE_PRESETS.find((item) => item.name === name);
    if (!preset) return;
    setSelected(null);
    if (!multiPage) {
      // A one-page site is just this page: everything is replaced, the navbar and footer too.
      const next = toEditor(siteFromPage(preset.page, currentPage.name));
      changeSite({ ...next, pages: [{ ...next.pages[0]!, key: currentPage.key }] });
      announce(`Started from ${preset.name}. Undo brings your page back.`);
      return;
    }
    // In a site, only this page changes. The shared navbar and footer stay, or come from the
    // ready-made page when the site has none yet.
    const from = siteFromPage(preset.page);
    changeSite({
      header: editor.header ?? (from.header ? withKey(from.header) : null),
      footer: editor.footer ?? (from.footer ? withKey(from.footer) : null),
      pages: editor.pages.map((item) => (item.key === currentPage.key ? { ...item, sections: from.pages[0]!.sections.map(withKey) } : item)),
    });
    announce(`${currentPage.name} now has the ${preset.name} page's sections. Undo brings them back.`);
  };

  const resetSection = () => {
    if (!selectedSection) return;
    change(sections.map((section) => (section.key === selectedSection.key ? { ...section, props: {} } : section)));
    announce(`${blockSpec(selectedSection.type).title} reset to its defaults.`);
  };

  // --- Pages --------------------------------------------------------------------------------

  const navbarLinks = editor.header?.type === "navbar" ? ((sectionValues(editor.header).links as Values[] | undefined) ?? []) : null;
  const canLink = navbarLinks !== null && navbarLinks.length < NAVBAR_LINKS;

  const addPage = ({ name, path, start, addToNavbar }: NewPage) => {
    const added: EditorPage = { key: newKey("page"), name, path, sections: presetSections(start).map(withKey) };
    let header = editor.header;
    if (addToNavbar && header && navbarLinks && navbarLinks.length < NAVBAR_LINKS) {
      header = { ...header, ...updateSection(header, "links", [...navbarLinks, { label: name, href: path }]) };
    }
    changeSite({ ...editor, header, pages: [...editor.pages, added] });
    setCurrentKey(added.key);
    setSelected(null);
    announce(`${name} added at ${path}${header !== editor.header ? ", with a link in the navbar" : ""}.`);
  };

  const editPage = (key: string, { name, path }: { name: string; path: string }) => {
    const target = editor.pages.find((item) => item.key === key);
    if (!target) return;
    const from = target.path;
    // Links to the page follow it to its new path.
    const relink = (section: EditorSection | null) => (section && from !== path ? { ...section, props: moveLinks(section, from, path).props } : section);
    changeSite({
      header: relink(editor.header),
      footer: relink(editor.footer),
      pages: editor.pages.map((item) => ({
        ...item,
        ...(item.key === key ? { name, path } : {}),
        sections: from !== path ? item.sections.map((section) => relink(section)!) : item.sections,
      })),
    });
    announce(from !== path ? `${name} moved to ${path}, and links to it with it.` : `Page renamed to ${name}.`);
  };

  const duplicatePage = (key: string) => {
    const index = editor.pages.findIndex((item) => item.key === key);
    const original = editor.pages[index];
    if (!original) return;
    const path = freePath(normalizePath(`${original.path === HOME_PATH ? "/home" : original.path}-copy`), editor.pages.map((item) => item.path));
    const copy: EditorPage = { key: newKey("page"), name: `${original.name} copy`.slice(0, 40), path, sections: original.sections.map((section) => withKey(strip(section))) };
    const pages = [...editor.pages];
    pages.splice(index + 1, 0, copy);
    changeSite({ ...editor, pages });
    setCurrentKey(copy.key);
    setSelected(null);
    announce(`${original.name} duplicated as ${copy.name} at ${copy.path}.`);
  };

  const removePage = (key: string) => {
    const target = editor.pages.find((item) => item.key === key);
    if (!target || target.path === HOME_PATH) return;
    changeSite({ ...editor, pages: editor.pages.filter((item) => item.key !== key) });
    if (target.key === currentPage.key) setCurrentKey(null);
    announce(`${target.name} removed. Undo brings it back.`);
  };

  // Suggestions for link boxes: the site's pages and this page's anchors.
  const suggestions = [
    ...editor.pages.map((item) => ({ value: item.path, label: item.name })),
    ...resolved.flatMap((section) => (blockSpec(section.type).hasId && typeof section.values.id === "string" ? [{ value: `#${section.values.id}`, label: blockSpec(section.type).title }] : [])),
  ];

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
      <datalist id={LINK_SUGGESTIONS}>
        {suggestions.map((item) => (
          <option key={item.value} value={item.value} label={item.label} />
        ))}
      </datalist>

      <div className="flex flex-wrap items-center gap-2">
        <Select value="" onValueChange={startFrom}>
          <SelectTrigger size="sm" className="w-44" aria-label={multiPage ? "Start from a ready-made site, or fill this page from a ready-made page" : "Start from a ready-made site or page"}>
            <SelectValue placeholder="Start from…" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Sites</SelectLabel>
              {SITE_PRESETS.map((preset) => (
                <SelectItem key={preset.name} value={preset.name}>
                  {preset.name} ({preset.site.pages.length} pages)
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectGroup>
              <SelectLabel>{multiPage ? `Pages, for ${currentPage.name}` : "Pages"}</SelectLabel>
              {PAGE_PRESETS.map((preset) => (
                <SelectItem key={preset.name} value={preset.name}>
                  {preset.name}
                </SelectItem>
              ))}
            </SelectGroup>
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
          <ExportDialog site={site} theme={theme} link={link} disabled={!link || !siteHasSections(site)} />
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
        <div className="min-w-0 space-y-5 [grid-area:list]">
          <section aria-labelledby="page-pages-heading" className="space-y-3">
            <h2 id="page-pages-heading" className="text-sm font-semibold">
              Pages
            </h2>
            <PageList
              pages={editor.pages.map((item) => ({ key: item.key, name: item.name, path: item.path, sections: item.sections.length }))}
              current={currentPage.key}
              canLink={canLink}
              onSelect={showPage}
              onAdd={addPage}
              onEdit={editPage}
              onDuplicate={duplicatePage}
              onRemove={removePage}
            />
          </section>
          <section aria-labelledby="page-sections-heading" className="space-y-3">
            <h2 id="page-sections-heading" className="text-sm font-semibold">
              {multiPage ? `Sections on ${currentPage.name}` : "Sections"}
            </h2>
            <SectionList sections={sections} selected={selected} shared={multiPage} onSelect={select} onMove={move} onDuplicate={duplicate} onRemove={remove} onAdd={add} />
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
        </div>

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
            {multiPage ? <p className="min-w-0 truncate font-mono text-xs text-muted">{currentPage.path}</p> : null}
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
              title={`Preview of ${multiPage ? `the ${currentPage.name} page` : "the page"}, ${Viewport.label.toLowerCase()} width`}
              width={Viewport.width}
              onLoad={() => applyToFrame(frame.current, css, dark)}
              className="h-[36rem] rounded-xl border border-border bg-bg lg:h-[calc(100dvh-10.5rem)]"
            />
          </div>
          <p className="text-xs text-muted">
            Click a section in the preview to edit it.{" "}
            {multiPage ? "Links to the site's pages open them; other links don't leave the preview." : "Links don't leave the preview."}
          </p>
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
                  <p className="text-sm text-muted">
                    {blockSpec(selectedSection.type).description}.{shared ? " It is on every page, so changes show everywhere." : ""}
                  </p>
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

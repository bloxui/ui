/**
 * Pages written by someone other than the builder, such as an AI assistant through the Blox UI
 * MCP server. A page plan ({ sections, theme }) or a site plan ({ pages, theme }) becomes the
 * same clean page or site a share link gives, plus notes in plain words on everything that had
 * to be left out or changed, so the writer can fix it. Also describes the sections and their
 * settings for that writer.
 *
 * No React or Next here: the /builder/sections and /builder/link endpoints wrap these, and the
 * tests and the MCP server's tests call them directly.
 */

import { BENTO_VISUALS, BLOCK_TYPES, blockSpec, FEATURE_ICONS, isBlockType, type BlockType, type Field, type Values } from "./blocks.ts";
import { cleanField, cleanPage, encodePage, getValue, MAX_LINK_DATA, MAX_SECTIONS, pageBlocks, pageChecks, pageCode, sameValue, sectionValues, type PageSection, type PageState } from "./page.ts";
import {
  cleanName,
  cleanSite,
  encodeSite,
  HOME_PATH,
  isPagePath,
  MAX_NAME_LENGTH,
  MAX_PAGES,
  normalizePath,
  pageOf,
  pathFromName,
  siteBlocks,
  siteChecks,
  siteFiles,
  type SiteState,
} from "./site.ts";
import { brandFromHex, DEFAULT_THEME, parseTheme, THEME_PRESETS, themeQuery, type Theme } from "../theme.ts";

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/** A value as it appears in a note: short, on one line. */
function shown(value: unknown) {
  const text = typeof value === "string" ? JSON.stringify(value) : JSON.stringify(value) ?? String(value);
  return text.length > 60 ? `${text.slice(0, 57)}…` : text;
}

const quoted = (values: readonly (string | number)[]) => values.map((value) => `"${value}"`).join(", ");

/** What a field takes, in words, for a note about a value it could not use. */
function expected(field: Field): string {
  switch (field.kind) {
    case "text":
      return `text${field.maxLength ? ` (up to ${field.maxLength} characters)` : ""}`;
    case "link":
      return 'a link: "#anchor", "/path", "https://…", "mailto:…" or "tel:…"';
    case "optionalLink":
      return 'a link ("#anchor", "/path", "https://…"), or null to leave it out';
    case "number":
      return `a number from ${field.min} to ${field.max}`;
    case "toggle":
      return "true or false";
    case "date":
      return 'a date written like "2026-03-14"';
    case "select":
      return `one of ${quoted(field.options.map((option) => option.value))}`;
    case "strings":
      return `a list of text (up to ${field.max})`;
    case "list":
      return `a list (up to ${field.max}) of objects with ${quoted(field.fields.map((item) => item.key))}`;
  }
}

/** Notes on the values of one object (a section's props or one list entry) against its fields. */
function explainValues(fields: Field[], input: Record<string, unknown>, at: string, notes: string[]) {
  // Settings the block does not have. A dotted key ("author.name") is a field of an object.
  const known = new Map<string, Set<string>>();
  for (const field of fields) {
    const [head, ...rest] = field.key.split(".");
    if (!known.has(head!)) known.set(head!, new Set());
    if (rest.length) known.get(head!)!.add(rest.join("."));
  }
  const unknown: string[] = [];
  for (const key of Object.keys(input)) {
    const inner = known.get(key);
    if (!inner) {
      unknown.push(key);
      continue;
    }
    if (inner.size && isPlainObject(input[key])) {
      for (const sub of Object.keys(input[key] as object)) {
        if (!inner.has(sub)) unknown.push(`${key}.${sub}`);
      }
    }
  }
  if (unknown.length) {
    const hint = unknown.includes("headingLevel") ? " Heading levels are set for you: the first hero, pricing, contact or blog section gets the page's h1." : "";
    notes.push(`${at}: ${quoted(unknown)} ${unknown.length === 1 ? "is not a setting" : "are not settings"} here, so ${unknown.length === 1 ? "it was" : "they were"} left out. Settings: ${quoted([...known.keys()])}.${hint}`);
  }

  for (const field of fields) {
    const raw = getValue(input as Values, field.key);
    if (raw === undefined) continue;
    const where = `${at}: "${field.key}"`;
    // An optional setting given as empty or null just means "leave it out".
    const optional = "optional" in field && field.optional;
    if (optional && (raw === "" || raw === null)) continue;
    const value = cleanField(field, raw);
    if (value === undefined) {
      notes.push(`${where} was ${shown(raw)}, which it can't use: it takes ${expected(field)}. The default was kept.`);
      continue;
    }
    switch (field.kind) {
      case "text":
        if (typeof raw === "string" && field.maxLength && raw.length > field.maxLength) {
          notes.push(`${where} is ${raw.length} characters, so it was cut to ${field.maxLength}. Write a shorter one.`);
        }
        break;
      case "number":
        if (value !== raw) notes.push(`${where} was ${shown(raw)}; it takes ${expected(field)}, so it became ${value}.`);
        break;
      case "strings": {
        const items = raw as unknown[];
        if (items.some((item) => typeof item !== "string")) notes.push(`${where} can only hold text; other entries were left out.`);
        if (items.length > field.max) notes.push(`${where} has ${items.length} entries; only the first ${field.max} were kept.`);
        if (field.min && (value as string[]).filter((item) => item.trim()).length < field.min) {
          notes.push(`${where} needs at least ${field.min} entr${field.min === 1 ? "y" : "ies"}.`);
        }
        break;
      }
      case "list": {
        const items = raw as unknown[];
        items.slice(0, field.max).forEach((item, index) => {
          const entry = `${at}: "${field.key}"[${index}]`;
          if (!isPlainObject(item)) {
            notes.push(`${entry} was left out: each entry is an object with ${quoted(field.fields.map((sub) => sub.key))}.`);
            return;
          }
          explainValues(field.fields, item, entry, notes);
          // Words, links, prices and dates left out show a new entry's placeholder; on/off settings are just off.
          const missing = field.fields.filter(
            (sub) => sub.kind !== "toggle" && !("optional" in sub && sub.optional) && getValue(item as Values, sub.key) === undefined,
          );
          if (missing.length) {
            notes.push(`${entry} has no ${quoted(missing.map((sub) => sub.key))}, so it shows ${missing.map((sub) => shown(getValue(field.newItem, sub.key))).join(", ")}. Fill it in.`);
          }
        });
        if (items.length > field.max) notes.push(`${where} has ${items.length} entries; only the first ${field.max} were kept.`);
        if (field.min && (value as unknown[]).length < field.min) {
          notes.push(`${where} needs at least ${field.min} entr${field.min === 1 ? "y" : "ies"}, or the section is empty.`);
        }
        break;
      }
      default:
        break;
    }
  }
}

/** Settings whose words were left at the block's example content (the made-up "Nimbus" product). */
function exampleContent(page: PageState): { section: number; type: string; keys: string[] }[] {
  const result: { section: number; type: string; keys: string[] }[] = [];
  page.sections.forEach((section, index) => {
    const spec = blockSpec(section.type);
    const values = sectionValues(section);
    const keys = spec.fields
      .filter((field) => ["text", "strings", "list"].includes(field.kind) && field.key !== "id" && !("optional" in field && field.optional))
      // A setting that isn't shown, such as a turned-off button's label, shows nothing.
      .filter((field) => !field.showIf || field.showIf(values))
      .filter((field) => {
        const value = getValue(spec.defaults, field.key);
        return value !== undefined && value !== "" && sameValue(getValue(section.props, field.key) ?? value, value);
      })
      .map((field) => field.key);
    if (keys.length) result.push({ section: index + 1, type: section.type, keys });
  });
  return result;
}

/**
 * A theme from what a writer would give: a ready-made theme's name ("Forest"), a theme builder
 * link, its query ("hue=150&gray=stone") or a brand colour ("#16a34a").
 */
export function readTheme(input: unknown): { theme: Theme | null; note?: string } {
  if (input === undefined || input === null || input === "") return { theme: null };
  const names = THEME_PRESETS.map((preset) => preset.name);
  const fail = {
    theme: null,
    note: `The theme ${shown(input)} wasn't used. Give one of ${quoted(names)}, a brand colour like "#16a34a", or a link from the theme builder.`,
  };
  if (typeof input !== "string") return fail;
  const text = input.trim();
  const preset = THEME_PRESETS.find((item) => item.name.toLowerCase() === text.toLowerCase());
  if (preset) return { theme: preset.theme };
  if (/^#?[\da-f]{6}$/i.test(text)) {
    const brand = brandFromHex(text.startsWith("#") ? text : `#${text}`);
    return brand ? { theme: { ...DEFAULT_THEME, ...brand } } : fail;
  }
  if (/^https?:\/\//i.test(text)) {
    try {
      const url = new URL(text);
      return /\/themes\/?$/.test(url.pathname) ? { theme: parseTheme(url.searchParams) } : fail;
    } catch {
      return fail;
    }
  }
  if (/^[\w.%-]+=[\w.%-]*(&[\w.%-]+=[\w.%-]*)*$/.test(text)) return { theme: parseTheme(new URLSearchParams(text)) };
  return fail;
}

/** The section order a page needs, as notes, when the plan had it otherwise. */
function orderNotes(types: string[], notes: string[]) {
  const roles = types.map((type) => blockSpec(type as BlockType).role);
  const header = roles.indexOf("header");
  const footer = roles.lastIndexOf("footer");
  if (roles.filter((role) => role === "header").length > 1) notes.push("A page has one navbar; only the first was kept.");
  if (roles.filter((role) => role === "footer").length > 1) notes.push("A page has one footer; only the first was kept.");
  if (header > 0) notes.push("The navbar was moved to the top of the page.");
  if (footer !== -1 && roles.slice(roles.indexOf("footer") + 1).some((role) => role === "section")) notes.push("The footer was moved to the bottom of the page.");
}

export interface PlanResult {
  page: PageState;
  theme: Theme | null;
  /** Everything that was left out or changed, for the writer to fix. */
  notes: string[];
}

/** The sections of a plan that can be used, with notes on the rest. `at` names where they are. */
function readSections(list: unknown[], at: (index: number) => string, notes: string[]) {
  const usable: { type: BlockType; props: Record<string, unknown> }[] = [];
  list.forEach((entry, index) => {
    const where = at(index);
    if (!isPlainObject(entry)) return notes.push(`${where} was left out: each section is an object with "type" and "props".`);
    if (!isBlockType(entry.type)) {
      return notes.push(`${where} was left out: ${shown(entry.type)} is not a section. Sections: ${quoted(BLOCK_TYPES)}.`);
    }
    if (entry.props !== undefined && !isPlainObject(entry.props)) {
      notes.push(`${where} (${entry.type}): "props" must be an object, so the defaults were used.`);
    } else if (entry.props) {
      explainValues(blockSpec(entry.type).fields, entry.props, `${where} (${entry.type})`, notes);
    }
    usable.push({ type: entry.type, props: isPlainObject(entry.props) ? entry.props : {} });
  });
  return usable;
}

/** A page plan, cleaned exactly as a share link is, with notes on what changed. */
export function readPagePlan(plan: unknown): PlanResult {
  const notes: string[] = [];
  if (!isPlainObject(plan) || !Array.isArray(plan.sections)) {
    return { page: { sections: [] }, theme: null, notes: ['A page plan is an object with "sections": a list of { "type", "props" }.'] };
  }
  const usable = readSections(plan.sections, (index) => `Section ${index + 1}`, notes);
  if (usable.length > MAX_SECTIONS) notes.push(`A page holds up to ${MAX_SECTIONS} sections; the rest were left out.`);
  orderNotes(usable.slice(0, MAX_SECTIONS).map((section) => section.type), notes);

  const { theme, note } = readTheme(plan.theme);
  if (note) notes.push(note);
  return { page: cleanPage({ sections: usable }), theme, notes };
}

export interface SitePlanResult {
  site: SiteState;
  theme: Theme | null;
  notes: string[];
}

/**
 * A site plan: { pages: [{ name, path, sections }], theme }. The site has one navbar and one
 * footer, shared by every page, so they may sit on any page (usually the home page). Any other
 * navbar or footer that differs from the first is left out, with a note.
 */
export function readSitePlan(plan: unknown): SitePlanResult {
  const notes: string[] = [];
  const empty = { site: cleanSite({}), theme: null };
  if (!isPlainObject(plan) || !Array.isArray(plan.pages) || plan.pages.length === 0) {
    return { ...empty, notes: ['A site plan is an object with "pages": a list of { "name", "path", "sections" }.'] };
  }
  if (plan.sections !== undefined) notes.push('Give "sections" for one page or "pages" for a site, not both. The pages were used.');
  if (plan.pages.length > MAX_PAGES) notes.push(`A site holds up to ${MAX_PAGES} pages; the rest were left out.`);

  const pages: { name: string; path: string; sections: PageSection[] }[] = [];
  const shared: Record<"header" | "footer", { section: PageSection; at: string } | null> = { header: null, footer: null };

  plan.pages.slice(0, MAX_PAGES).forEach((entry, index) => {
    const label = isPlainObject(entry) && typeof entry.name === "string" && entry.name.trim() ? `Page ${index + 1} ("${entry.name.trim().slice(0, MAX_NAME_LENGTH)}")` : `Page ${index + 1}`;
    if (!isPlainObject(entry)) return notes.push(`${label} was left out: each page is an object with "name", "path" and "sections".`);

    // The path: as given when it can be used, else made from what was given or from the name.
    let path = typeof entry.path === "string" ? entry.path.trim() : "";
    if (!isPagePath(path as unknown)) {
      const fixed = path ? normalizePath(path.startsWith("/") ? path : `/${path}`) : pathFromName(typeof entry.name === "string" ? entry.name : "");
      // A path that had to be fixed never becomes the home page; only "/" itself does.
      if (isPagePath(fixed) && fixed !== HOME_PATH) {
        notes.push(`${label}: ${path ? `the path ${shown(entry.path)} became` : "has no path, so it got"} "${fixed}". Paths are "/" or lowercase words with dashes, like "/pricing" or "/docs/start".`);
        path = fixed;
      } else {
        return notes.push(`${label} was left out: ${shown(entry.path ?? null)} can't be a path. Give one like "/pricing" ("/" is the home page).`);
      }
    }
    if (pages.some((page) => page.path === path)) return notes.push(`${label} was left out: another page already uses "${path}".`);
    if (typeof entry.name === "string" && entry.name.trim().length > MAX_NAME_LENGTH) notes.push(`${label}: the name was cut to ${MAX_NAME_LENGTH} characters.`);

    const list = Array.isArray(entry.sections) ? entry.sections : [];
    if (!Array.isArray(entry.sections)) notes.push(`${label} has no "sections" list, so it is empty.`);
    const usable = readSections(list, (at) => `${label}, section ${at + 1}`, notes);
    if (usable.filter((section) => blockSpec(section.type).role === "section").length > MAX_SECTIONS) {
      notes.push(`${label} holds up to ${MAX_SECTIONS} sections; the rest were left out.`);
    }

    const own: PageSection[] = [];
    for (const section of cleanPage({ sections: usable.filter((item) => blockSpec(item.type).role === "section") }).sections) own.push(section);
    // Navbars and footers: the first of each is the site's; one that differs is left out.
    for (const role of ["header", "footer"] as const) {
      for (const item of usable.filter((section) => blockSpec(section.type).role === role)) {
        const [clean] = cleanPage({ sections: [item] }).sections;
        if (!clean) continue;
        const first = shared[role];
        const what = role === "header" ? "navbar" : "footer";
        if (!first) shared[role] = { section: clean, at: label };
        else if (!sameValue(clean.props, first.section.props) || clean.type !== first.section.type) {
          notes.push(`${label}: a site has one ${what}, shared by every page, so this page's ${what} was left out. The one on ${first.at} is used; put every change there.`);
        }
      }
    }
    pages.push({ name: cleanName(entry.name, path), path, sections: own });
  });

  if (pages.length && !pages.some((page) => page.path === HOME_PATH)) {
    notes.push(`No page has the path "/", so ${pages[0]!.name} became the home page. Give the home page the path "/".`);
  }
  const { theme, note } = readTheme(plan.theme);
  if (note) notes.push(note);
  return { site: cleanSite({ header: shared.header?.section ?? null, footer: shared.footer?.section ?? null, pages }), theme, notes };
}

const sectionList = (page: PageState) => page.sections.map((section) => ({ type: section.type, title: blockSpec(section.type).title }));

/** What /builder/link answers for a site plan: the site as a builder link, every page's code, and what to fix. */
async function createSiteLink(plan: Record<string, unknown>, origin: string) {
  const { site, theme, notes } = readSitePlan(plan);
  if (!site.header && !site.footer && site.pages.every((page) => page.sections.length === 0)) {
    return { status: 400, body: { error: "The site has no sections it can use.", notes } };
  }
  const encoded = await encodeSite(site);
  if (encoded.length > MAX_LINK_DATA) return { status: 413, body: { error: "The site is too long for a link. Use fewer pages, or fewer or shorter sections.", notes } };
  const query = theme ? themeQuery(theme) : "";
  const files = siteFiles(site);
  return {
    status: 200,
    body: {
      link: `${origin}/builder?page=${encoded}${query ? `&${query}` : ""}`,
      pages: site.pages.map((page, index) => ({ name: page.name, path: page.path, file: files[index]!.file, sections: sectionList(pageOf(site, index)), code: files[index]!.code })),
      sections: sectionList(pageOf(site, 0)),
      blocks: siteBlocks(site),
      notes,
      checks: siteChecks(site),
      // The navbar and footer are the same on every page, so only the home page lists them.
      exampleContent: site.pages.flatMap((page, index) =>
        exampleContent(pageOf(site, index))
          .filter((entry) => index === 0 || blockSpec(entry.type as BlockType).role === "section")
          .map((entry) => ({ page: page.path, ...entry })),
      ),
      ...(query ? { theme: query } : {}),
      code: files[0]!.code,
    },
  };
}

/** What /builder/link answers: the page (or site) as a builder link, its code, and what to fix. */
export async function createPageLink(plan: unknown, origin: string) {
  if (isPlainObject(plan) && plan.pages !== undefined) return createSiteLink(plan, origin);
  const { page, theme, notes } = readPagePlan(plan);
  if (page.sections.length === 0) {
    return { status: 400, body: { error: "The page has no sections it can use.", notes } };
  }
  const encoded = await encodePage(page);
  if (encoded.length > MAX_LINK_DATA) return { status: 413, body: { error: "The page is too long for a link. Use fewer or shorter sections.", notes } };
  const query = theme ? themeQuery(theme) : "";
  return {
    status: 200,
    body: {
      link: `${origin}/builder?page=${encoded}${query ? `&${query}` : ""}`,
      sections: sectionList(page),
      blocks: pageBlocks(page),
      notes,
      checks: pageChecks(page),
      exampleContent: exampleContent(page),
      ...(query ? { theme: query } : {}),
      code: pageCode(page),
    },
  };
}

/** A field as JSON for the writer: what it takes, without the builder's own display details. */
function describeField(field: Field): Record<string, unknown> {
  const base: Record<string, unknown> = { key: field.key, kind: field.kind, label: field.label };
  if (field.hint) base.hint = field.hint;
  if ("optional" in field && field.optional) base.optional = true;
  switch (field.kind) {
    case "text":
      return { ...base, ...(field.maxLength ? { maxLength: field.maxLength } : {}), ...(field.multiline ? { multiline: true } : {}) };
    case "number":
      return { ...base, min: field.min, max: field.max };
    case "select":
      return { ...base, options: field.options.map((option) => option.value) };
    case "strings":
      return { ...base, max: field.max, ...(field.min ? { min: field.min } : {}) };
    case "list":
      return { ...base, max: field.max, ...(field.min ? { min: field.min } : {}), fields: field.fields.map(describeField) };
    case "optionalLink":
      return { ...base, nullable: true };
    default:
      return base;
  }
}

/** What /builder/sections answers: every section a page can have, with its settings and defaults. */
export function pageSections() {
  return {
    format: 1,
    maxSections: MAX_SECTIONS,
    maxPages: MAX_PAGES,
    rules: [
      "A page is a list of sections. A navbar (role header) always comes first and a footer last; a page has at most one of each.",
      "props holds only the settings you change; anything left out keeps the default shown here.",
      "Heading levels are set for you: the first hero, pricing, contact or blog section gets the page's h1.",
      `A site is a list of up to ${MAX_PAGES} pages, each { name, path, sections }. The home page has the path "/"; others are lowercase words with dashes, like "/pricing" or "/docs/start".`,
      "Every page of a site shares one navbar and one footer: put them on the home page only. Link pages to each other with their paths, e.g. \"/pricing\" or \"/#features\".",
    ],
    sections: BLOCK_TYPES.map((type) => {
      const spec = blockSpec(type);
      return {
        type,
        title: spec.title,
        description: spec.description,
        role: spec.role,
        fields: spec.fields.map(describeField),
        defaults: spec.defaults,
      };
    }),
    icons: Object.keys(FEATURE_ICONS),
    visuals: Object.keys(BENTO_VISUALS),
    themes: THEME_PRESETS.map((preset) => preset.name),
  };
}

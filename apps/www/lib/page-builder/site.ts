/**
 * A site made in the page builder: several pages, each with its own sections, sharing one
 * navbar and one footer. A site with only a home page is just a page, and its link and code are
 * exactly the ones a single page has, so every link made before sites existed still opens.
 *
 * No React here, so it runs in the endpoints and in plain Node tests.
 */

import { blockSpec, type Field, type FieldValue, type Values } from "./blocks.ts";
import {
  cleanPage,
  compactSection,
  decodeData,
  decodePage,
  encodeData,
  encodePage,
  expandSection,
  pageBlocks,
  pageChecks,
  pageCode,
  PAGE_PRESETS,
  safeHref,
  sectionValues,
  type CodeOptions,
  type PageSection,
  type PageState,
} from "./page.ts";

export interface SitePage {
  /** What the builder and the browser tab call the page, e.g. "Pricing". */
  name: string;
  /** Where it lives: "/" for the home page, "/pricing", "/docs/start". */
  path: string;
  /** The page's own sections, between the shared navbar and footer. */
  sections: PageSection[];
}

export interface SiteState {
  header: PageSection | null;
  footer: PageSection | null;
  /** The home page ("/") first. */
  pages: SitePage[];
}

export const MAX_PAGES = 10;
export const HOME_PATH = "/";
export const HOME_NAME = "Home";
export const MAX_NAME_LENGTH = 40;
const MAX_PATH_LENGTH = 60;
const MAX_DEPTH = 3;
const SEGMENT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

// --- Paths ----------------------------------------------------------------------------------

/**
 * Whether a path can be a page: "/" or up to three parts of lowercase letters, digits and
 * single dashes. That keeps every page a plain folder in app/, never one Next.js treats
 * specially, such as "(group)", "[slug]" or "_private".
 */
export function isPagePath(value: unknown): value is string {
  if (value === HOME_PATH) return true;
  if (typeof value !== "string" || value.length > MAX_PATH_LENGTH || !value.startsWith("/")) return false;
  const parts = value.slice(1).split("/");
  return parts.length <= MAX_DEPTH && parts.every((part) => SEGMENT.test(part));
}

/** A path from what someone typed: "/About us/" → "/about-us". Empty when nothing usable is left. */
export function normalizePath(input: string): string {
  const parts = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split("/")
    .map((part) => part.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""))
    .filter(Boolean);
  if (parts.length === 0) return input.trim().startsWith("/") ? HOME_PATH : "";
  return `/${parts.slice(0, MAX_DEPTH).join("/")}`.slice(0, MAX_PATH_LENGTH).replace(/-+$/, "");
}

/** The path a page with this name would get: "About us" → "/about-us". */
export const pathFromName = (name: string) => {
  const path = normalizePath(name.replaceAll("/", " "));
  return path === HOME_PATH ? "" : path;
};

/** A name for a page that has only a path: "/docs/getting-started" → "Getting started". */
export function nameFromPath(path: string): string {
  if (path === HOME_PATH) return HOME_NAME;
  const last = path.split("/").pop() ?? "";
  const words = last.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** A path not taken yet: "/pricing", then "/pricing-2"… */
export function freePath(wanted: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(wanted)) return wanted;
  for (let number = 2; ; number += 1) {
    const path = `${wanted.slice(0, MAX_PATH_LENGTH - String(number).length - 1)}-${number}`;
    if (!used.has(path)) return path;
  }
}

/** The page's file inside the app folder: "/" → "page.tsx", "/pricing" → "pricing/page.tsx". */
export const pageFile = (path: string) => (path === HOME_PATH ? "page.tsx" : `${path.slice(1)}/page.tsx`);

/** The page a link inside the site goes to: "/pricing#faq" → "/pricing". Null for other links. */
export function linkPath(href: string): string | null {
  const value = href.trim();
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  const path = value.split(/[?#]/)[0]!.replace(/\/+$/, "");
  return path === "" ? HOME_PATH : path;
}

// --- Pages and sites ------------------------------------------------------------------------

/** One page of the site as a whole page: the shared navbar, its sections, the shared footer. */
export function pageOf(site: SiteState, index: number): PageState {
  const page = site.pages[index];
  return { sections: [...(site.header ? [site.header] : []), ...(page?.sections ?? []), ...(site.footer ? [site.footer] : [])] };
}

/** A single page as a site with only a home page. */
export function siteFromPage(page: PageState, name = HOME_NAME): SiteState {
  const role = (section: PageSection) => blockSpec(section.type).role;
  return {
    header: page.sections.find((section) => role(section) === "header") ?? null,
    footer: page.sections.find((section) => role(section) === "footer") ?? null,
    pages: [{ name, path: HOME_PATH, sections: page.sections.filter((section) => role(section) === "section") }],
  };
}

/** Whether the site is one home page, which links and code write as a plain page. */
export const isSinglePage = (site: SiteState) => site.pages.length === 1 && site.pages[0]!.path === HOME_PATH && site.pages[0]!.name === HOME_NAME;

/** A page name, cleaned: one line, not too long. */
export const cleanName = (value: unknown, path: string) => {
  const name = typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH).trim() : "";
  return name || nameFromPath(path);
};

/** The one section of a role, cleaned, from anything. */
function cleanShared(input: unknown, role: "header" | "footer"): PageSection | null {
  const [section] = cleanPage({ sections: [input] }).sections;
  return section && blockSpec(section.type).role === role ? section : null;
}

/**
 * A site from anywhere (a link, a request), with everything checked as a page's sections are.
 * Pages with a path that can't be used, or one already taken, are left out. Without a home page,
 * the first page becomes it, so a site always has one.
 */
export function cleanSite(input: unknown): SiteState {
  const value = isPlainObject(input) ? input : {};
  const pages: SitePage[] = [];
  for (const entry of Array.isArray(value.pages) ? value.pages : []) {
    if (pages.length >= MAX_PAGES) break;
    if (!isPlainObject(entry) || !isPagePath(entry.path) || pages.some((page) => page.path === entry.path)) continue;
    const sections = cleanPage({ sections: Array.isArray(entry.sections) ? entry.sections : [] }).sections.filter((section) => blockSpec(section.type).role === "section");
    pages.push({ name: cleanName(entry.name, entry.path), path: entry.path, sections });
  }
  if (pages.length === 0) pages.push({ name: HOME_NAME, path: HOME_PATH, sections: [] });
  if (!pages.some((page) => page.path === HOME_PATH)) pages[0] = { ...pages[0]!, path: HOME_PATH };
  pages.sort((a, b) => Number(b.path === HOME_PATH) - Number(a.path === HOME_PATH));
  return { header: cleanShared(value.header, "header"), footer: cleanShared(value.footer, "footer"), pages };
}

// --- Links ----------------------------------------------------------------------------------

const SITE_FORMAT = "2";

/** The site as a link's "page" parameter. A single page keeps the single-page format. */
export async function encodeSite(site: SiteState): Promise<string> {
  if (isSinglePage(site)) return encodePage(pageOf(site, 0));
  return encodeData(SITE_FORMAT, {
    h: site.header ? compactSection(site.header) : null,
    f: site.footer ? compactSection(site.footer) : null,
    p: site.pages.map((page) => [page.name, page.path, page.sections.map(compactSection)]),
  });
}

/** Reads a "page" parameter, a single page's or a site's. Returns null when it is neither. */
export async function decodeSite(value: string): Promise<SiteState | null> {
  const decoded = await decodeData(value);
  if (!decoded) return null;
  if (decoded.format !== SITE_FORMAT) {
    const page = await decodePage(value);
    return page ? siteFromPage(page) : null;
  }
  const data = decoded.data;
  if (!isPlainObject(data) || !Array.isArray(data.p)) return null;
  return cleanSite({
    header: expandSection(data.h),
    footer: expandSection(data.f),
    pages: data.p.map((entry) =>
      Array.isArray(entry) ? { name: entry[0], path: entry[1], sections: Array.isArray(entry[2]) ? entry[2].map(expandSection) : [] } : null,
    ),
  });
}

// --- Links inside the site ------------------------------------------------------------------

/** Every link a section's settings hold, with the field it is in, at any depth. */
function eachLink(fields: Field[], values: Values, visit: (href: string, field: Field) => void) {
  for (const field of fields) {
    const value = field.key.split(".").reduce<FieldValue | undefined>((current, part) => (isPlainObject(current) ? (current as Values)[part] : undefined), values);
    if ((field.kind === "link" || field.kind === "optionalLink") && typeof value === "string") visit(value, field);
    else if (field.kind === "list" && Array.isArray(value)) {
      for (const item of value) if (isPlainObject(item)) eachLink(field.fields, item as Values, visit);
    }
  }
}

/** Returns new settings with links changed by `change`, at any depth. Settings left alone stay as they are. */
function mapLinks(fields: Field[], values: Values, change: (href: string) => string): Values {
  let next = values;
  for (const field of fields) {
    if (field.key.includes(".")) {
      const [head, ...rest] = field.key.split(".") as [string, ...string[]];
      const inner = next[head];
      if (!isPlainObject(inner)) continue;
      const mapped = mapLinks([{ ...field, key: rest.join(".") }], inner as Values, change);
      if (mapped !== inner) next = { ...next, [head]: mapped };
      continue;
    }
    const value = next[field.key];
    if ((field.kind === "link" || field.kind === "optionalLink") && typeof value === "string") {
      const changed = change(value);
      if (changed !== value) next = { ...next, [field.key]: changed };
    } else if (field.kind === "list" && Array.isArray(value)) {
      const items = value.map((item) => (isPlainObject(item) ? mapLinks(field.fields, item as Values, change) : item));
      if (items.some((item, index) => item !== value[index])) next = { ...next, [field.key]: items };
    }
  }
  return next;
}

/**
 * A section with its links to one page sent to another, for when a page's path changes: a link
 * to "/pricing#faq" becomes "/plans#faq". Links to "/pricing-old" are someone else's.
 */
export function moveLinks(section: PageSection, from: string, to: string): PageSection {
  const props = mapLinks(blockSpec(section.type).fields, section.props, (href) => {
    if (linkPath(href) !== from) return href;
    const rest = href.trim().slice(from === HOME_PATH ? 1 : from.length).replace(/^\/+(?=[?#]|$)/, "");
    return `${to}${rest}`;
  });
  return props === section.props ? section : { ...section, props };
}

/** Every section of the site, with where it is, for checks that look at the whole site. */
function everySection(site: SiteState) {
  return [
    ...(site.header ? [{ section: site.header, where: "the navbar" }] : []),
    ...site.pages.flatMap((page) => page.sections.map((section) => ({ section, where: `${blockSpec(section.type).title} on ${page.name}` }))),
    ...(site.footer ? [{ section: site.footer, where: "the footer" }] : []),
  ];
}

/** Links to pages the site doesn't have, for a site of more than one page. */
export function linkChecks(site: SiteState): string[] {
  if (isSinglePage(site)) return [];
  const paths = new Set(site.pages.map((page) => page.path));
  const checks: string[] = [];
  for (const { section, where } of everySection(site)) {
    const missing = new Set<string>();
    eachLink(blockSpec(section.type).fields, sectionValues(section), (href) => {
      const path = linkPath(href);
      if (path && safeHref(href) && !paths.has(path)) missing.add(path);
    });
    for (const path of missing) checks.push(`A link in ${where} goes to ${path}, which isn't a page of this site. Add the page or change the link.`);
  }
  return checks;
}

/** Things worth fixing on one page, and links anywhere that go nowhere. */
export function siteChecks(site: SiteState): string[] {
  if (isSinglePage(site)) return pageChecks(pageOf(site, 0));
  const checks = site.pages.flatMap((page, index) => {
    if (page.sections.length === 0) return [`${page.name} (${page.path}) has no sections of its own yet.`];
    return pageChecks(pageOf(site, index))
      .filter((check) => !check.startsWith("Add a section between"))
      .map((check) => `${page.name} (${page.path}): ${check}`);
  });
  return [...checks, ...linkChecks(site)];
}

/** The registry items the whole site needs, in the order they first appear. */
export const siteBlocks = (site: SiteState): string[] => [...new Set(site.pages.flatMap((_, index) => pageBlocks(pageOf(site, index))))];

/** Whether the site has anything to use. */
export const siteHasSections = (site: SiteState) => Boolean(site.header || site.footer || site.pages.some((page) => page.sections.length));

// --- Code -----------------------------------------------------------------------------------

export interface SiteFile {
  name: string;
  path: string;
  /** Inside the app folder: "page.tsx", "pricing/page.tsx". */
  file: string;
  code: string;
}

/** Each page as its own page.tsx. Every page but the home page sets its title. */
export function siteFiles(site: SiteState, options: Omit<CodeOptions, "title"> = {}): SiteFile[] {
  return site.pages.map((page, index) => ({
    name: page.name,
    path: page.path,
    file: pageFile(page.path),
    code: pageCode(pageOf(site, index), { ...options, title: page.path === HOME_PATH ? undefined : page.name }),
  }));
}

// --- Starting points ------------------------------------------------------------------------

const middleOf = (name: string) => PAGE_PRESETS.find((preset) => preset.name === name)!.page.sections.filter((section) => blockSpec(section.type).role === "section");

/** A section with some settings changed, e.g. links sent to the site's own pages. */
const withProps = (section: PageSection, props: Values): PageSection => ({ ...section, props: { ...section.props, ...props } });

const link = (label: string, href: string) => ({ label, href });

function saasWebsite(): SiteState {
  const home = middleOf("SaaS landing").map((section) => (section.type === "hero-section" ? withProps(section, { secondaryHref: "/pricing" }) : section));
  const pricing = middleOf("Pricing").map((section) => (section.type === "cta" ? withProps(section, { primaryHref: "/contact" }) : section));
  const contact = middleOf("Contact");
  const blog = middleOf("Blog");
  return cleanSite({
    header: {
      type: "navbar",
      props: { links: [link("Features", "/#features"), link("Pricing", "/pricing"), link("Blog", "/blog"), link("Contact", "/contact")], signInHref: "/contact", ctaHref: "/pricing" },
    },
    footer: {
      type: "footer",
      props: {
        columns: [
          { title: "Product", links: [link("Features", "/#features"), link("Pricing", "/pricing"), link("Customers", "/#customers")] },
          { title: "Company", links: [link("Blog", "/blog"), link("Contact", "/contact")] },
        ],
      },
    },
    pages: [
      { name: HOME_NAME, path: HOME_PATH, sections: home },
      { name: "Pricing", path: "/pricing", sections: pricing },
      { name: "Blog", path: "/blog", sections: blog },
      { name: "Contact", path: "/contact", sections: contact },
    ],
  });
}

/** Whole sites to start from. */
export const SITE_PRESETS: { name: string; description: string; site: SiteState }[] = [
  { name: "SaaS website", description: "Home, Pricing, Blog and Contact, linked together", site: saasWebsite() },
];

/**
 * Reads the Blox UI registry (a URL or a local folder) and answers questions about it:
 * search, dependency trees, install commands and source with project imports.
 */

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const DEFAULT_REGISTRY = "https://bloxui-kit.vercel.app/r";
export const CLI = "@bloxui/cli";

/** Import paths a typical Next.js project uses, written into source when the caller gives none. */
export const DEFAULT_ALIASES = { ui: "@/components/ui", lib: "@/lib" };

export class RegistryError extends Error {}

const isUrl = (source) => /^https?:\/\//.test(source);

/** The docs site a registry URL belongs to ("https://x.app/r" → "https://x.app"), or null for a folder. */
export function siteFor(source) {
  if (!isUrl(source)) return null;
  return source.replace(/\/+$/, "").replace(/\/r$/, "");
}

/**
 * A cached reader for registry files. Entries are kept for `ttl` ms so a long-running
 * server picks up new components without a restart.
 */
export function createRegistry(source = DEFAULT_REGISTRY, { ttl = 10 * 60 * 1000, fetch: fetchImpl = globalThis.fetch } = {}) {
  const cache = new Map();
  const site = siteFor(source);

  async function fetchText(url) {
    let response;
    try {
      response = await fetchImpl(url, { headers: { "User-Agent": "bloxui-mcp" } });
    } catch (error) {
      throw new RegistryError(`Could not reach ${url} (${error.cause?.code ?? error.message}).`);
    }
    if (response.status === 404) return null;
    if (!response.ok) throw new RegistryError(`${url} returned ${response.status}.`);
    return response.text();
  }

  function cached(key, load) {
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < ttl) return hit.promise;
    const promise = load();
    cache.set(key, { at: Date.now(), promise });
    // A failed request should not stay cached.
    promise.catch(() => cache.delete(key));
    return promise;
  }

  async function loadJson(file) {
    return cached(file, async () => {
      if (isUrl(source)) {
        const text = await fetchText(`${source.replace(/\/+$/, "")}/${file}`);
        return text === null ? null : JSON.parse(text);
      }
      const path = join(source, file);
      if (!existsSync(path)) return null;
      return JSON.parse(await readFile(path, "utf8"));
    });
  }

  return {
    source,
    site,
    async index() {
      const index = await loadJson("index.json");
      if (!index) throw new RegistryError(`No registry found at ${source}.`);
      return index;
    },
    /** Full item with file contents, or null when there is no such item. */
    async item(name) {
      if (!/^[a-z0-9-]+$/.test(name)) return null;
      return loadJson(`${name}.json`);
    },
    /** The component's docs page as Markdown (usage example and props), or null. */
    async docs(name) {
      if (!site || !/^[a-z0-9-]+$/.test(name)) return null;
      return cached(`docs:${name}`, () => fetchText(`${site}/docs/components/${name}.md`));
    },
    /** Every section the page builder offers, with its settings and defaults. */
    async pageSections() {
      requireSite();
      return cached("page-sections", async () => {
        const text = await fetchText(`${site}/builder/sections`);
        if (text === null) throw new RegistryError(`${site} has no page builder.`);
        const data = JSON.parse(text);
        if (data?.format !== 1 || !Array.isArray(data.sections)) throw new RegistryError(`${site}/builder/sections did not describe the page builder's sections.`);
        return data;
      });
    },
    /**
     * Sends a page plan to the page builder, which checks it and answers with a link to the
     * page, its code and notes on what it had to change. Nothing is stored on the site.
     */
    async createPage(plan) {
      requireSite();
      const url = `${site}/builder/link`;
      let response;
      try {
        response = await fetchImpl(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "User-Agent": "bloxui-mcp" },
          body: JSON.stringify(plan),
        });
      } catch (error) {
        throw new RegistryError(`Could not reach ${url} (${error.cause?.code ?? error.message}).`);
      }
      let body;
      try {
        body = await response.json();
      } catch {
        throw new RegistryError(`${url} returned ${response.status} without a page.`);
      }
      if (!response.ok) {
        const notes = Array.isArray(body?.notes) && body.notes.length ? `\n\n${body.notes.map((note) => `- ${note}`).join("\n")}` : "";
        throw new RegistryError(`${body?.error ?? `${url} returned ${response.status}.`}${notes}`);
      }
      // Hand out only a link to this site's own page builder.
      if (typeof body?.link !== "string" || !body.link.startsWith(`${site}/builder?page=`) || typeof body.code !== "string") {
        throw new RegistryError(`${url} did not return a page.`);
      }
      return body;
    },
  };

  function requireSite() {
    if (!site) {
      throw new RegistryError(
        `Making pages needs the Blox UI website, but this server reads a local registry folder (${source}). Start it with --registry ${DEFAULT_REGISTRY}, the default.`,
      );
    }
  }
}

// --- Search -------------------------------------------------------------------------------

/** Other words people use for the same thing. Keys and values are matched as whole words. */
const SYNONYMS = {
  modal: ["dialog", "sheet", "drawer"],
  popup: ["dialog", "popover", "popconfirm"],
  dropdown: ["dropdown-menu", "select", "combobox"],
  toast: ["toast", "notification"],
  notification: ["toast", "alert"],
  snackbar: ["toast"],
  loader: ["spinner", "skeleton", "progress"],
  loading: ["spinner", "skeleton", "progress"],
  table: ["table", "data-table"],
  grid: ["grid", "data-table"],
  chart: ["chart", "line-chart", "bar-chart", "area-chart", "donut-chart"],
  graph: ["chart", "line-chart", "bar-chart"],
  pie: ["donut-chart"],
  autocomplete: ["combobox", "command", "mentions"],
  search: ["command", "combobox"],
  upload: ["file-upload"],
  date: ["date-picker", "calendar"],
  time: ["time-picker"],
  toggle: ["switch", "toggle"],
  checkbox: ["checkbox"],
  radio: ["radio-group", "segmented-bar"],
  tabs: ["tabs", "segmented-bar"],
  nav: ["navigation-menu", "sidebar", "breadcrumb", "menubar"],
  navbar: ["block-navbar", "navigation-menu", "menubar"],
  header: ["block-navbar"],
  footer: ["block-footer"],
  newsletter: ["block-newsletter", "block-footer"],
  subscribe: ["block-newsletter"],
  team: ["block-team", "avatar"],
  people: ["block-team"],
  about: ["block-content", "block-team"],
  story: ["block-content"],
  steps: ["block-steps", "stepper"],
  process: ["block-steps"],
  comparison: ["block-comparison", "table"],
  compare: ["block-comparison"],
  changelog: ["block-changelog", "timeline"],
  releases: ["block-changelog"],
  features: ["block-features", "block-bento-grid"],
  bento: ["block-bento-grid"],
  logos: ["block-logo-cloud"],
  customers: ["block-logo-cloud", "block-testimonials"],
  testimonials: ["block-testimonials"],
  reviews: ["block-testimonials", "rating"],
  stats: ["block-stats", "statistic", "kpi-card"],
  faq: ["block-faq", "accordion"],
  cta: ["block-cta"],
  contact: ["block-contact"],
  blog: ["block-blog-posts"],
  marketing: ["template-landing", "block-hero-section", "block-features", "block-cta"],
  menu: ["dropdown-menu", "context-menu", "menubar", "navigation-menu"],
  tooltip: ["tooltip", "hover-card"],
  stars: ["rating"],
  otp: ["input-otp", "block-otp-verify"],
  login: ["block-login"],
  signin: ["block-login"],
  signup: ["block-signup"],
  register: ["block-signup"],
  auth: ["block-login", "block-signup", "block-forgot-password", "block-otp-verify"],
  dashboard: ["block-dashboard", "block-analytics", "kpi-card"],
  pricing: ["block-pricing"],
  settings: ["block-settings"],
  profile: ["block-profile", "avatar"],
  "404": ["block-not-found", "block-error-page", "result"],
  landing: ["template-landing", "block-hero-section", "block-pricing"],
  hero: ["block-hero-section"],
  kanban: ["kanban", "block-kanban-board"],
  stepper: ["stepper"],
  wizard: ["stepper"],
  slider: ["slider"],
  range: ["slider"],
  ai: ["chat"],
  chatbot: ["chat"],
};

/** Words that mean someone wants a whole app to start from. */
const TEMPLATE_WORDS = new Set(["template", "templates", "starter", "boilerplate", "app", "scaffold"]);

const STOP_WORDS = new Set(["a", "an", "and", "the", "with", "for", "of", "to", "in", "on", "or", "component"]);

const words = (text) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const queryWords = (text) => words(text).filter((word) => !STOP_WORDS.has(word));

/** Items ranked by how well they match the query. Library internals (lib, style) are left out. */
export function searchItems(items, query, limit = 10) {
  const tokens = queryWords(query);
  if (tokens.length === 0) return [];
  const boosted = new Set(tokens.flatMap((token) => SYNONYMS[token] ?? []));
  const phrase = tokens.join("-");

  const scored = [];
  for (const item of items) {
    if (item.type !== "ui" && item.type !== "block" && item.type !== "template") continue;
    const name = item.name;
    const bare = name.replace(/^(block|template)-/, "");
    const titleWords = words(item.title);
    const descriptionWords = new Set(words(item.description));
    const category = item.category.toLowerCase();

    // "datatable" and "date picker" both find "data-table" and "date-picker".
    const joined = bare.replace(/-/g, "");

    let score = 0;
    if (name === phrase || bare === phrase || joined === tokens.join("")) score += 100;
    if (boosted.has(name)) score += 40;
    for (const token of tokens) {
      if (bare.split("-").includes(token)) score += 30;
      else if (bare.includes(token)) score += 12;
      if (titleWords.includes(token)) score += 15;
      if (category === token) score += 10;
      if (item.type === "template" && TEMPLATE_WORDS.has(token)) score += 25;
      if (descriptionWords.has(token)) score += 4;
      else if (token.length > 3 && [...descriptionWords].some((word) => word.startsWith(token))) score += 2;
    }
    if (score > 0) scored.push({ item, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map(({ item }) => item);
}

// --- Dependencies and installation ---------------------------------------------------------

/**
 * Every item the given ones need, directly or through others, dependencies first.
 * `items` is the index's item list (it carries registryDependencies for every item).
 */
export function resolveTree(names, items) {
  const byName = Object.fromEntries(items.map((item) => [item.name, item]));
  const ordered = [];
  const done = new Set();
  const visiting = new Set();

  function visit(name, from) {
    if (done.has(name)) return;
    const item = byName[name];
    if (!item) throw new RegistryError(`Unknown item "${name}"${from ? ` (needed by ${from})` : ""}.`);
    if (visiting.has(name)) throw new RegistryError(`Circular dependency at "${name}".`);
    visiting.add(name);
    for (const dependency of item.registryDependencies) visit(dependency, name);
    visiting.delete(name);
    done.add(name);
    ordered.push(item);
  }

  for (const name of names) visit(name, null);
  return ordered;
}

/** Every npm package a set of items needs, as { name: range }, sorted by name. */
export function packagesFor(items) {
  const merged = {};
  for (const item of items) Object.assign(merged, item.dependencies);
  return Object.fromEntries(Object.entries(merged).sort(([a], [b]) => a.localeCompare(b)));
}

const RUNNERS = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" };
export const PACKAGE_MANAGERS = Object.keys(RUNNERS);

/** The CLI command for a package manager, e.g. cliCommand("pnpm", "add button") → "pnpm dlx @bloxui/cli add button". */
export function cliCommand(manager, args) {
  return `${RUNNERS[manager] ?? RUNNERS.npm} ${CLI}@latest ${args}`.trim();
}

/** Replaces the registry's ~ui and ~lib import aliases with a project's own paths. */
export function applyAliases(source, aliases) {
  return source.replace(/(from\s+|import\s+)(["'])(~ui|~lib)\//g, (_whole, lead, quote, alias) => {
    return `${lead}${quote}${alias === "~ui" ? aliases.ui : aliases.lib}/`;
  });
}

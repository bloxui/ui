/**
 * What each MCP tool answers, as Markdown. Kept apart from the server wiring so it can be
 * tested against a local registry without an MCP client.
 */

import {
  applyAliases,
  cliCommand,
  DEFAULT_ALIASES,
  packagesFor,
  RegistryError,
  resolveTree,
  searchItems,
} from "./registry.mjs";

const KINDS = { component: "ui", block: "block" };

const line = (item) => `- \`${item.name}\`: ${item.title}. ${item.description}`;

async function requireItem(registry, name) {
  const item = await registry.item(name);
  if (item) return item;
  const index = await registry.index();
  const close = searchItems(index.items, name.replace(/-/g, " "), 5).map((match) => `\`${match.name}\``);
  throw new RegistryError(
    `"${name}" is not in the Blox UI registry.${close.length ? ` Did you mean ${close.join(", ")}?` : ""} Use search_components to find one.`,
  );
}

/** Templates are whole apps: they are started with `create`, not added to a project. */
function templateHelp(item) {
  const name = item.name.replace(/^template-/, "");
  return `"${item.name}" is a whole Next.js app, not something to add to a project. Start one with: ${cliCommand("npm", `create my-app --template ${name}`)}`;
}

/** Components and blocks, grouped by category. */
export async function listComponents(registry, { kind = "all", category } = {}) {
  const index = await registry.index();
  const wanted = kind === "all" ? ["ui", "block"] : [KINDS[kind]];
  let items = index.items.filter((item) => wanted.includes(item.type));
  if (category) items = items.filter((item) => item.category.toLowerCase() === category.toLowerCase());
  if (items.length === 0) {
    const categories = [...new Set(index.items.filter((item) => wanted.includes(item.type)).map((item) => item.category))];
    return `Nothing found. Categories: ${categories.sort().join(", ")}.`;
  }

  const groups = new Map();
  for (const item of items) groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
  const out = [`# Blox UI: ${items.length} ${kind === "block" ? "blocks" : kind === "component" ? "components" : "components and blocks"}`, ""];
  for (const [name, group] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    out.push(`## ${name}`, "", ...group.map(line), "");
  }
  out.push("Blocks are whole screens (login, dashboard, pricing). Use get_component_docs for usage and props.");
  return out.join("\n");
}

export async function searchComponents(registry, { query, limit = 8 }) {
  const index = await registry.index();
  const found = searchItems(index.items, query, limit);
  if (found.length === 0) {
    return `No Blox UI component matches "${query}". Try other words, or list_components to see everything.`;
  }
  return [`# Matches for "${query}"`, "", ...found.map(line), "", "Next: get_component_docs for usage and props."].join("\n");
}

/** The docs page (usage example and props). Blocks have no docs page, so they get a summary. */
export async function getComponentDocs(registry, { name }) {
  const item = await requireItem(registry, name);
  const docs = item.type === "ui" ? await registry.docs(name) : null;
  if (docs) return docs;
  if (item.type === "template") {
    const template = name.replace(/^template-/, "");
    const out = [`# ${item.title} template`, "", item.description, ""];
    // Unlisted templates (the starter) have no preview page.
    if (registry.site && item.listed !== false) out.push(`Preview: ${registry.site}/templates/${template}`, "");
    if (item.pages?.length) out.push("## Pages", "", ...item.pages.map((page) => `- ${page.title} (${page.path}): ${page.description}`), "");
    out.push("## Start an app from it", "", "```bash", cliCommand("npm", `create my-app --template ${template}`), "```", "");
    out.push(`Add --theme "<theme builder link>" to start with a custom theme. Uses: ${item.registryDependencies.join(", ")}.`);
    return out.join("\n");
  }

  const out = [`# ${item.title}`, "", item.description, ""];
  if (registry.site) {
    out.push(`Preview: ${registry.site}${item.type === "block" ? `/blocks/${name.replace(/^block-/, "")}` : `/docs/components/${name}`}`, "");
  }
  out.push("## Installation", "", "```bash", cliCommand("npm", `add ${name}`), "```", "");
  if (item.registryDependencies.length) out.push(`Also adds: ${item.registryDependencies.join(", ")}.`, "");
  out.push("Call get_component_source to read the code: its exports and props are what you use.");
  return out.join("\n");
}

/** Source files as they would land in a project, with its import paths. */
export async function getComponentSource(registry, { name, aliases = {}, includeDependencies = false }) {
  const paths = { ...DEFAULT_ALIASES, ...aliases };
  const item = await requireItem(registry, name);
  if (item.type === "template") throw new RegistryError(templateHelp(item));
  const index = await registry.index();
  const names = includeDependencies
    ? resolveTree([name], index.items)
        .map((entry) => entry.name)
        .filter((entry) => entry !== "theme")
    : [name];
  const items = await Promise.all(names.map((entry) => (entry === name ? item : requireItem(registry, entry))));

  const folder = { ui: "components/ui", block: "components/blocks", lib: "lib", style: "styles" };
  const out = [`# ${item.title} source`, ""];
  for (const entry of items) {
    for (const file of entry.files) {
      const filename = file.path.split("/").pop();
      const language = filename.split(".").pop();
      out.push(`## ${folder[entry.type]}/${filename}`, "", "```" + language, applyAliases(file.content, paths).trimEnd(), "```", "");
    }
  }
  if (!includeDependencies && item.registryDependencies.length) {
    out.push(`Imports from: ${item.registryDependencies.join(", ")}. Pass includeDependencies to see them too.`, "");
  }
  out.push(`Prefer installing with the CLI: \`${cliCommand("npm", `add ${name}`)}\`, which also adds what it imports.`);
  return out.join("\n");
}

/** The command to add components, plus everything it will bring in. */
export async function getInstallCommand(registry, { names, packageManager = "npm" }) {
  if (names.length === 0) throw new RegistryError("Give at least one component name.");
  const index = await registry.index();
  for (const name of names) {
    const listed = index.items.find((item) => item.name === name) ?? (await requireItem(registry, name));
    if (listed.type === "template") throw new RegistryError(templateHelp(listed));
  }
  const tree = resolveTree(names, index.items);
  const added = tree.filter((item) => !names.includes(item.name) && !index.init.includes(item.name));
  const packages = Object.keys(packagesFor(tree));

  const out = [
    "Run in the project's root folder:",
    "",
    "```bash",
    cliCommand(packageManager, `add ${names.join(" ")}`),
    "```",
    "",
  ];
  if (added.length) out.push(`It also adds what these import: ${added.map((item) => item.name).join(", ")}.`, "");
  if (packages.length) out.push(`npm packages it installs: ${packages.join(", ")}.`, "");
  out.push(
    `The project needs Blox UI set up first (blox.json, theme, cn helper). If it has no blox.json, run \`${cliCommand(packageManager, "init")}\` before this.`,
    "Existing files are never overwritten unless you add --overwrite.",
  );
  return out.join("\n");
}

export function getSetupInstructions(registry, { packageManager = "npm" } = {}) {
  const docs = registry.site ? `${registry.site}/docs/installation` : null;
  return [
    "# Set up Blox UI",
    "",
    "Needs React 18 or 19 and Tailwind CSS v4 (Next.js, Vite and similar all work).",
    "",
    "1. In the project's root folder:",
    "",
    "```bash",
    cliCommand(packageManager, "init"),
    "```",
    "",
    "   This creates blox.json (where files go and how they import each other), adds the theme (styles/blox.css) and the cn helper (lib/cn.ts), imports the theme in the global stylesheet right after `@import \"tailwindcss\"`, and installs their packages.",
    "",
    "2. Add components:",
    "",
    "```bash",
    cliCommand(packageManager, "add button dialog"),
    "```",
    "",
    "3. Import them from the folder blox.json names, usually `@/components/ui/<name>`:",
    "",
    "```tsx",
    'import { Button } from "@/components/ui/button";',
    "```",
    "",
    "Components take a `tone` (brand, neutral, success, warning, danger) and most take a `size`. Dark mode follows a `dark` class on <html>.",
    ...(docs ? ["", `Docs: ${docs}`] : []),
  ].join("\n");
}

// --- Pages ----------------------------------------------------------------------------------

const quote = (values) => values.map((value) => `"${value}"`).join(", ");

/** One setting of a section, as a Markdown list line, with what it takes. */
function fieldLine(field, indent = "") {
  const kinds = {
    text: () => `text${field.maxLength ? `, up to ${field.maxLength} characters` : ""}`,
    link: () => 'link ("#anchor", "/path" or "https://…")',
    optionalLink: () => "link, or null to leave it out",
    number: () => `number from ${field.min} to ${field.max}`,
    toggle: () => "true or false",
    date: () => 'date like "2026-03-14"',
    select: () => `one of ${quote(field.options)}`,
    strings: () => `list of text, up to ${field.max}${field.min ? `, at least ${field.min}` : ""}`,
    list: () => `list of up to ${field.max}${field.min ? ` (at least ${field.min})` : ""}, each with:`,
  };
  const takes = (kinds[field.kind] ?? (() => field.kind))();
  const extra = [field.optional ? "optional" : null, field.hint ?? null].filter(Boolean).join("; ");
  const lines = [`${indent}- \`${field.key}\`: ${field.label}. ${takes}${extra ? ` (${extra})` : ""}`];
  if (field.kind === "list") for (const child of field.fields) lines.push(fieldLine(child, `${indent}  `));
  return lines.join("\n");
}

/** The sections a page can have and their settings, for writing a plan for create_page. */
export async function getPageSections(registry, { types } = {}) {
  const data = await registry.pageSections();
  const all = data.sections.map((section) => section.type);
  const unknown = (types ?? []).filter((type) => !all.includes(type));
  if (unknown.length) throw new RegistryError(`${quote(unknown)} ${unknown.length === 1 ? "is not a section" : "are not sections"}. Sections: ${quote(all)}.`);
  const chosen = types?.length ? data.sections.filter((section) => types.includes(section.type)) : data.sections;

  const out = ["# Page sections", "", ...data.rules.map((rule) => `- ${rule}`), `- Up to ${data.maxSections} sections a page.`, ...(data.maxPages ? [`- A site has up to ${data.maxPages} pages: pass pages to create_page instead of sections.`] : []), ""];
  for (const section of chosen) {
    out.push(`## \`${section.type}\`: ${section.title} (${section.role})`, "", `${section.description}.`, "", ...section.fields.map((field) => fieldLine(field)), "");
    if (types?.length) out.push("Defaults (what each setting shows when it is left out):", "", "```json", JSON.stringify(section.defaults, null, 2), "```", "");
  }
  out.push(
    `Feature icons: ${quote(data.icons)}. Bento grid pictures: ${quote(data.visuals)}.`,
    `Themes: ${quote(data.themes)}, a brand colour such as "#16a34a", or a theme builder link.`,
  );
  if (!types?.length) out.push("", "Pass `types` to see a section's defaults, which show the shape each list takes.");
  return out.join("\n");
}

/** Turns a page or site plan into a page builder link, what to fix, and how to use it. */
export async function createPage(registry, { sections, pages, theme, includeCode = false, packageManager = "npm" }) {
  if (!sections?.length && !pages?.length) throw new RegistryError('Give the page\'s "sections", or "pages" for a site of several pages.');
  if (sections?.length && pages?.length) throw new RegistryError('Give "sections" for one page or "pages" for a site, not both.');
  const page = await registry.createPage({ ...(pages?.length ? { pages } : { sections }), ...(theme ? { theme } : {}) });
  const site = Array.isArray(page.pages) ? page.pages : null;
  const what = site ? "site" : "page";
  const list = (items) => items.map((section) => `${section.title} (\`${section.type}\`)`).join(", ");
  const out = [
    `# ${site ? "Site" : "Page"} ready`,
    "",
    `Page builder link: ${page.link}`,
    "",
    `Give the user this link: it opens the ${what} in the page builder, where they can see it at any screen size, in light or dark, and change anything. The link holds the whole ${what}; nothing is stored on the site.`,
    "",
  ];
  if (site) {
    out.push(`Pages (each shows the shared navbar and footer):${page.theme ? ` Theme: ${page.theme}.` : ""}`, "", ...site.map((item) => `- ${item.name} (\`${item.path}\`, app/${item.file}): ${list(item.sections)}`), "");
  } else {
    out.push(`Sections: ${list(page.sections)}.${page.theme ? ` Theme: ${page.theme}.` : ""}`, "");
  }
  if (page.notes.length) {
    out.push("## Fix these", "", `The page builder had to leave out or change these parts of the plan:`, "", ...page.notes.map((note) => `- ${note}`), "", "Fix them and call create_page again.", "");
  }
  if (page.exampleContent?.length) {
    out.push(
      "## Still the example content",
      "",
      'These settings were left out, so they show the builder\'s made-up example product ("Nimbus"). Write them for the user\'s product, or leave the section out:',
      "",
      ...page.exampleContent.map((entry) => `- ${entry.page ? `${entry.page}, section` : "Section"} ${entry.section} (\`${entry.type}\`): ${quote(entry.keys)}`),
      "",
    );
  }
  if (page.checks?.length) out.push("## Worth fixing", "", ...page.checks.map((check) => `- ${check}`), "");
  out.push(
    "## Use it",
    "",
    `Start a new Next.js app with the ${what}:`,
    "",
    "```bash",
    cliCommand(packageManager, `create my-site --page "${page.link}"`),
    "```",
    "",
    site
      ? "Or add it to a project that already uses Blox UI (it adds the blocks and the theme, and writes each page to its own file under app/; pages that already exist are kept unless --overwrite):"
      : "Or add it to a project that already uses Blox UI (it adds the blocks and the theme, and writes app/page.tsx; --out writes it elsewhere, and an existing page is kept unless --overwrite):",
    "",
    "```bash",
    cliCommand(packageManager, `page "${page.link}"`),
    "```",
  );
  if (includeCode) {
    out.push("", `It needs these blocks: \`${cliCommand(packageManager, `add ${page.blocks.join(" ")}`)}\`.`);
    for (const item of site ?? [{ file: "page.tsx", code: page.code }]) out.push("", `## app/${item.file}`, "", "```tsx", item.code.trimEnd(), "```");
  }
  return out.join("\n");
}

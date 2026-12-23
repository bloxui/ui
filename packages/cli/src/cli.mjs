/**
 * blox — copies Blox UI components from the registry into your project.
 *
 *   blox init                 set up blox.json, the theme and the cn helper
 *   blox add button dialog    add components (and everything they need)
 *   blox add --all            add every component
 *   blox list                 show what the registry offers
 *   blox theme <link>         use a theme made in the theme builder
 *   blox create my-app --template dashboard   start a new app from a template
 *   blox page <link>          add a page or a whole site made in the page builder
 *   blox diff                 see which components have changed since you added them
 *   blox update button        bring in the latest version, keeping your own edits
 */

import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, posix } from "node:path";
import {
  adaptStarterStyles,
  addImportAfter,
  addThemeImport,
  CONFIG_FILE,
  DEFAULT_REGISTRY,
  detectLayout,
  detectPackageManager,
  installCommand,
  readConfig,
  relativeImport,
  writeConfig,
} from "./project.mjs";
import { closestVersion, CONFLICT_START, distance, mergeThreeWay, toLines, unifiedDiff } from "./merge.mjs";
import { applyAliases, collectDependencies, resolveItems } from "./registry.mjs";

const HELP = `Usage: blox <command> [options]

Commands:
  init              Create ${CONFIG_FILE}, add the theme and the cn helper
  add <names...>    Add components or blocks and everything they need
  list              List what the registry offers
  theme <link>      Use a theme from the theme builder (https://bloxui-kit.vercel.app/themes)
  create <folder>   Start a new Next.js app from a template (--template dashboard),
                    or from a page made in the page builder (--page <link>)
  page <link>       Add a page or a site made in the page builder (https://bloxui-kit.vercel.app/builder)
  diff [names...]   Show what has changed in Blox UI since you added your components
  update [names...] Bring in the latest versions, keeping the changes you made

Options:
  --all             add: every component (blocks excluded)
  --overwrite       add: replace files that already exist; page: replace the page file
  --dry-run         Show what would change without writing anything
  --no-install      Skip installing npm packages (print the command instead)
  --force           init: recreate ${CONFIG_FILE} even if it exists
  --theme <link>    init, create: also use a theme from the theme builder
  --template <name> create: the template to start from
  --page <link>     create: start from a page made in the page builder
  --out <path>      page: the file to write (default: app/page.tsx). A site's pages
                    always go in app/, each in its own folder
  --registry <url>  Registry URL or local folder (default: ${DEFAULT_REGISTRY})
  --cwd <path>      Project folder (default: current folder)
  -h, --help        Show this help
`;

export class CliError extends Error {}

export function parseArgs(argv) {
  const options = { _: [], install: true };
  const flags = { "--all": "all", "--overwrite": "overwrite", "--dry-run": "dryRun", "--force": "force" };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") options.help = true;
    else if (arg === "--no-install") options.install = false;
    else if (flags[arg]) options[flags[arg]] = true;
    else if (["--registry", "--cwd", "--theme", "--template", "--page", "--out"].includes(arg)) {
      const value = argv[index + 1];
      if (!value || value.startsWith("-")) throw new CliError(`${arg} needs a value.`);
      options[arg.slice(2)] = value;
      index += 1;
    } else if (arg.startsWith("-")) throw new CliError(`Unknown option "${arg}". Run "blox --help".`);
    else options._.push(arg);
  }
  return options;
}

/** Loads registry files from a URL or a local folder. */
export function createRegistry(source) {
  const cache = new Map();
  async function load(file) {
    if (cache.has(file)) return cache.get(file);
    const promise = (async () => {
      if (/^https?:\/\//.test(source)) {
        const url = `${source.replace(/\/$/, "")}/${file}`;
        let response;
        try {
          response = await fetch(url);
        } catch (error) {
          throw new CliError(`Could not reach the registry at ${url} (${error.cause?.code ?? error.message}).`);
        }
        if (response.status === 404) return null;
        if (!response.ok) throw new CliError(`The registry returned ${response.status} for ${url}.`);
        return response.json();
      }
      const path = join(source, file);
      if (!existsSync(path)) return null;
      return JSON.parse(await readFile(path, "utf8"));
    })();
    cache.set(file, promise);
    return promise;
  }

  return {
    async index() {
      const index = await load("index.json");
      if (!index) throw new CliError(`No registry found at ${source}.`);
      return index;
    },
    /** Every version each of an item's files has had, oldest first, or null if the registry has none. */
    async history(name) {
      return load(`history/${name}.json`);
    },
    async item(name) {
      const item = await load(`${name}.json`);
      if (!item) throw new CliError(`"${name}" is not in the registry. Run "blox list" to see what is.`);
      return item;
    },
  };
}

const log = {
  out: (message = "") => process.stdout.write(`${message}\n`),
  step: (message) => process.stdout.write(`  ${message}\n`),
};

/** Folder and import alias for each item type, from the project's config. */
function placement(config, cwd) {
  const aliasFor = (key) => config.aliases[key];
  return {
    ui: { dir: join(cwd, config.dirs.ui) },
    block: { dir: join(cwd, config.dirs.blocks) },
    lib: { dir: join(cwd, config.dirs.lib) },
    style: { dir: join(cwd, config.dirs.styles) },
    aliasesFor(type) {
      // Without a project alias, imports are written as relative paths from the file's own folder.
      const from = type === "block" ? config.dirs.blocks : type === "lib" ? config.dirs.lib : config.dirs.ui;
      return {
        ui: aliasFor("ui") ?? relativeImport(from, config.dirs.ui),
        lib: aliasFor("lib") ?? relativeImport(from, config.dirs.lib),
      };
    },
  };
}

/** Writes the given items into the project. Returns what it did, per file. */
async function installItems(names, { registry, config, cwd, overwrite, dryRun }) {
  // Fetch items breadth-first until every dependency is known, then order them.
  const itemsByName = {};
  let pending = [...names];
  while (pending.length > 0) {
    const fetched = await Promise.all(pending.map((name) => registry.item(name)));
    pending = [];
    for (const item of fetched) {
      itemsByName[item.name] = item;
      for (const dependency of item.registryDependencies) {
        if (!itemsByName[dependency] && !pending.includes(dependency)) pending.push(dependency);
      }
    }
    pending = pending.filter((name) => !itemsByName[name]);
  }

  for (const name of names) {
    if (itemsByName[name].type === "template") {
      throw new CliError(`"${name}" is a whole app. Start one with "blox create my-app --template ${name.replace(/^template-/, "")}".`);
    }
  }
  const ordered = resolveItems(names, itemsByName);
  const where = placement(config, cwd);
  const results = [];

  for (const name of ordered) {
    const item = itemsByName[name];
    for (const file of item.files) {
      const target = join(where[item.type].dir, posix.basename(file.path));
      const shown = posix.relative(cwd.split("\\").join("/"), target.split("\\").join("/"));
      const existed = existsSync(target);
      const content = item.type === "style" ? file.content : applyAliases(file.content, where.aliasesFor(item.type));
      if (existed) {
        const current = await readFile(target, "utf8");
        if (current.replace(/\r\n/g, "\n") === content) {
          results.push({ name, path: shown, action: "unchanged" });
          continue;
        }
        if (!overwrite) {
          results.push({ name, path: shown, action: "skipped" });
          continue;
        }
      }
      if (!dryRun) {
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, content);
      }
      results.push({ name, path: shown, action: existed ? "written" : "created" });
    }
  }

  return { ordered, results, dependencies: collectDependencies(ordered, itemsByName) };
}

function reportFiles(results, dryRun) {
  const verbs = {
    created: dryRun ? "would create" : "created",
    written: dryRun ? "would replace" : "replaced",
    unchanged: "unchanged",
    skipped: "skipped (exists, use --overwrite)",
  };
  for (const result of results) log.step(`${verbs[result.action].padEnd(12)} ${result.path}`);
}

async function installDependencies(dependencies, { cwd, install, dryRun }) {
  // Packages the project already lists are left alone, so its own versions win.
  const project = JSON.parse(await readFile(join(cwd, "package.json"), "utf8"));
  const present = { ...project.dependencies, ...project.devDependencies, ...project.peerDependencies };
  const packages = Object.entries(dependencies)
    .filter(([name]) => !(name in present))
    .map(([name, range]) => `${name}@${range}`);
  if (packages.length === 0) return;
  const manager = detectPackageManager(cwd);
  const [command, args] = installCommand(manager, packages);
  const printed = `${command} ${args.join(" ")}`;
  if (!install || dryRun) {
    log.out(`\nInstall the packages these files need:\n  ${printed}`);
    return;
  }
  log.out(`\nInstalling ${packages.length} package${packages.length === 1 ? "" : "s"} with ${manager}…`);
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) throw new CliError(`Installing packages failed. Run it yourself:\n  ${printed}`);
}

const THEME_FILE = "blox-theme.css";

/** The CSS behind a theme builder link: https://…/themes?hue=150 → https://…/themes/css?hue=150. */
export function themeCssUrl(link) {
  let url;
  try {
    url = new URL(link);
  } catch {
    throw new CliError(`"${link}" is not a link. Copy it from the theme builder, e.g. https://bloxui-kit.vercel.app/themes?hue=150.`);
  }
  const path = url.pathname.replace(/\/+$/, "");
  if (!/^https?:$/.test(url.protocol) || !/\/themes(\/css)?$/.test(path)) {
    throw new CliError(`"${link}" is not a theme builder link. It looks like https://bloxui-kit.vercel.app/themes?hue=150.`);
  }
  url.pathname = path.endsWith("/css") ? path : `${path}/css`;
  url.hash = "";
  return url.href;
}

async function fetchTheme(link) {
  const url = themeCssUrl(link);
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new CliError(`Could not reach ${url} (${error.cause?.code ?? error.message}).`);
  }
  if (!response.ok) throw new CliError(`The theme builder returned ${response.status} for ${url}.`);
  const css = await response.text();
  // Write only what the theme builder makes, never some other page.
  if (!css.startsWith("/* Blox UI theme") || css.length > 20_000 || /<\/?[a-z]/i.test(css)) {
    throw new CliError(`${url} did not return a Blox UI theme.`);
  }
  return css;
}

/**
 * Writes the theme next to blox.css and imports it right after, so it overrides the defaults.
 * `stylesheet` is the global stylesheet's text when init has changed it but not written it (dry run).
 */
async function writeTheme(css, { config, cwd, dryRun, stylesheet }) {
  const shown = posix.join(config.dirs.styles, THEME_FILE);
  const target = join(cwd, config.dirs.styles, THEME_FILE);
  const existed = existsSync(target);
  if (!dryRun) {
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, css);
  }
  const verb = existed ? (dryRun ? "would replace" : "replaced") : dryRun ? "would create" : "created";
  log.step(`${verb.padEnd(12)} ${shown}`);

  if (!config.css) {
    log.out(`\nImport the theme right after Blox UI's in your stylesheet:\n  @import "./${shown}";`);
    return;
  }
  const base = relativeImport(posix.dirname(config.css), config.dirs.styles);
  const cssPath = join(cwd, config.css);
  const current = stylesheet ?? (await readFile(cssPath, "utf8"));
  const updated = addImportAfter(current, `${base}/blox.css`, `${base}/${THEME_FILE}`);
  if (updated.changed) {
    if (!dryRun) await writeFile(cssPath, updated.css);
    log.step(`${(dryRun ? "would update" : "updated").padEnd(12)} ${config.css} (imports the theme after blox.css)`);
  } else if (updated.reason !== "already imported") {
    log.out(`\nAdd this to ${config.css}, right after the Blox UI theme import (${updated.reason}):\n  @import "${base}/${THEME_FILE}";`);
  }
}

async function theme(options, cwd) {
  const config = await readConfig(cwd);
  if (!config) throw new CliError(`No ${CONFIG_FILE} found. Run "blox init --theme <link>" to set up Blox UI with this theme.`);
  const [link] = options._;
  if (!link) throw new CliError('Give the link from the theme builder, e.g. blox theme "https://bloxui-kit.vercel.app/themes?hue=150".');
  const css = await fetchTheme(link);
  log.out("Using the theme");
  await writeTheme(css, { config, cwd, dryRun: options.dryRun });
}

/** The JSON a page builder link serves the CLI: https://…/builder?page=… → https://…/builder/code?page=… */
export function pageCodeUrl(link) {
  let url;
  try {
    url = new URL(link);
  } catch {
    throw new CliError(`"${link}" is not a link. Copy it from the page builder: Use this page, then CLI.`);
  }
  const path = url.pathname.replace(/\/+$/, "");
  if (!/^https?:$/.test(url.protocol) || !/\/builder(\/code)?$/.test(path) || !url.searchParams.get("page")) {
    throw new CliError(`"${link}" is not a page builder link. It looks like https://bloxui-kit.vercel.app/builder?page=…`);
  }
  url.pathname = path.endsWith("/code") ? path : `${path}/code`;
  url.hash = "";
  return url.href;
}

/** A site page's file inside app/: "page.tsx" for the home page, "pricing/page.tsx", up to three folders deep. */
const SITE_FILE = /^(?:[a-z0-9]+(?:-[a-z0-9]+)*\/){0,3}page\.tsx$/;

/** A page's code as the page builder writes it. */
const isPageCode = (code) => typeof code === "string" && code.length < 200_000 && code.includes("export default function Page()");

/**
 * A page or a site from the page builder: the blocks it uses, its code and, if it has one, its
 * theme link. A site also has `pages`, each with the file it goes in under app/.
 */
async function fetchPage(link) {
  const url = pageCodeUrl(link);
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new CliError(`Could not reach ${url} (${error.cause?.code ?? error.message}).`);
  }
  if (!response.ok) throw new CliError(`The page builder returned ${response.status} for ${url}.`);
  let page;
  try {
    page = await response.json();
  } catch {
    throw new CliError(`${url} did not return a page.`);
  }
  // Write only what the page builder makes.
  const valid =
    page &&
    Array.isArray(page.blocks) &&
    page.blocks.length <= 40 &&
    page.blocks.every((name) => typeof name === "string" && /^block-[a-z][a-z-]*$/.test(name)) &&
    isPageCode(page.code) &&
    (page.theme === undefined || (typeof page.theme === "string" && /^[\w=&.%-]*$/.test(page.theme))) &&
    (page.pages === undefined ||
      (Array.isArray(page.pages) &&
        page.pages.length >= 1 &&
        page.pages.length <= 10 &&
        page.pages.every((item) => item && SITE_FILE.test(item.file) && typeof item.path === "string" && typeof item.name === "string" && isPageCode(item.code)) &&
        new Set(page.pages.map((item) => item.file)).size === page.pages.length &&
        page.pages.some((item) => item.file === "page.tsx")));
  if (!valid) throw new CliError(`${url} did not return a page.`);
  const themeLink = page.theme ? `${new URL(url).origin}${new URL(url).pathname.replace(/\/builder\/code$/, "/themes")}?${page.theme}` : null;
  const pages = page.pages?.map(({ name, path, file, code }) => ({ name, path, file, code })) ?? null;
  return { blocks: page.blocks, code: page.code, themeLink, pages };
}

/** Where each page of a site goes: under the app folder, in a folder named after its path. */
const siteTargets = (site, appDir) => site.pages.map((item) => ({ ...item, target: `${appDir}/${item.file}` }));

/** The project's app folder: app, or src/app when the components live in src/. */
const appFolder = (config) => `${config.dirs.ui.startsWith("src/") ? "src/" : ""}app`;

/** Where a page goes when --out is not given: the app router's home page. */
function defaultPagePath(config, cwd) {
  const app = appFolder(config);
  if (!existsSync(join(cwd, app))) {
    throw new CliError(`No ${app} folder found. Say where to write the page with --out, e.g. --out ${app}/page.tsx.`);
  }
  return `${app}/page.tsx`;
}

/** The page's code with imports pointing at the project's blocks and lib folders. */
export function pageSource(code, { config, path }) {
  const from = posix.dirname(path);
  const blocks = config.aliases?.blocks ?? relativeImport(from, config.dirs.blocks);
  const lib = config.aliases?.lib ?? relativeImport(from, config.dirs.lib);
  return code.replaceAll('from "~blocks/', `from "${blocks}/`).replaceAll('from "~lib/', `from "${lib}/`);
}

async function writePage(page, { config, cwd, path, overwrite, dryRun }) {
  const target = join(cwd, path);
  const existed = existsSync(target);
  if (existed && !overwrite) {
    throw new CliError(`${path} already exists. Write the page somewhere else with --out, e.g. --out app/home/page.tsx, or replace it with --overwrite.`);
  }
  if (!dryRun) {
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, pageSource(page.code, { config, path }));
  }
  const verb = existed ? (dryRun ? "would replace" : "replaced") : dryRun ? "would create" : "created";
  log.step(`${verb.padEnd(12)} ${path}`);
}

async function page(options, cwd) {
  const config = await readConfig(cwd);
  if (!config) {
    throw new CliError(`No ${CONFIG_FILE} found. Run "blox init" first, or start a new app with the page: blox create my-site --page "<link>".`);
  }
  const [link] = options._;
  if (!link) throw new CliError('Give the link from the page builder, e.g. blox page "https://bloxui-kit.vercel.app/builder?page=…".');
  const registry = createRegistry(options.registry ?? config.registry ?? DEFAULT_REGISTRY);
  const path = options.out ?? defaultPagePath(config, cwd);
  const pageTaken = () => {
    if (existsSync(join(cwd, path)) && !options.overwrite) {
      throw new CliError(`${path} already exists. Write the page somewhere else with --out, e.g. --out app/home/page.tsx, or replace it with --overwrite.`);
    }
  };
  // A page given a place of its own can be refused before reaching the network.
  if (options.out) pageTaken();

  // Everything that can fail on the network happens before anything is written.
  const built = await fetchPage(link);
  const targets = built.pages ? siteTargets(built, appFolder(config)) : null;
  if (!targets) pageTaken();
  else {
    // A site's pages link to each other by path, so they go where those paths are.
    if (options.out) throw new CliError(`This is a site of ${targets.length} pages, and each goes in its own folder under ${appFolder(config)}/. Leave out --out.`);
    const taken = targets.filter((item) => existsSync(join(cwd, item.target))).map((item) => item.target);
    if (taken.length && !options.overwrite) {
      throw new CliError(`${taken.join(", ")} ${taken.length === 1 ? "already exists" : "already exist"}. Replace ${taken.length === 1 ? "it" : "them"} with --overwrite, or add the site to a new app: blox create my-site --page "<link>".`);
    }
  }
  const themeCss = built.themeLink ? await fetchTheme(built.themeLink) : null;

  const blocks = built.blocks.map((name) => name.replace(/^block-/, "")).join(", ");
  log.out(targets ? `Adding the site (${targets.length} pages: ${targets.map((item) => item.path).join(", ")}; blocks: ${blocks})` : `Adding the page (${blocks})`);
  const { results, dependencies } = await installItems(built.blocks, { registry, config, cwd, overwrite: false, dryRun: options.dryRun });
  reportFiles(results, options.dryRun);
  if (targets) {
    for (const item of targets) await writePage(item, { config, cwd, path: item.target, overwrite: options.overwrite, dryRun: options.dryRun });
  } else {
    await writePage(built, { config, cwd, path, overwrite: options.overwrite, dryRun: options.dryRun });
  }
  if (themeCss) await writeTheme(themeCss, { config, cwd, dryRun: options.dryRun });
  await installDependencies(dependencies, { cwd, install: options.install, dryRun: options.dryRun });

  const skipped = results.filter((result) => result.action === "skipped").length;
  if (skipped > 0) log.out(`\n${skipped} block${skipped === 1 ? " was" : "s were"} left as ${skipped === 1 ? "it is" : "they are"} because you changed ${skipped === 1 ? "it" : "them"}. Run "blox diff" to compare with the latest.`);
  log.out(targets ? `\nDone. The pages are in ${appFolder(config)}/: ${targets.map((item) => item.target).join(", ")}.` : `\nDone. The page is in ${path}.`);
}

/** Where `create` puts things: the layout a fresh Next.js app without src/ has. */
const TEMPLATE_CONFIG = {
  aliases: { ui: "@/components/ui", lib: "@/lib", blocks: "@/components/blocks" },
  dirs: { ui: "components/ui", lib: "lib", blocks: "components/blocks", styles: "styles" },
  css: "app/globals.css",
};

/** A folder name as an npm package name: "My App" → "my-app". */
export function packageNameFor(folder) {
  const name = folder
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[._-]+|[-]+$/g, "");
  return name || "blox-app";
}

async function create(options, cwd) {
  const [folder] = options._;
  if (!folder) throw new CliError('Name the folder for the new app, e.g. "blox create my-app --template dashboard".');
  const registry = createRegistry(options.registry ?? DEFAULT_REGISTRY);
  const index = await registry.index();
  const templates = index.items.filter((item) => item.type === "template").map((item) => item.name.replace(/^template-/, ""));
  if (options.page) {
    // A page from the builder goes into the starter, which has nothing else on its home page.
    if (options.template && options.template !== "starter") {
      throw new CliError(`--page starts from the starter template. Leave out --template, or add the page to that app later with "blox page <link>".`);
    }
    options.template = "starter";
  }
  if (!options.template) {
    throw new CliError(`Choose a template with --template: ${templates.join(", ")}.`);
  }
  if (!templates.includes(options.template)) {
    throw new CliError(`There is no "${options.template}" template. Choose one of: ${templates.join(", ")}.`);
  }

  const target = join(cwd, folder);
  if (existsSync(target) && (!statSync(target).isDirectory() || (await readdir(target)).length > 0)) {
    throw new CliError(`${folder} already exists and is not empty. Choose a new folder name.`);
  }

  // Everything that can fail on the network happens before anything is written.
  const template = await registry.item(`template-${options.template}`);
  const built = options.page ? await fetchPage(options.page) : null;
  // A theme given with --theme wins over the one saved with the page.
  const themeLink = options.theme ?? built?.themeLink;
  const themeCss = themeLink ? await fetchTheme(themeLink) : null;

  log.out(`Creating ${template.title} in ${folder}`);
  const config = { registry: options.registry ?? DEFAULT_REGISTRY, ...TEMPLATE_CONFIG };
  let pkg;
  // With --page, the starter's own home page is replaced by the one from the builder.
  const appFiles = template.files.filter((file) => !(built && file.path === "app/page.tsx"));
  for (const file of appFiles) {
    if (file.path === "package.json") {
      pkg = JSON.parse(file.content);
      pkg.name = packageNameFor(posix.basename(folder.split("\\").join("/")));
      continue;
    }
    if (!options.dryRun) {
      await mkdir(dirname(join(target, file.path)), { recursive: true });
      await writeFile(join(target, file.path), file.content);
    }
  }
  log.step(`${(options.dryRun ? "would create" : "created").padEnd(12)} ${appFiles.length} app files`);
  if (!options.dryRun) await writeConfig(target, config);

  const { results, dependencies } = await installItems([...index.init, ...template.registryDependencies, ...(built?.blocks ?? [])], {
    registry,
    config,
    cwd: target,
    overwrite: false,
    dryRun: options.dryRun,
  });
  log.step(`${(options.dryRun ? "would add" : "added").padEnd(12)} ${results.length} Blox UI files (${built ? "blocks, " : ""}components, helpers and the theme)`);
  if (built?.pages) {
    for (const item of siteTargets(built, "app")) await writePage(item, { config, cwd: target, path: item.target, overwrite: false, dryRun: options.dryRun });
  } else if (built) {
    await writePage(built, { config, cwd: target, path: "app/page.tsx", overwrite: false, dryRun: options.dryRun });
  }

  // The components' packages go into package.json, so one install sets everything up.
  pkg.dependencies = Object.fromEntries(
    Object.entries({ ...dependencies, ...pkg.dependencies }).sort(([a], [b]) => a.localeCompare(b)),
  );
  if (!options.dryRun) await writeFile(join(target, "package.json"), `${JSON.stringify(pkg, null, 2)}\n`);

  if (themeCss) {
    // Read from the template, not the disk, so --dry-run works before anything exists.
    const stylesheet = template.files.find((file) => file.path === config.css)?.content;
    await writeTheme(themeCss, { config, cwd: target, dryRun: options.dryRun, stylesheet });
  }

  const manager = detectPackageManager(cwd);
  const run = manager === "npm" ? "npm run dev" : `${manager} dev`;
  if (options.install && !options.dryRun) {
    log.out(`\nInstalling packages with ${manager}…`);
    const result = spawnSync(manager, ["install"], { cwd: target, stdio: "inherit", shell: process.platform === "win32" });
    if (result.status !== 0) throw new CliError(`Installing packages failed. Run it yourself:\n  cd ${folder}\n  ${manager} install`);
    log.out(`\nDone. Start it with:\n  cd ${folder}\n  ${run}`);
  } else {
    log.out(`\nDone. Install and start it with:\n  cd ${folder}\n  ${manager} install\n  ${run}`);
  }
}

async function init(options, cwd) {
  const existing = await readConfig(cwd).catch(() => null);
  if (existing && !options.force) {
    throw new CliError(`${CONFIG_FILE} already exists. Use "blox add <name>", or "blox init --force" to recreate it.`);
  }
  if (!existsSync(join(cwd, "package.json"))) {
    throw new CliError(`No package.json in ${cwd}. Run init in your project's root folder.`);
  }

  const layout = await detectLayout(cwd);
  const config = {
    registry: options.registry ?? DEFAULT_REGISTRY,
    aliases: layout.aliases ?? {},
    dirs: layout.dirs,
    css: layout.css,
  };

  const registry = createRegistry(config.registry);
  const index = await registry.index();
  // Fetched before anything is written, so a bad link leaves the project untouched.
  const themeCss = options.theme ? await fetchTheme(options.theme) : null;

  log.out(`Setting up Blox UI in ${cwd}`);
  if (!layout.aliases) log.step('No "@/*" path alias found in tsconfig; imports will be relative.');
  if (!options.dryRun) await writeConfig(cwd, config);
  log.step(`${options.dryRun ? "would create" : "created"}      ${CONFIG_FILE}`);

  const { results, dependencies } = await installItems(index.init, {
    registry,
    config,
    cwd,
    overwrite: options.force,
    dryRun: options.dryRun,
  });
  reportFiles(results, options.dryRun);

  const themePath = posix.join(config.dirs.styles, "blox.css");
  let stylesheet;
  if (config.css) {
    const cssPath = join(cwd, config.css);
    const importPath = relativeImport(posix.dirname(config.css), config.dirs.styles) + "/blox.css";
    const updated = addThemeImport(await readFile(cssPath, "utf8"), importPath);
    // create-next-app's starter colours would otherwise hide the theme.
    const adapted = adaptStarterStyles(updated.css);
    stylesheet = adapted.css;
    if (updated.changed || adapted.changed) {
      if (!options.dryRun) await writeFile(cssPath, adapted.css);
      const notes = [updated.changed && "imports the theme", adapted.changed && "starter colours now follow the theme"];
      log.step(`${options.dryRun ? "would update" : "updated"}      ${config.css} (${notes.filter(Boolean).join("; ")})`);
    }
    if (!updated.changed && updated.reason !== "already imported") {
      log.out(`\nAdd the theme to ${config.css} after Tailwind (${updated.reason}):\n  @import "${importPath}";`);
    }
  } else {
    log.out(`\nNo global stylesheet found. Import the theme after Tailwind in yours:\n  @import "tailwindcss";\n  @import "./${themePath}";`);
  }

  if (themeCss) await writeTheme(themeCss, { config, cwd, dryRun: options.dryRun, stylesheet });

  await installDependencies(dependencies, { cwd, install: options.install, dryRun: options.dryRun });
  log.out(`\nDone. Add components with:\n  npx @bloxui/cli add button`);
}

async function add(options, cwd) {
  const config = await readConfig(cwd);
  if (!config) throw new CliError(`No ${CONFIG_FILE} found. Run "blox init" first.`);
  const registry = createRegistry(options.registry ?? config.registry ?? DEFAULT_REGISTRY);

  let names = options._;
  if (options.all) {
    const index = await registry.index();
    names = index.items.filter((item) => item.type === "ui").map((item) => item.name);
  }
  if (names.length === 0) throw new CliError('Name at least one component, e.g. "blox add button", or use --all.');

  const { ordered, results, dependencies } = await installItems(names, {
    registry,
    config,
    cwd,
    overwrite: options.overwrite,
    dryRun: options.dryRun,
  });

  const extra = ordered.filter((name) => !names.includes(name));
  log.out(`Adding ${names.join(", ")}${extra.length ? ` (with ${extra.join(", ")})` : ""}`);
  reportFiles(results, options.dryRun);
  await installDependencies(dependencies, { cwd, install: options.install, dryRun: options.dryRun });

  const skipped = results.filter((result) => result.action === "skipped").length;
  if (skipped > 0) log.out(`\n${skipped} file${skipped === 1 ? " was" : "s were"} left as they are because you changed them. Use --overwrite to replace.`);
}

/** Below this share of lines in common with every Blox UI version, a file is taken to be the user's own. */
const MIN_SIMILARITY = 0.5;

/**
 * Compares one installed file with the registry. States:
 *   current    the same as the latest version
 *   outdated   untouched since it was added, and Blox UI has changed it since
 *   modified   changed in the project only: there is nothing new to bring in
 *   merge      changed in the project and in Blox UI: the update merges both
 *   unknown    no earlier version to compare with, or not a Blox UI file at all
 *   missing    in the latest version but not in the project
 */
export function checkFile({ local, latest, versions }) {
  if (local === null) return { state: "missing", result: latest };
  if (local === latest) return { state: "current", result: latest };
  if (versions.length === 0) return { state: "unknown", result: null, reason: "the registry has no earlier versions to compare with" };
  const base = closestVersion(local, versions);
  const lines = Math.max(toLines(local).length, toLines(base).length, 1);
  if (distance(local, base) / (2 * lines) > 1 - MIN_SIMILARITY) {
    return { state: "unknown", result: null, reason: "doesn't match any Blox UI version" };
  }
  if (local === base) return { state: "outdated", result: latest };
  if (base === latest) return { state: "modified", result: null };
  const merged = mergeThreeWay(base, local, latest);
  if (merged.text === local) return { state: "modified", result: null };
  return { state: "merge", result: merged.text, conflicts: merged.conflicts };
}

/** Every file of the named items (or of everything installed) as it is in the project and in the registry. */
async function compareInstalled(names, { registry, config, cwd }) {
  const index = await registry.index();
  const where = placement(config, cwd);
  const targetOf = (type, path) => join(where[type].dir, posix.basename(path));
  const installed = index.items.filter(
    (item) => item.type !== "template" && item.files.some((path) => existsSync(targetOf(item.type, path))),
  );

  let chosen = installed;
  if (names.length > 0) {
    const known = new Set(index.items.map((item) => item.name));
    for (const name of names) {
      if (!known.has(name)) throw new CliError(`"${name}" is not in the registry. Run "blox list" to see what is.`);
      if (!installed.some((item) => item.name === name)) throw new CliError(`${name} is not in this project. Add it with "blox add ${name}".`);
    }
    chosen = installed.filter((item) => names.includes(item.name));
  }

  const files = [];
  await Promise.all(
    chosen.map(async (summary) => {
      const [item, history] = await Promise.all([registry.item(summary.name), registry.history(summary.name)]);
      const aliases = where.aliasesFor(item.type);
      const inProject = (content) => (item.type === "style" ? content : applyAliases(content, aliases));
      for (const file of item.files) {
        const target = targetOf(item.type, file.path);
        const local = existsSync(target) ? (await readFile(target, "utf8")).replace(/\r\n/g, "\n") : null;
        const latest = inProject(file.content);
        const versions = (history?.files?.[file.path] ?? []).map(inProject);
        files.push({
          item,
          target,
          path: posix.relative(cwd.split("\\").join("/"), target.split("\\").join("/")),
          local,
          ...checkFile({ local, latest, versions }),
        });
      }
    }),
  );
  files.sort((a, b) => a.path.localeCompare(b.path));
  return { files, installed: chosen, installedNames: new Set(installed.map((item) => item.name)) };
}

const color = (code) => (text) => (process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[${code}m${text}\x1b[0m` : text);
const paint = { red: color(31), green: color(32), yellow: color(33), cyan: color(36), dim: color(2) };

function printDiff(text) {
  for (const line of text.trimEnd().split("\n")) {
    if (line.startsWith("+++") || line.startsWith("---")) log.out(paint.dim(line));
    else if (line.startsWith("@@")) log.out(paint.cyan(line));
    else if (line.startsWith("+")) log.out(paint.green(line));
    else if (line.startsWith("-")) log.out(paint.red(line));
    else log.out(line);
  }
}

const STATES = {
  outdated: "update",
  merge: "update, keeps your changes",
  missing: "new file",
  modified: "your changes only",
  unknown: "can't compare",
};

async function diff(options, cwd) {
  const config = await readConfig(cwd);
  if (!config) throw new CliError(`No ${CONFIG_FILE} found. Run "blox init" first.`);
  const registry = createRegistry(options.registry ?? config.registry ?? DEFAULT_REGISTRY);
  const { files, installed } = await compareInstalled(options._, { registry, config, cwd });
  if (installed.length === 0) {
    log.out('No Blox UI components in this project yet. Add one with "blox add button".');
    return;
  }

  const changed = files.filter((file) => file.state !== "current");
  log.out(`Checked ${installed.length} item${installed.length === 1 ? "" : "s"} (${files.length} files) against Blox UI.`);
  if (changed.length === 0) {
    log.out("\nEverything is up to date.");
    return;
  }

  log.out("");
  const width = Math.max(...changed.map((file) => STATES[file.state].length));
  for (const file of changed) {
    const conflicts = file.conflicts ? paint.yellow(` (${file.conflicts} conflict${file.conflicts === 1 ? "" : "s"} to resolve)`) : "";
    log.step(`${STATES[file.state].padEnd(width)}  ${file.path}${conflicts}`);
  }

  // Named items also show what an update would change in each file.
  if (options._.length > 0) {
    for (const file of changed) {
      if (file.result === null) continue;
      log.out("");
      printDiff(unifiedDiff(file.local ?? "", file.result, { from: file.local === null ? "/dev/null" : file.path, to: `${file.path} (after update)` }));
    }
  }

  const updatable = changed.filter((file) => file.result !== null);
  const unknown = changed.filter((file) => file.state === "unknown");
  log.out("");
  if (updatable.length > 0) {
    const names = [...new Set(updatable.map((file) => file.item.name))];
    log.out(`${updatable.length} file${updatable.length === 1 ? "" : "s"} can be updated. Run "blox update" to update them${options._.length ? "" : `, or "blox diff ${names[0]}" to see the changes first`}.`);
  } else if (changed.some((file) => file.state === "modified")) {
    log.out("Nothing to update: the only differences are your own changes.");
  }
  for (const file of unknown) {
    log.out(`${file.path} is left alone: ${file.reason}. "blox add ${file.item.name} --overwrite" replaces it with the latest version.`);
  }
}

async function update(options, cwd) {
  const config = await readConfig(cwd);
  if (!config) throw new CliError(`No ${CONFIG_FILE} found. Run "blox init" first.`);
  const registry = createRegistry(options.registry ?? config.registry ?? DEFAULT_REGISTRY);
  const { files, installed, installedNames } = await compareInstalled(options._, { registry, config, cwd });
  if (installed.length === 0) {
    log.out('No Blox UI components in this project yet. Add one with "blox add button".');
    return;
  }

  const verbs = options.dryRun
    ? { outdated: "would update", merge: "would merge", missing: "would create" }
    : { outdated: "updated", merge: "merged", missing: "created" };
  const toWrite = files.filter((file) => file.result !== null && file.state !== "current");
  log.out(`Updating ${installed.length} item${installed.length === 1 ? "" : "s"}`);
  for (const file of toWrite) {
    if (!options.dryRun) {
      await mkdir(dirname(file.target), { recursive: true });
      await writeFile(file.target, file.result);
    }
    const note =
      file.state === "merge"
        ? file.conflicts
          ? paint.yellow(` (${file.conflicts} conflict${file.conflicts === 1 ? "" : "s"} to resolve)`)
          : " (kept your changes)"
        : "";
    log.step(`${verbs[file.state].padEnd(12)} ${file.path}${note}`);
  }
  const current = files.filter((file) => file.state === "current" || file.state === "modified").length;
  if (current > 0) log.step(`${"up to date".padEnd(12)} ${current} file${current === 1 ? "" : "s"}`);
  const unknown = files.filter((file) => file.state === "unknown");
  for (const file of unknown) log.step(`${"left alone".padEnd(12)} ${file.path} (${file.reason})`);

  // Newer versions may need components or packages the project does not have yet.
  const items = await Promise.all(installed.map((item) => registry.item(item.name)));
  const missing = [...new Set(items.flatMap((item) => item.registryDependencies))].filter((name) => !installedNames.has(name));
  let dependencies = Object.assign({}, ...items.map((item) => item.dependencies));
  if (missing.length > 0) {
    const added = await installItems(missing, { registry, config, cwd, overwrite: false, dryRun: options.dryRun });
    log.out(`\nThe new versions also need ${missing.join(", ")}:`);
    reportFiles(added.results, options.dryRun);
    dependencies = { ...dependencies, ...added.dependencies };
  }
  await installDependencies(dependencies, { cwd, install: options.install, dryRun: options.dryRun });

  const conflicted = toWrite.filter((file) => file.conflicts);
  if (toWrite.length === 0 && missing.length === 0) log.out("\nEverything is up to date.");
  if (conflicted.length > 0) {
    log.out(
      `\nYou and Blox UI changed the same lines in ${conflicted.length === 1 ? "one file" : `${conflicted.length} files`}. Both versions are kept between ${CONFLICT_START.split(" ")[0]} and >>>>>>> markers: choose what to keep, then delete the markers.`,
    );
  }
}


async function list(options, cwd) {
  const config = await readConfig(cwd).catch(() => null);
  const registry = createRegistry(options.registry ?? config?.registry ?? DEFAULT_REGISTRY);
  const index = await registry.index();
  const groups = {};
  for (const item of index.items) {
    if (item.type === "lib" || item.type === "style") continue;
    (groups[item.category] ??= []).push(item);
  }
  for (const [category, items] of Object.entries(groups).sort(([a], [b]) => a.localeCompare(b))) {
    log.out(`\n${category}`);
    for (const item of items) log.step(`${item.name.padEnd(18)} ${item.description}`);
  }
}

export async function run(argv) {
  const options = parseArgs(argv);
  const [command, ...rest] = options._;
  options._ = rest;
  if (options.help || !command) {
    log.out(HELP);
    return;
  }
  const cwd = options.cwd ? join(process.cwd(), options.cwd) : process.cwd();
  const commands = { init, add, list, theme, create, page, diff, update };
  if (!commands[command]) throw new CliError(`Unknown command "${command}". Run "blox --help".`);
  await commands[command](options, cwd);
}

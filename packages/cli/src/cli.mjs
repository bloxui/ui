/**
 * blox — copies Blox UI components from the registry into your project.
 *
 *   blox init                 set up blox.json, the theme and the cn helper
 *   blox add button dialog    add components (and everything they need)
 *   blox add --all            add every component
 *   blox list                 show what the registry offers
 *   blox theme <link>         use a theme made in the theme builder
 *   blox create my-app --template dashboard   start a new app from a template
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
import { applyAliases, collectDependencies, resolveItems } from "./registry.mjs";

const HELP = `Usage: blox <command> [options]

Commands:
  init              Create ${CONFIG_FILE}, add the theme and the cn helper
  add <names...>    Add components or blocks and everything they need
  list              List what the registry offers
  theme <link>      Use a theme from the theme builder (https://bloxui-kit.vercel.app/themes)
  create <folder>   Start a new Next.js app from a template (--template dashboard)

Options:
  --all             add: every component (blocks excluded)
  --overwrite       add: replace files that already exist
  --dry-run         Show what would change without writing anything
  --no-install      Skip installing npm packages (print the command instead)
  --force           init: recreate ${CONFIG_FILE} even if it exists
  --theme <link>    init, create: also use a theme from the theme builder
  --template <name> create: the template to start from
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
    else if (arg === "--registry" || arg === "--cwd" || arg === "--theme" || arg === "--template") {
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
  const themeCss = options.theme ? await fetchTheme(options.theme) : null;

  log.out(`Creating ${template.title} in ${folder}`);
  const config = { registry: options.registry ?? DEFAULT_REGISTRY, ...TEMPLATE_CONFIG };
  let pkg;
  for (const file of template.files) {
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
  log.step(`${(options.dryRun ? "would create" : "created").padEnd(12)} ${template.files.length} app files`);
  if (!options.dryRun) await writeConfig(target, config);

  const { results, dependencies } = await installItems([...index.init, ...template.registryDependencies], {
    registry,
    config,
    cwd: target,
    overwrite: false,
    dryRun: options.dryRun,
  });
  log.step(`${(options.dryRun ? "would add" : "added").padEnd(12)} ${results.length} Blox UI files (components, helpers and the theme)`);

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
  const commands = { init, add, list, theme, create };
  if (!commands[command]) throw new CliError(`Unknown command "${command}". Run "blox --help".`);
  await commands[command](options, cwd);
}

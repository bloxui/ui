/**
 * Builds the registry: one JSON file per component, block, helper, theme and template, plus an index.
 * The CLI downloads these to copy source into a user's project.
 *
 *   node scripts/build-registry.mjs            write to apps/www/public/r
 *   node scripts/build-registry.mjs --check    fail if the committed files are out of date
 */

import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  blocks as blockMeta,
  components as componentMeta,
  initItems,
  libs as libMeta,
  templates as templateMeta,
  theme as themeMeta,
} from "../registry/meta.mjs";
import {
  classifyImports,
  findImports,
  LIB_ALIAS,
  normalizeNewlines,
  packageName,
  resolveItems,
  rewriteImports,
  UI_ALIAS,
} from "../packages/cli/src/registry.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const uiRoot = join(root, "packages/ui");
export const registryDir = join(root, "apps/www/public/r");

class RegistryError extends Error {}

async function readSource(path) {
  return normalizeNewlines(await readFile(path, "utf8"));
}

async function sourceFiles(folder) {
  const files = await readdir(join(uiRoot, "src", folder));
  return files.filter((file) => file.endsWith(".tsx") && !file.includes(".test.") && !file.includes(".stories.")).sort();
}

/** Files and folders in a template that are never shipped: build output, installs, generated files. */
const TEMPLATE_SKIP = new Set(["node_modules", ".next", "out", "next-env.d.ts", "package-lock.json", "pnpm-lock.yaml", "yarn.lock"]);

/** Every file in a template folder, as sorted project-relative paths with forward slashes. */
async function templateFiles(dir, prefix = "") {
  const found = [];
  for (const entry of await readdir(join(dir, prefix), { withFileTypes: true })) {
    if (TEMPLATE_SKIP.has(entry.name) || entry.name.endsWith(".tsbuildinfo")) continue;
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...(await templateFiles(dir, path)));
    else found.push(path);
  }
  return found.sort();
}

/**
 * A template item: the app's own files as they are, plus the registry items its imports need.
 * Fails when a file imports a component or helper the registry does not have, or a package the
 * template's package.json does not list.
 */
async function buildTemplate(name, meta, componentNames) {
  const dir = join(root, "templates", name);
  const paths = await templateFiles(dir);
  if (!paths.includes("package.json")) throw new RegistryError(`templates/${name} has no package.json.`);
  const pkg = JSON.parse(await readFile(join(dir, "package.json"), "utf8"));
  const declared = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);

  const files = [];
  const needs = new Set();
  for (const path of paths) {
    const content = await readSource(join(dir, path));
    files.push({ path, content });
    if (!/\.(tsx?|mjs)$/.test(path)) continue;
    for (const specifier of findImports(content)) {
      const ui = specifier.match(/^@\/components\/ui\/([\w-]+)$/);
      const lib = specifier.match(/^@\/lib\/([\w-]+)$/);
      const block = specifier.match(/^@\/components\/blocks\/([\w-]+)$/);
      if (block) {
        if (!blockMeta[block[1]]) throw new RegistryError(`templates/${name}/${path} imports "${specifier}", which is not a block.`);
        needs.add(`block-${block[1]}`);
      } else if (ui) {
        if (!componentNames.has(ui[1])) throw new RegistryError(`templates/${name}/${path} imports "${specifier}", which is not a component.`);
        needs.add(ui[1]);
      } else if (lib) {
        const own = paths.some((file) => new RegExp(`^lib/${lib[1]}\\.tsx?$`).test(file));
        if (own) continue;
        if (!libMeta[lib[1]]) throw new RegistryError(`templates/${name}/${path} imports "${specifier}", which is neither a template file nor a registry helper.`);
        needs.add(lib[1]);
      } else if (specifier.startsWith("@/") || specifier.startsWith(".")) {
        const target = specifier.replace(/^@\//, "");
        if (specifier.startsWith("@/") && !paths.some((file) => file.replace(/\.(tsx?|mjs)$/, "") === target)) {
          throw new RegistryError(`templates/${name}/${path} imports "${specifier}", which is not in the template.`);
        }
      } else if (!specifier.startsWith("node:")) {
        const pkgName = packageName(specifier);
        if (!declared.has(pkgName)) throw new RegistryError(`templates/${name}/${path} imports "${pkgName}", which its package.json does not list.`);
      }
    }
  }

  return {
    name: `template-${name}`,
    type: "template",
    title: meta.title,
    description: meta.description,
    category: meta.category,
    pages: meta.pages,
    ...(meta.listed === false ? { listed: false } : {}),
    dependencies: {},
    registryDependencies: [...needs].sort(),
    files,
  };
}

/** Returns every registry item, built from the current source. Throws RegistryError when something is inconsistent. */
export async function buildRegistry() {
  const uiPackage = JSON.parse(await readFile(join(uiRoot, "package.json"), "utf8"));

  /** Pins each npm package to the version range the library is built and tested with. */
  function withVersions(packages, itemName) {
    return Object.fromEntries(
      packages.map((name) => {
        const range = uiPackage.dependencies[name];
        if (!range) throw new RegistryError(`"${itemName}" imports "${name}", which is not in packages/ui dependencies.`);
        return [name, range];
      }),
    );
  }

  async function buildItem({ name, type, meta, sourcePath, targetPath }) {
    const source = await readSource(sourcePath);
    const imports = classifyImports(source, type);
    return {
      name,
      type,
      title: meta.title,
      description: meta.description,
      category: meta.category,
      dependencies: withVersions(imports.packages, name),
      registryDependencies: [...imports.libs, ...imports.components].filter((item) => item !== name),
      files: [{ path: targetPath, content: rewriteImports(source, type) }],
    };
  }

  /** Builds one item per source file in a folder and checks the folder against its metadata. */
  async function buildFolder({ folder, type, meta, itemName = (file) => file }) {
    const files = await sourceFiles(folder);
    const built = [];
    for (const file of files) {
      const base = file.replace(/\.tsx$/, "");
      if (!meta[base]) throw new RegistryError(`${folder}/${file} has no entry in registry/meta.mjs.`);
      built.push(
        await buildItem({
          name: itemName(base),
          type,
          meta: meta[base],
          sourcePath: join(uiRoot, "src", folder, file),
          targetPath: `${folder === "components" ? "ui" : folder}/${file}`,
        }),
      );
    }
    for (const base of Object.keys(meta)) {
      if (!files.includes(`${base}.tsx`)) {
        throw new RegistryError(`registry/meta.mjs lists "${base}" but ${folder}/${base}.tsx does not exist.`);
      }
    }
    return built;
  }

  const items = [
    ...(await buildFolder({ folder: "components", type: "ui", meta: componentMeta })),
    // Blocks are named "block-<name>" so they can never collide with a component.
    ...(await buildFolder({ folder: "blocks", type: "block", meta: blockMeta, itemName: (base) => `block-${base}` })),
  ];

  for (const [name, meta] of Object.entries(libMeta)) {
    items.push(
      await buildItem({
        name,
        type: "lib",
        meta,
        sourcePath: join(uiRoot, "src/lib", meta.file),
        targetPath: `lib/${meta.file}`,
      }),
    );
  }

  items.push({
    name: "theme",
    type: "style",
    title: themeMeta.title,
    description: themeMeta.description,
    category: themeMeta.category,
    dependencies: {},
    registryDependencies: [],
    files: [{ path: themeMeta.file, content: await readSource(join(uiRoot, "src/styles", themeMeta.file)) }],
  });

  const componentNames = new Set(items.filter((item) => item.type === "ui").map((item) => item.name));
  for (const [name, meta] of Object.entries(templateMeta)) {
    items.push(await buildTemplate(name, meta, componentNames));
  }

  // --- Validate ---

  const itemsByName = Object.fromEntries(items.map((item) => [item.name, item]));
  if (Object.keys(itemsByName).length !== items.length) throw new RegistryError("Two registry items share a name.");

  try {
    // Walks every dependency chain, so unknown names and cycles surface here rather than in the CLI.
    resolveItems(Object.keys(itemsByName), itemsByName);
    resolveItems(initItems, itemsByName);
  } catch (error) {
    throw new RegistryError(error.message);
  }

  for (const item of items) {
    for (const file of item.files) {
      if (/from\s+["']\.{1,2}\//.test(file.content)) {
        throw new RegistryError(`"${item.name}" still has a relative import after rewriting.`);
      }
    }
  }

  const index = {
    name: "blox-ui",
    version: uiPackage.version,
    aliases: { ui: UI_ALIAS, lib: LIB_ALIAS },
    init: initItems,
    items: items.map(({ files, ...summary }) => ({ ...summary, files: files.map((file) => file.path) })),
  };

  return { items, itemsByName, index };
}

const toText = (value) => `${JSON.stringify(value, null, 2)}\n`;

/**
 * The registry as { "file name": "file text" }, exactly as it is written to disk.
 *
 * history/<item>.json keeps every version each installable file has had, oldest first. "blox
 * update" finds the version a project started from, so it can keep the project's own edits
 * while bringing in ours. `previousHistory` is what is on disk now: versions are only ever added.
 */
export function registryFiles({ items, index }, previousHistory = {}) {
  const history = { ...previousHistory };
  for (const item of items) {
    // A template's files belong to the app made from it; there is nothing to update.
    if (item.type === "template") continue;
    const file = `history/${item.name}.json`;
    const record = history[file] ? JSON.parse(history[file]) : { name: item.name, files: {} };
    for (const { path, content } of item.files) {
      const versions = (record.files[path] ??= []);
      if (!versions.includes(content)) versions.push(content);
    }
    history[file] = toText(record);
  }
  return Object.fromEntries([
    ["index.json", toText(index)],
    ...items.map((item) => [`${item.name}.json`, toText(item)]),
    ...Object.entries(history).sort(([a], [b]) => a.localeCompare(b)),
  ]);
}

/** The history files on disk now, as { "history/<item>.json": text }. */
async function readHistory() {
  const dir = join(registryDir, "history");
  const names = await readdir(dir).catch(() => []);
  const entries = await Promise.all(
    names.filter((name) => name.endsWith(".json")).map(async (name) => [`history/${name}`, normalizeNewlines(await readFile(join(dir, name), "utf8"))]),
  );
  return Object.fromEntries(entries);
}

function describe(items) {
  const counts = {};
  for (const item of items) counts[item.type] = (counts[item.type] ?? 0) + 1;
  const parts = Object.entries(counts).map(([type, count]) => `${count} ${type}`);
  return `${items.length} items (${parts.join(", ")})`;
}

async function main() {
  const registry = await buildRegistry();
  const files = registryFiles(registry, await readHistory());

  if (process.argv.includes("--check")) {
    const onDisk = [
      ...(await readdir(registryDir).catch(() => [])).filter((name) => name !== "history"),
      ...(await readdir(join(registryDir, "history")).catch(() => [])).map((name) => `history/${name}`),
    ];
    const stale = [];
    for (const [name, text] of Object.entries(files)) {
      const current = await readFile(join(registryDir, name), "utf8").catch(() => null);
      if (current === null) stale.push(`${name} (missing)`);
      else if (normalizeNewlines(current) !== text) stale.push(`${name} (out of date)`);
    }
    for (const name of onDisk) {
      if (!(name in files)) stale.push(`${name} (no longer generated)`);
    }
    if (stale.length > 0) {
      throw new RegistryError(
        `The committed registry does not match the source:\n  - ${stale.join("\n  - ")}\nRun "pnpm registry:build" and commit the result.`,
      );
    }
    console.log(`Registry is valid and up to date: ${describe(registry.items)}.`);
    return;
  }

  await rm(registryDir, { recursive: true, force: true });
  await mkdir(join(registryDir, "history"), { recursive: true });
  await Promise.all(Object.entries(files).map(([name, text]) => writeFile(join(registryDir, name), text)));
  console.log(`Registry built: ${describe(registry.items)} → apps/www/public/r`);
}

// Run only when executed directly, so other scripts can import buildRegistry().
if (process.argv[1] && fileURLToPath(import.meta.url) === join(process.argv[1])) {
  main().catch((error) => {
    if (!(error instanceof RegistryError)) throw error;
    console.error(`\nRegistry build failed: ${error.message}\n`);
    process.exit(1);
  });
}

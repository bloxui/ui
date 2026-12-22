import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Templates are whole Next.js apps in the registry. This reads them and puts each one
 * together the way `blox create` does, for the gallery and for opening in StackBlitz.
 */

const registryDir = join(process.cwd(), "public/r");

interface RegistryItem {
  name: string;
  type: "ui" | "block" | "lib" | "style" | "template";
  title?: string;
  description?: string;
  pages?: TemplatePage[];
  /** False for a template the gallery leaves out, such as the starter. */
  listed?: boolean;
  dependencies: Record<string, string>;
  registryDependencies: string[];
  files: { path: string; content: string }[];
}

export interface TemplatePage {
  title: string;
  /** Its route in the app, e.g. "/orders". */
  path: string;
  description: string;
}

export interface Template {
  /** The name `--template` takes, e.g. "dashboard". */
  name: string;
  title: string;
  description: string;
  pages: TemplatePage[];
  /** The Blox UI components it uses, by registry name. */
  components: string[];
  /** The blocks it uses, by name without "block-", e.g. "navbar". */
  blocks: string[];
  /** The file to open first, e.g. "app/(site)/page.tsx". */
  entryFile: string;
  /** Where its sample data or copy lives, e.g. "lib/data.ts". */
  dataFile?: string;
  /** Shown in the templates gallery. */
  listed: boolean;
}

const readItem = (name: string): RegistryItem => JSON.parse(readFileSync(join(registryDir, `${name}.json`), "utf8"));

/** Every template, in registry order, including ones the gallery leaves out. */
export function getTemplates(): Template[] {
  const index = JSON.parse(readFileSync(join(registryDir, "index.json"), "utf8")) as { items: RegistryItem[] };
  return index.items
    .filter((item) => item.type === "template")
    .map((item) => {
      const paths = readItem(item.name).files.map((file) => file.path);
      return {
        name: item.name.replace(/^template-/, ""),
        title: item.title ?? item.name,
        description: item.description ?? "",
        pages: item.pages ?? [],
        components: item.registryDependencies.filter((name) => readItem(name).type === "ui"),
        blocks: item.registryDependencies.filter((name) => name.startsWith("block-")).map((name) => name.slice("block-".length)),
        // The home page: app/page.tsx, or the one inside a route group like app/(site)/page.tsx.
        entryFile: paths.find((path) => /^app\/(\([^/]+\)\/)?page\.tsx$/.test(path)) ?? "app/layout.tsx",
        dataFile: paths.find((path) => /^lib\/(data|content)\.tsx?$/.test(path)),
        listed: item.listed !== false,
      };
    });
}

export function getTemplate(name: string): Template | undefined {
  return getTemplates().find((template) => template.name === name);
}

/** Where `blox create` puts each kind of registry file. */
const folders: Record<string, string> = { ui: "components/ui", block: "components/blocks", lib: "lib", style: "styles" };

/**
 * The finished app as { path: content }: the template's own files, plus every component,
 * helper and the theme it needs, with imports pointing at "@/". Matches `blox create`.
 */
export function templateFiles(name: string): Record<string, string> {
  const template = readItem(`template-${name}`);
  const index = JSON.parse(readFileSync(join(registryDir, "index.json"), "utf8")) as { init: string[] };
  const files: Record<string, string> = {};
  const dependencies: Record<string, string> = {};
  const seen = new Set<string>();

  const visit = (itemName: string) => {
    if (seen.has(itemName)) return;
    seen.add(itemName);
    const item = readItem(itemName);
    Object.assign(dependencies, item.dependencies);
    for (const dependency of item.registryDependencies) visit(dependency);
    for (const file of item.files) {
      const path = `${folders[item.type]}/${file.path.split("/").pop()}`;
      files[path] =
        item.type === "style"
          ? file.content
          : file.content.replaceAll('from "~ui/', 'from "@/components/ui/').replaceAll('from "~lib/', 'from "@/lib/');
    }
  };
  for (const itemName of [...index.init, ...template.registryDependencies]) visit(itemName);

  for (const file of template.files) {
    if (file.path === "package.json") {
      const pkg = JSON.parse(file.content);
      pkg.dependencies = Object.fromEntries(
        Object.entries({ ...dependencies, ...pkg.dependencies }).sort(([a], [b]) => a.localeCompare(b)),
      );
      files[file.path] = `${JSON.stringify(pkg, null, 2)}\n`;
    } else {
      files[file.path] = file.content;
    }
  }
  files["blox.json"] = `${JSON.stringify(
    {
      registry: "https://bloxui-kit.vercel.app/r",
      aliases: { ui: "@/components/ui", lib: "@/lib", blocks: "@/components/blocks" },
      dirs: { ui: "components/ui", lib: "lib", blocks: "components/blocks", styles: "styles" },
      css: "app/globals.css",
    },
    null,
    2,
  )}\n`;
  return Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)));
}

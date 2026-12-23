/**
 * A whole Next.js app with the builder's page or site in it, as { path: content }, for opening
 * in StackBlitz. Matches what `blox create my-site --page <link>` makes: the starter template,
 * the blocks the pages use with everything they need, every page and the theme.
 */

import type { PageState } from "./page.ts";
import { siteBlocks, siteFiles, siteFromPage, type SiteState } from "./site.ts";

interface RegistryItem {
  name: string;
  type: "ui" | "block" | "lib" | "style" | "template";
  dependencies: Record<string, string>;
  registryDependencies: string[];
  files: { path: string; content: string }[];
}

/** Where `blox create` puts each kind of registry file. */
const folders: Record<string, string> = { ui: "components/ui", block: "components/blocks", lib: "lib", style: "styles" };

const THEME_FILE = "styles/blox-theme.css";

interface ProjectOptions {
  /** The starter app's files (from /templates/starter/files). */
  starter: Record<string, string>;
  /** Reads a registry item (from /r/<name>.json). */
  load: (name: string) => Promise<RegistryItem>;
  /** The theme's CSS, when the page has one. */
  themeCss?: string;
}

/** A single page's app: the site with only that page. */
export const pageProject = (page: PageState, options: ProjectOptions) => siteProject(siteFromPage(page), options);

export async function siteProject(site: SiteState, { starter, load, themeCss }: ProjectOptions): Promise<Record<string, string>> {
  const files = { ...starter };
  const dependencies: Record<string, string> = {};
  const seen = new Set<string>();

  const visit = async (name: string): Promise<void> => {
    if (seen.has(name)) return;
    seen.add(name);
    const item = await load(name);
    Object.assign(dependencies, item.dependencies);
    await Promise.all(item.registryDependencies.map(visit));
    for (const file of item.files) {
      const path = `${folders[item.type]}/${file.path.split("/").pop()}`;
      if (path in files) continue;
      files[path] =
        item.type === "style"
          ? file.content
          : file.content.replace(/(from\s+|import\s+)(["'])~(ui|lib)\//g, (_whole, lead: string, quote: string, alias: string) => `${lead}${quote}${alias === "ui" ? "@/components/ui" : "@/lib"}/`);
    }
  };
  await Promise.all(siteBlocks(site).map(visit));

  for (const page of siteFiles(site)) files[`app/${page.file}`] = page.code;

  const pkg = JSON.parse(files["package.json"] ?? "{}") as { name?: string; dependencies?: Record<string, string> };
  pkg.name = "my-site";
  pkg.dependencies = Object.fromEntries(Object.entries({ ...dependencies, ...pkg.dependencies }).sort(([a], [b]) => a.localeCompare(b)));
  files["package.json"] = `${JSON.stringify(pkg, null, 2)}\n`;

  if (themeCss) {
    files[THEME_FILE] = themeCss;
    // Imported right after the default theme, so it overrides it, as `blox theme` does.
    const css = files["app/globals.css"] ?? "";
    files["app/globals.css"] = css.replace('@import "../styles/blox.css";', '@import "../styles/blox.css";\n@import "../styles/blox-theme.css";');
  }
  return files;
}

import "server-only";

import { getComponentList } from "./docs";
import { blocks } from "./blocks";

export interface SearchItem {
  title: string;
  href: string;
  group: "Pages" | "Guides" | "Components" | "Blocks";
  /** Extra words to match, e.g. the category. */
  keywords?: string[];
}

/** Everything the site search can jump to, built once at build time. */
export function getSearchItems(): SearchItem[] {
  return [
    { title: "Home", href: "/", group: "Pages" },
    { title: "Docs", href: "/docs", group: "Pages", keywords: ["introduction"] },
    { title: "Showcase", href: "/showcase", group: "Pages", keywords: ["examples", "all components"] },
    { title: "Blocks", href: "/blocks", group: "Pages", keywords: ["templates", "screens"] },
    { title: "Status pages", href: "/status", group: "Pages", keywords: ["404", "500", "error", "http"] },
    { title: "Templates", href: "/templates", group: "Pages", keywords: ["starter", "app", "dashboard", "admin", "next.js", "create", "stackblitz"] },
    { title: "Theme builder", href: "/themes", group: "Pages", keywords: ["colors", "colours", "customize", "themes", "dark mode", "font", "radius"] },
    { title: "Page builder", href: "/builder", group: "Pages", keywords: ["landing page", "page", "builder", "sections", "blocks", "generator", "website"] },
    { title: "Installation", href: "/docs/installation", group: "Guides", keywords: ["setup", "install"] },
    { title: "CLI", href: "/docs/cli", group: "Guides", keywords: ["init", "add", "theme", "command line"] },
    { title: "MCP server", href: "/docs/mcp", group: "Guides", keywords: ["ai", "claude", "cursor", "copilot", "llms.txt"] },
    { title: "Theming", href: "/docs/theming", group: "Guides", keywords: ["dark mode", "tokens", "css variables"] },
    ...getComponentList().map((item) => ({
      title: item.title,
      href: `/docs/components/${item.name}`,
      group: "Components" as const,
      keywords: [item.category, item.description],
    })),
    ...Object.entries(blocks).map(([name, block]) => ({
      title: `${block.title} block`,
      href: `/blocks/${name}`,
      group: "Blocks" as const,
      keywords: [block.description],
    })),
  ];
}

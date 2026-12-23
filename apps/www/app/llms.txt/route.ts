import { blocks } from "@/lib/blocks";
import { getComponentList, getNavigation } from "@/lib/docs";
import { SITE } from "@/lib/markdown";

export const dynamic = "force-static";

/** A map of the docs for AI tools, in the llms.txt format (https://llmstxt.org). */
export function GET() {
  const components = new Map(getComponentList().map((item) => [item.name, item]));
  const lines = [
    "# Blox UI",
    "",
    "> Accessible React components built with Tailwind CSS v4. A CLI copies each component's source into your project, so you own the code.",
    "",
    "- Set up a React + Tailwind CSS v4 project with `npx @bloxui/cli init`, then add components with `npx @bloxui/cli add <name>`. `npx @bloxui/cli diff` and `npx @bloxui/cli update` bring added components up to date and keep local edits.",
    "- Components are imported from the project, usually `@/components/ui/<name>`, not from an npm package.",
    "- Most components take a `tone` (brand, neutral, success, warning, danger) and a `size`. Dark mode follows a `dark` class on <html>.",
    "- Each component page has a Markdown copy at the same address plus `.md`, with a usage example and the props.",
    "- AI coding tools can use the MCP server: `npx @bloxui/mcp@latest`.",
    "",
    "## Docs",
    "",
    `- [Installation](${SITE}/docs/installation): set up a project`,
    `- [CLI](${SITE}/docs/cli): init, add, diff, update, list, theme, create and blox.json`,
    `- [Theming](${SITE}/docs/theming): colour tokens and dark mode`,
    `- [Templates](${SITE}/templates): whole Next.js apps (an admin dashboard and a SaaS landing site); start one with \`npx @bloxui/cli create my-app --template dashboard\` or \`--template landing\``,
    `- [Theme builder](${SITE}/themes): make a theme and add it with \`npx @bloxui/cli theme <link>\``,
    `- [Page builder](${SITE}/builder): put a landing page or a site of several pages together from the blocks, then add it with \`npx @bloxui/cli page <link>\` or start an app with \`npx @bloxui/cli create my-site --page <link>\`. With the MCP server, an assistant makes pages with the \`create_page\` tool`,
    `- [MCP server](${SITE}/docs/mcp): let AI coding tools find and add components`,
    "",
  ];
  for (const group of getNavigation()) {
    lines.push(`## ${group.title}`, "");
    for (const entry of group.items) {
      lines.push(`- [${entry.title}](${SITE}/docs/components/${entry.name}.md): ${components.get(entry.name)?.description ?? ""}`);
    }
    lines.push("");
  }
  lines.push("## Blocks", "", "Whole screens, added with `npx @bloxui/cli add <name>`.", "");
  for (const [name, block] of Object.entries(blocks)) {
    lines.push(`- [${block.title}](${SITE}/blocks/${name}) (\`${block.registryName}\`): ${block.description}`);
  }
  lines.push("", "## Optional", "", `- [Registry index](${SITE}/r/index.json): every item with its dependencies, as JSON`, "");

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" },
  });
}

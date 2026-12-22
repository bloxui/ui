import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createRegistry, PACKAGE_MANAGERS, RegistryError } from "./registry.mjs";
import {
  getComponentDocs,
  getComponentSource,
  getInstallCommand,
  getSetupInstructions,
  listComponents,
  searchComponents,
} from "./tools.mjs";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

const INSTRUCTIONS = `Blox UI is a React + Tailwind CSS v4 component library whose components are copied into the user's project by a CLI, so the user owns the code.

When building UI with Blox UI:
1. Find components with search_components (or list_components), and whole screens such as login, dashboard or pricing, and marketing sections such as navbar, features, FAQ or footer, among the blocks.
2. Read get_component_docs before using a component: it has a working example and the props. Do not guess props.
3. Add components with the command from get_install_command, rather than writing their files by hand. If the project has no blox.json yet, follow get_setup_instructions first.
4. Import them from the project's components folder, usually "@/components/ui/<name>".

To start a new app rather than add to one, search for a template (e.g. "dashboard template" or "landing template") and use the create command its docs give. A page made in the page builder (a /builder?page=… link) goes into a project with \`npx @bloxui/cli@latest page "<link>"\`, or starts a new app with \`npx @bloxui/cli@latest create my-site --page "<link>"\`.

To bring components the project already has up to date, run "npx @bloxui/cli@latest diff" to see what changed, then "npx @bloxui/cli@latest update" (or "update <name>"). It keeps the user's own edits; resolve any <<<<<<< conflict markers it leaves.`;

const name = z.string().min(1).describe('Registry name, e.g. "button", "data-table" or "block-login".');
const packageManager = z.enum(PACKAGE_MANAGERS).optional().describe("The project's package manager. Default npm.");
const readOnly = { readOnlyHint: true, openWorldHint: true };

/** Turns a tool's Markdown, or its error, into an MCP result. */
function respond(run) {
  return async (args) => {
    try {
      return { content: [{ type: "text", text: await run(args) }] };
    } catch (error) {
      const message = error instanceof RegistryError ? error.message : `Unexpected error: ${error.message}`;
      return { content: [{ type: "text", text: message }], isError: true };
    }
  };
}

export function createServer({ registry = createRegistry() } = {}) {
  const server = new McpServer({ name: "blox-ui", title: "Blox UI", version }, { instructions: INSTRUCTIONS });

  server.registerTool(
    "list_components",
    {
      title: "List Blox UI components",
      description: "Every Blox UI component and block, grouped by category, with a one-line description each.",
      inputSchema: {
        kind: z.enum(["all", "component", "block"]).optional().describe('"block" for whole screens, "component" for building blocks. Default all.'),
        category: z.string().optional().describe('Only this category, e.g. "Forms", "Overlays", "Data".'),
      },
      annotations: readOnly,
    },
    respond((args) => listComponents(registry, args)),
  );

  server.registerTool(
    "search_components",
    {
      title: "Search Blox UI components",
      description: 'Finds Blox UI components and blocks for what you need to build, e.g. "modal", "date range", "login page", "chart".',
      inputSchema: {
        query: z.string().min(1).describe("What you are looking for, in plain words."),
        limit: z.number().int().min(1).max(30).optional().describe("Most results to return. Default 8."),
      },
      annotations: readOnly,
    },
    respond((args) => searchComponents(registry, args)),
  );

  server.registerTool(
    "get_component_docs",
    {
      title: "Read a component's docs",
      description: "How to use a Blox UI component: install command, a working usage example and its props. Read this before writing code with it.",
      inputSchema: { name },
      annotations: readOnly,
    },
    respond((args) => getComponentDocs(registry, args)),
  );

  server.registerTool(
    "get_component_source",
    {
      title: "Read a component's source",
      description: "The source code of a Blox UI component or block, with imports rewritten to the project's paths. Use it to see exports, variants or how a block is built.",
      inputSchema: {
        name,
        includeDependencies: z.boolean().optional().describe("Also return the components and helpers it imports. Default false."),
        aliases: z
          .object({
            ui: z.string().optional().describe('Import path of the components folder. Default "@/components/ui".'),
            lib: z.string().optional().describe('Import path of the helpers folder. Default "@/lib".'),
          })
          .optional()
          .describe("The project's import paths, from its blox.json."),
      },
      annotations: readOnly,
    },
    respond((args) => getComponentSource(registry, args)),
  );

  server.registerTool(
    "get_install_command",
    {
      title: "Get the install command",
      description: "The CLI command that adds Blox UI components to a project, and what else it will bring in (other components, npm packages).",
      inputSchema: {
        names: z.array(name).min(1).describe("Components or blocks to add."),
        packageManager,
      },
      annotations: readOnly,
    },
    respond((args) => getInstallCommand(registry, args)),
  );

  server.registerTool(
    "get_setup_instructions",
    {
      title: "Set up Blox UI in a project",
      description: "How to add Blox UI to a React + Tailwind CSS v4 project that does not use it yet (no blox.json).",
      inputSchema: { packageManager },
      annotations: readOnly,
    },
    respond(async (args) => getSetupInstructions(registry, args)),
  );

  return server;
}

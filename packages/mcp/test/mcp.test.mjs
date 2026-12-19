/**
 * Runs the tools against the committed registry, and the server through a real MCP client.
 */

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { applyAliases, cliCommand, createRegistry, resolveTree, searchItems, siteFor } from "../src/registry.mjs";
import { createServer } from "../src/server.mjs";
import {
  getComponentDocs,
  getComponentSource,
  getInstallCommand,
  getSetupInstructions,
  listComponents,
  searchComponents,
} from "../src/tools.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const folder = join(here, "../../../apps/www/public/r");
const registry = createRegistry(folder);

describe("registry helpers", () => {
  test("siteFor finds the docs site of a registry URL", () => {
    assert.equal(siteFor("https://bloxui-kit.vercel.app/r"), "https://bloxui-kit.vercel.app");
    assert.equal(siteFor("https://bloxui-kit.vercel.app/r/"), "https://bloxui-kit.vercel.app");
    assert.equal(siteFor("./public/r"), null);
  });

  test("cliCommand uses each package manager's runner", () => {
    assert.equal(cliCommand("npm", "add button"), "npx @bloxui/cli@latest add button");
    assert.equal(cliCommand("pnpm", "init"), "pnpm dlx @bloxui/cli@latest init");
    assert.equal(cliCommand("bun", "init"), "bunx --bun @bloxui/cli@latest init");
  });

  test("applyAliases writes the project's import paths", () => {
    const source = 'import { cn } from "~lib/cn";\nimport { Spinner } from "~ui/spinner";';
    assert.equal(applyAliases(source, { ui: "@/ui", lib: "@/utils" }), 'import { cn } from "@/utils/cn";\nimport { Spinner } from "@/ui/spinner";');
  });

  test("search ranks exact names, synonyms and blocks", async () => {
    const { items } = await registry.index();
    const first = (query) => searchItems(items, query, 3)[0]?.name;
    assert.equal(first("button"), "button");
    assert.equal(first("data table"), "data-table");
    assert.equal(first("login page"), "block-login");
    assert.ok(searchItems(items, "modal", 5).some((item) => item.name === "dialog"));
    assert.ok(searchItems(items, "pie chart", 5).some((item) => item.name === "donut-chart"));
    assert.equal(searchItems(items, "cn").length, 0, "library helpers are not offered");
    assert.deepEqual(searchItems(items, "   "), []);
  });

  test("resolveTree puts dependencies first", async () => {
    const { items } = await registry.index();
    const names = resolveTree(["data-table"], items).map((item) => item.name);
    assert.equal(names.at(-1), "data-table");
    assert.ok(names.indexOf("cn") < names.indexOf("table"));
    assert.ok(names.indexOf("table") < names.indexOf("data-table"));
  });
});

describe("tools", () => {
  test("listComponents groups by category and filters", async () => {
    const all = await listComponents(registry);
    assert.match(all, /## Forms/);
    assert.match(all, /`block-login`/);
    const blocks = await listComponents(registry, { kind: "block" });
    assert.doesNotMatch(blocks, /`button`/);
    const forms = await listComponents(registry, { category: "forms" });
    assert.match(forms, /`input`/);
    assert.doesNotMatch(forms, /`dialog`/);
    assert.match(await listComponents(registry, { category: "nope" }), /Categories: .*Forms/);
  });

  test("searchComponents explains an empty result", async () => {
    assert.match(await searchComponents(registry, { query: "dialog" }), /`dialog`/);
    assert.match(await searchComponents(registry, { query: "zzzz" }), /No Blox UI component matches/);
  });

  test("getComponentDocs falls back to a summary without a docs site", async () => {
    const docs = await getComponentDocs(registry, { name: "block-login" });
    assert.match(docs, /# Login/);
    assert.match(docs, /npx @bloxui\/cli@latest add block-login/);
  });

  test("templates are found by search and point to create, not add", async () => {
    assert.match(await searchComponents(registry, { query: "admin dashboard template" }), /template-dashboard/);
    const docs = await getComponentDocs(registry, { name: "template-dashboard" });
    assert.match(docs, /# Admin dashboard template/);
    assert.match(docs, /- Orders \(\/orders\): /);
    assert.match(docs, /npx @bloxui\/cli@latest create my-app --template dashboard/);
    await assert.rejects(getComponentSource(registry, { name: "template-dashboard" }), /whole Next\.js app.*create my-app --template dashboard/);
    await assert.rejects(getInstallCommand(registry, { names: ["button", "template-dashboard"] }), /whole Next\.js app/);
  });

  test("marketing sections and the landing template are found by what people call them", async () => {
    const first = async (query) => (await searchComponents(registry, { query })).match(/\b(block|template)-[a-z-]+/)?.[0];
    assert.equal(await first("landing page template"), "template-landing");
    assert.equal(await first("faq section"), "block-faq");
    assert.equal(await first("site footer with newsletter"), "block-footer");
    assert.equal(await first("customer testimonials"), "block-testimonials");
    assert.equal(await first("contact form page"), "block-contact");
    const docs = await getComponentDocs(registry, { name: "template-landing" });
    assert.match(docs, /- Pricing \(\/pricing\): /);
    assert.match(docs, /create my-app --template landing/);
  });

  test("getComponentDocs reads the docs site's Markdown for components", async () => {
    const requested = [];
    const fake = async (url) => {
      requested.push(url);
      if (url.endsWith("/r/button.json")) return new Response(JSON.stringify({ name: "button", type: "ui", title: "Button", description: "", registryDependencies: [], files: [] }));
      if (url.endsWith("/docs/components/button.md")) return new Response("# Button\n\nUsage here");
      return new Response("", { status: 404 });
    };
    const remote = createRegistry("https://example.test/r", { fetch: fake });
    assert.equal(await getComponentDocs(remote, { name: "button" }), "# Button\n\nUsage here");
    assert.deepEqual(requested, ["https://example.test/r/button.json", "https://example.test/docs/components/button.md"]);
  });

  test("unknown names suggest close matches", async () => {
    await assert.rejects(getComponentDocs(registry, { name: "datatable" }), /not in the Blox UI registry.*`data-table`/);
    await assert.rejects(getComponentDocs(registry, { name: "../secret" }), /not in the Blox UI registry/);
  });

  test("getComponentSource rewrites imports, optionally with dependencies", async () => {
    const source = await getComponentSource(registry, { name: "button" });
    assert.match(source, /## components\/ui\/button\.tsx/);
    assert.match(source, /from "@\/lib\/cn"/);
    assert.doesNotMatch(source, /~lib|~ui/);

    const custom = await getComponentSource(registry, { name: "button", aliases: { ui: "~/ui" }, includeDependencies: true });
    assert.match(custom, /## components\/ui\/spinner\.tsx/);
    assert.match(custom, /## lib\/cn\.ts/);
    assert.match(custom, /from "~\/ui\/spinner"/);
    assert.doesNotMatch(custom, /## styles\//, "the theme is left out");
  });

  test("getInstallCommand lists what comes along", async () => {
    const text = await getInstallCommand(registry, { names: ["data-table", "dialog"], packageManager: "pnpm" });
    assert.match(text, /pnpm dlx @bloxui\/cli@latest add data-table dialog/);
    assert.match(text, /also adds what these import: .*table/);
    assert.match(text, /radix-ui/);
    assert.doesNotMatch(text, /also adds.*\bcn\b/, "init items are not listed as extras");
    await assert.rejects(getInstallCommand(registry, { names: ["nope"] }), /not in the Blox UI registry/);
  });

  test("getSetupInstructions uses the package manager", () => {
    assert.match(getSetupInstructions(registry, { packageManager: "yarn" }), /yarn dlx @bloxui\/cli@latest init/);
  });
});

describe("MCP server", () => {
  let client;
  before(async () => {
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    await createServer({ registry }).connect(serverSide);
    client = new Client({ name: "test", version: "0.0.0" });
    await client.connect(clientSide);
  });
  after(() => client.close());

  test("offers the six tools with instructions", async () => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).sort(), [
      "get_component_docs",
      "get_component_source",
      "get_install_command",
      "get_setup_instructions",
      "list_components",
      "search_components",
    ]);
    assert.ok(tools.every((tool) => tool.annotations?.readOnlyHint));
    assert.match(client.getInstructions(), /Blox UI/);
  });

  test("calls a tool", async () => {
    const result = await client.callTool({ name: "search_components", arguments: { query: "login" } });
    assert.match(result.content[0].text, /block-login/);
  });

  test("reports bad names as tool errors", async () => {
    const result = await client.callTool({ name: "get_component_docs", arguments: { name: "nope" } });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /not in the Blox UI registry/);
  });
});

describe("blox-mcp command", () => {
  test("serves over stdio", async () => {
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [join(here, "../bin/blox-mcp.mjs"), "--registry", folder],
      stderr: "pipe",
    });
    const client = new Client({ name: "test", version: "0.0.0" });
    await client.connect(transport);
    const result = await client.callTool({ name: "get_install_command", arguments: { names: ["button"] } });
    assert.match(result.content[0].text, /npx @bloxui\/cli@latest add button/);
    await client.close();
  });

  test("prints help to stderr", async () => {
    const child = spawn(process.execPath, [join(here, "../bin/blox-mcp.mjs"), "--help"]);
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    const code = await new Promise((resolve) => child.on("close", resolve));
    assert.equal(code, 0);
    assert.equal(stdout, "");
    assert.match(stderr, /Usage: blox-mcp/);
  });
});

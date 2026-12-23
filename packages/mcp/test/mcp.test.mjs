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
import { createServer as createMcpServer } from "../src/server.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import {
  createPage,
  getComponentDocs,
  getComponentSource,
  getInstallCommand,
  getPageSections,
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
    await createMcpServer({ registry }).connect(serverSide);
    client = new Client({ name: "test", version: "0.0.0" });
    await client.connect(clientSide);
  });
  after(() => client.close());

  test("offers the eight tools with instructions", async () => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).sort(), [
      "create_page",
      "get_component_docs",
      "get_component_source",
      "get_install_command",
      "get_page_sections",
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

describe("page tools", () => {
  let server;
  let site;
  let online;
  let requests = 0;
  before(async () => {
    // Stands in for the website: the registry, plus the page builder's endpoints run with the site's own code.
    const { createPageLink, pageSections } = await import("../../../apps/www/lib/page-builder/check.ts");
    server = createServer(async (request, response) => {
      const url = new URL(request.url, "http://localhost");
      const send = (status, body) => {
        response.writeHead(status, { "Content-Type": "application/json" });
        response.end(JSON.stringify(body));
      };
      if (url.pathname === "/builder/sections") return send(200, pageSections());
      if (url.pathname === "/builder/link" && request.method === "POST") {
        requests += 1;
        let text = "";
        for await (const chunk of request) text += chunk;
        const { status, body } = await createPageLink(JSON.parse(text), site);
        return send(status, body);
      }
      if (url.pathname.startsWith("/r/")) {
        try {
          response.end(await readFile(join(folder, url.pathname.slice(3))));
        } catch {
          send(404, {});
        }
        return;
      }
      send(404, {});
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    site = `http://127.0.0.1:${server.address().port}`;
    online = createRegistry(`${site}/r`);
  });
  after(() => new Promise((resolve) => server.close(resolve)));

  const coffee = [
    { type: "navbar", props: { brand: "BeanBox", links: [{ label: "Plans", href: "#pricing" }] } },
    {
      type: "hero-section",
      props: { eyebrow: "New: decaf", title: "Fresh coffee, every week", description: "Beans roasted to order and shipped in 48 hours.", primaryLabel: "Start", primaryHref: "#pricing", secondaryHref: null, note: "" },
    },
    { type: "faq", props: { title: "Questions", items: [{ question: "Can I pause?", answer: "Any week, from your account." }] } },
    { type: "footer", props: { brand: "BeanBox" } },
  ];

  test("get_page_sections lists every section and its settings", async () => {
    const text = await getPageSections(online);
    for (const type of ["navbar", "hero-section", "pricing", "faq", "footer"]) assert.match(text, new RegExp(`## \`${type}\``));
    assert.match(text, /- `title`: Headline\. text, up to 120 characters/);
    assert.match(text, /Feature icons: "zap"/);
    assert.match(text, /Themes: "Default"/);
    assert.doesNotMatch(text, /Defaults \(/);

    const pricing = await getPageSections(online, { types: ["pricing"] });
    assert.match(pricing, /Defaults \(what each setting shows/);
    assert.match(pricing, /"monthly"/);
    assert.doesNotMatch(pricing, /## `faq`/);
    await assert.rejects(getPageSections(online, { types: ["carousel"] }), /"carousel" is not a section/);
  });

  test("create_page gives a builder link holding exactly the planned page", async () => {
    const { decodePage } = await import("../../../apps/www/lib/page-builder/page.ts");
    const text = await createPage(online, { sections: coffee, theme: "Forest", packageManager: "pnpm" });
    const link = text.match(/Page builder link: (\S+)/)[1];
    assert.ok(link.startsWith(`${site}/builder?page=1.`));
    const page = await decodePage(new URL(link).searchParams.get("page"));
    assert.deepEqual(
      page.sections.map((section) => section.type),
      ["navbar", "hero-section", "faq", "footer"],
    );
    assert.equal(page.sections[1].props.title, "Fresh coffee, every week");
    assert.equal(page.sections[1].props.secondaryHref, null);
    assert.ok(new URL(link).searchParams.get("hue"), "the theme is in the link");
    assert.doesNotMatch(text, /## Fix these/);
    assert.match(text, /## Still the example content/);
    assert.match(text, /Section 4 \(`footer`\): "tagline"/);
    assert.match(text, new RegExp(`pnpm dlx @bloxui/cli@latest create my-site --page "${link.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.match(text, /pnpm dlx @bloxui\/cli@latest page "/);
    assert.doesNotMatch(text, /```tsx/);

    const withCode = await createPage(online, { sections: coffee, includeCode: true });
    assert.match(withCode, /```tsx\nimport /);
    assert.match(withCode, /npx @bloxui\/cli@latest add block-navbar block-hero-section block-faq block-footer/);
  });

  test("create_page lists what it had to leave out or change", async () => {
    const text = await createPage(online, {
      theme: "neon",
      sections: [
        { type: "hero-section", props: { title: "x".repeat(200), subtitle: "Nope", primaryHref: "javascript:alert(1)" } },
        { type: "navbar" },
        { type: "features", props: { features: [{ title: "Fast", icon: "rocket" }] } },
        { type: "carousel" },
      ],
    });
    assert.match(text, /## Fix these/);
    assert.match(text, /"title" is 200 characters, so it was cut to 120/);
    assert.match(text, /"subtitle" is not a setting here/);
    assert.match(text, /"primaryHref" was "javascript:alert\(1\)", which it can't use/);
    assert.match(text, /"icon" was "rocket", which it can't use: it takes one of "zap"/);
    assert.match(text, /"features"\[0\] has no "description"/);
    assert.match(text, /"carousel" is not a section/);
    assert.match(text, /The navbar was moved to the top/);
    assert.match(text, /The theme "neon" wasn't used/);
    // The unsafe link never reaches the page.
    const link = text.match(/Page builder link: (\S+)/)[1];
    const { decodePage } = await import("../../../apps/www/lib/page-builder/page.ts");
    assert.doesNotMatch(JSON.stringify(await decodePage(new URL(link).searchParams.get("page"))), /javascript/i);
  });

  test("create_page makes a site from pages, sharing one navbar and footer", async () => {
    const { decodeSite } = await import("../../../apps/www/lib/page-builder/site.ts");
    const pages = [
      { name: "Home", path: "/", sections: coffee },
      { name: "Plans", path: "/plans", sections: [{ type: "pricing", props: { title: "Plans" } }, { type: "faq", props: { title: "Plan questions", items: [{ question: "Can I skip?", answer: "Yes." }] } }] },
      { name: "About us", path: "about", sections: [{ type: "cta" }] },
    ];
    const text = await createPage(online, { pages, includeCode: true, packageManager: "pnpm" });
    assert.match(text, /^# Site ready/);
    const link = text.match(/Page builder link: (\S+)/)[1];
    assert.ok(link.startsWith(`${site}/builder?page=2.`));
    const built = await decodeSite(new URL(link).searchParams.get("page"));
    assert.deepEqual(built.pages.map((page) => page.path), ["/", "/plans", "/about"]);
    assert.equal(built.header.props.brand, "BeanBox");
    assert.match(text, /- Plans \(`\/plans`, app\/plans\/page\.tsx\): Navbar \(`navbar`\), Pricing \(`pricing`\), FAQ \(`faq`\), Footer \(`footer`\)/);
    assert.match(text, /## Fix these[\s\S]*the path "about" became "\/about"/);
    assert.match(text, /\/plans, section 2 \(`pricing`\): /);
    assert.match(text, /writes each page to its own file under app\//);
    for (const file of ["page.tsx", "plans/page.tsx", "about/page.tsx"]) assert.match(text, new RegExp(`## app/${file.replace(".", "\\.")}\n\n\`\`\`tsx\nimport `));
    assert.match(text, /export const metadata = \{ title: "About us" \};/);
    await assert.rejects(createPage(online, { pages, sections: coffee }), /not both/);
    await assert.rejects(createPage(online, {}), /Give the page's "sections"/);
  });

  test("create_page explains a plan with nothing usable, and a local registry", async () => {
    await assert.rejects(createPage(online, { sections: [{ type: "carousel" }] }), /no sections it can use[\s\S]*"carousel" is not a section/);
    await assert.rejects(createPage(registry, { sections: coffee }), /needs the Blox UI website/);
    await assert.rejects(getPageSections(registry), /needs the Blox UI website/);
  });

  test("create_page refuses a link to some other site", async () => {
    const fake = createRegistry(`${site}/r`, {
      fetch: async (url, options) =>
        options?.method === "POST" ? Response.json({ link: "https://evil.example/builder?page=1.x", code: "", notes: [] }) : fetch(url, options),
    });
    await assert.rejects(createPage(fake, { sections: coffee }), /did not return a page/);
  });

  test("the tools work through an MCP client", async () => {
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    await createMcpServer({ registry: online }).connect(serverSide);
    const client = new Client({ name: "test", version: "0.0.0" });
    await client.connect(clientSide);
    const before = requests;
    const result = await client.callTool({ name: "create_page", arguments: { sections: coffee } });
    assert.equal(result.isError, undefined);
    assert.match(result.content[0].text, /Page builder link: http/);
    assert.equal(requests, before + 1);
    const bad = await client.callTool({ name: "create_page", arguments: { sections: [] } });
    assert.equal(bad.isError, true);
    assert.match(client.getInstructions(), /create_page/);
    await client.close();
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

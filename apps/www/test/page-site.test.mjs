/**
 * Sites in the page builder: several pages sharing a navbar and footer. Their links, their code,
 * the CLI writing them, and site plans from outside the builder (an AI assistant via MCP).
 */

import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { createPageLink, pageSections, readSitePlan } from "../lib/page-builder/check.ts";
import { decodePage, encodePage, PAGE_PRESETS, pageCode } from "../lib/page-builder/page.ts";
import { siteProject } from "../lib/page-builder/project.ts";
import {
  cleanSite,
  decodeSite,
  encodeSite,
  freePath,
  isPagePath,
  isSinglePage,
  linkChecks,
  linkPath,
  moveLinks,
  nameFromPath,
  normalizePath,
  pageFile,
  pageOf,
  pathFromName,
  SITE_PRESETS,
  siteBlocks,
  siteChecks,
  siteFiles,
  siteFromPage,
} from "../lib/page-builder/site.ts";
import { templateFiles } from "../lib/templates.ts";
import { parseTheme, themeCss, themeQuery } from "../lib/theme.ts";

const run = promisify(execFile);
const bin = join(process.cwd(), "../../packages/cli/bin/blox.mjs");
const registry = join(process.cwd(), "public/r");
const readItem = (name) => JSON.parse(readFileSync(join(registry, `${name}.json`), "utf8"));

const saas = SITE_PRESETS[0].site;

test("a site of one home page keeps the single-page link, so old links and old CLIs work", async () => {
  for (const preset of PAGE_PRESETS) {
    const site = siteFromPage(preset.page);
    assert.ok(isSinglePage(site), preset.name);
    assert.equal(await encodeSite(site), await encodePage(preset.page), preset.name);
    assert.deepEqual(pageOf(site, 0), preset.page, preset.name);
    assert.equal(siteFiles(site)[0].code, pageCode(preset.page), preset.name);
    if (preset.page.sections.length) assert.deepEqual(siteChecks(site), [], preset.name);
  }
  // An old link opens as a site with one page.
  const old = await encodePage(PAGE_PRESETS[0].page);
  assert.deepEqual(await decodeSite(old), siteFromPage(PAGE_PRESETS[0].page));
  // A site link is not a page link, so decodePage (an old CLI's server) refuses it.
  const link = await encodeSite(saas);
  assert.match(link, /^2\./);
  assert.equal(await decodePage(link), null);
  assert.equal(await decodeSite("3.abc"), null);
  assert.equal(await decodeSite("2.not-deflate"), null);
});

test("the ready-made site is clean, linked together and round-trips through a link", async () => {
  assert.deepEqual(cleanSite(saas), saas);
  assert.deepEqual(siteChecks(saas), []);
  assert.deepEqual(await decodeSite(await encodeSite(saas)), saas);
  assert.deepEqual(saas.pages.map((page) => page.path), ["/", "/pricing", "/blog", "/contact"]);

  const files = siteFiles(saas);
  assert.deepEqual(files.map((file) => file.file), ["page.tsx", "pricing/page.tsx", "blog/page.tsx", "contact/page.tsx"]);
  for (const file of files) {
    // Every page has the shared navbar and footer, and one h1.
    assert.match(file.code, /<NavbarBlock/, file.file);
    assert.match(file.code, /<FooterBlock/, file.file);
    assert.equal(file.path === "/" ? !file.code.includes("metadata") : file.code.includes(`export const metadata = { title: "${file.name}" };`), true, file.file);
  }
  assert.deepEqual(siteBlocks(saas).slice(0, 2), ["block-navbar", "block-hero-section"]);
  assert.ok(siteBlocks(saas).includes("block-contact") && siteBlocks(saas).includes("block-blog-posts"));
});

test("paths are plain folders under app/", () => {
  for (const path of ["/", "/pricing", "/docs/start", "/a/b/c", "/v2-launch"]) assert.ok(isPagePath(path), path);
  for (const path of ["", "pricing", "/Pricing", "/a/b/c/d", "/_private", "/(group)", "/[slug]", "/a--b", "/a/", "//x", `/${"a".repeat(60)}`]) {
    assert.equal(isPagePath(path), false, path);
  }
  assert.equal(normalizePath(" /About Us/ "), "/about-us");
  assert.equal(normalizePath("Docs//Getting Started"), "/docs/getting-started");
  assert.equal(normalizePath("/"), "/");
  assert.equal(normalizePath("???"), "");
  assert.equal(pathFromName("Über café"), "/uber-cafe");
  assert.equal(pathFromName("A/B"), "/a-b");
  assert.equal(nameFromPath("/docs/getting-started"), "Getting started");
  assert.equal(freePath("/pricing", ["/pricing", "/pricing-2"]), "/pricing-3");
  assert.equal(pageFile("/"), "page.tsx");
  assert.equal(pageFile("/docs/start"), "docs/start/page.tsx");
  assert.equal(linkPath("/pricing#faq"), "/pricing");
  assert.equal(linkPath("/#features"), "/");
  assert.equal(linkPath("/blog/?x=1"), "/blog");
  assert.equal(linkPath("#faq"), null);
  assert.equal(linkPath("//evil.example"), null);
  assert.equal(linkPath("https://example.com/pricing"), null);
});

test("a site from a link keeps only what it can use", () => {
  const site = cleanSite({
    header: { type: "navbar", props: { brand: "Acme", signInHref: "javascript:alert(1)" } },
    footer: { type: "hero-section", props: {} },
    pages: [
      { name: "Pricing", path: "/pricing", sections: [{ type: "navbar" }, { type: "pricing" }, { type: "footer" }] },
      { name: "Again", path: "/pricing", sections: [{ type: "faq" }] },
      { name: "Bad", path: "/Bad Path", sections: [{ type: "faq" }] },
      { name: "x".repeat(80), path: "/long", sections: [{ type: "cta" }] },
      "not a page",
    ],
  });
  // Without a home page the first page becomes it; its navbar and footer are not its own.
  assert.deepEqual(site.pages.map((page) => [page.path, page.sections.map((section) => section.type)]), [
    ["/", ["pricing"]],
    ["/long", ["cta"]],
  ]);
  assert.equal(site.pages[1].name.length, 40);
  assert.deepEqual(site.header, { type: "navbar", props: { brand: "Acme" } });
  assert.equal(site.footer, null);

  const many = cleanSite({ pages: Array.from({ length: 15 }, (_, index) => ({ name: `P${index}`, path: index ? `/p${index}` : "/", sections: [] })) });
  assert.equal(many.pages.length, 10);
  assert.deepEqual(cleanSite(null).pages, [{ name: "Home", path: "/", sections: [] }]);
  // The home page always comes first.
  assert.equal(cleanSite({ pages: [{ name: "A", path: "/a" }, { name: "Home", path: "/" }] }).pages[0].path, "/");
});

test("links follow a page to its new path, and links to missing pages are pointed out", () => {
  const moved = moveLinks(saas.header, "/pricing", "/plans");
  assert.deepEqual(
    moved.props.links.map((item) => item.href),
    ["/#features", "/plans", "/blog", "/contact"],
  );
  assert.equal(moved.props.ctaHref, "/plans");
  const footer = moveLinks({ type: "footer", props: { columns: [{ title: "A", links: [{ label: "x", href: "/pricing#faq" }, { label: "y", href: "/pricing-old" }] }] } }, "/pricing", "/plans");
  assert.deepEqual(footer.props.columns[0].links.map((item) => item.href), ["/plans#faq", "/pricing-old"]);
  // A section without such links is returned as it was.
  assert.equal(moveLinks(saas.footer, "/nowhere", "/x"), saas.footer);

  const withoutBlog = { ...saas, pages: saas.pages.filter((page) => page.path !== "/blog") };
  assert.deepEqual(linkChecks(withoutBlog), [
    "A link in the navbar goes to /blog, which isn't a page of this site. Add the page or change the link.",
    "A link in the footer goes to /blog, which isn't a page of this site. Add the page or change the link.",
  ]);
  // A single page may link to pages of the project it goes into.
  assert.deepEqual(linkChecks(siteFromPage({ sections: [{ type: "navbar", props: { ctaHref: "/signup" } }] })), []);
  const empty = cleanSite({ pages: [{ name: "Home", path: "/", sections: [{ type: "hero-section" }] }, { name: "About", path: "/about" }] });
  assert.deepEqual(siteChecks(empty), ["About (/about) has no sections of its own yet."]);
});

test("blox create --page with a site makes the same app StackBlitz opens", async () => {
  const theme = parseTheme(new URLSearchParams("hue=150"));
  const query = themeQuery(theme);
  const css = themeCss(theme, { comment: "Blox UI theme" });
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    if (url.pathname === "/builder/code") {
      const site = await decodeSite(url.searchParams.get("page") ?? "");
      const options = { blocks: "~blocks", lib: "~lib" };
      response.setHeader("Content-Type", "application/json");
      response.end(
        JSON.stringify({
          blocks: siteBlocks(site),
          code: pageCode(pageOf(site, 0), options),
          pages: siteFiles(site, options).map(({ name, path, file, code }) => ({ name, path, file, code })),
          theme: query,
        }),
      );
    } else if (url.pathname === "/themes/css") {
      response.setHeader("Content-Type", "text/css");
      response.end(css);
    } else {
      response.statusCode = 404;
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const scratch = await mkdtemp(join(tmpdir(), "blox-site-"));
  try {
    const link = `http://127.0.0.1:${server.address().port}/builder?page=${await encodeSite(saas)}&${query}`;
    await run(process.execPath, [bin, "create", "app", "--page", link, "--registry", registry, "--no-install"], { cwd: scratch });

    const app = join(scratch, "app");
    const list = (dir) =>
      readdirSync(dir).flatMap((entry) => {
        const path = join(dir, entry);
        return statSync(path).isDirectory() ? list(path) : [relative(app, path).split("\\").join("/")];
      });
    const created = Object.fromEntries(list(app).map((path) => [path, readFileSync(join(app, path), "utf8")]));
    const project = await siteProject(saas, { starter: templateFiles("starter"), load: async (name) => readItem(name), themeCss: css });

    assert.deepEqual(Object.keys(project).sort(), Object.keys(created).sort());
    for (const file of ["app/page.tsx", "app/pricing/page.tsx", "app/blog/page.tsx", "app/contact/page.tsx"]) assert.ok(file in created, file);
    for (const path of Object.keys(project)) {
      if (path === "blox.json") continue; // create records the registry it was given
      if (path === "package.json") {
        assert.deepEqual({ ...JSON.parse(project[path]), name: "app" }, JSON.parse(created[path]), path);
        continue;
      }
      assert.equal(project[path], created[path], path);
    }
  } finally {
    server.close();
    await rm(scratch, { recursive: true, force: true });
  }
});

// --- Site plans -----------------------------------------------------------------------------

const navbar = { type: "navbar", props: { brand: "BeanBox", links: [{ label: "Plans", href: "/plans" }] } };
const footer = { type: "footer", props: { brand: "BeanBox" } };

test("a site plan becomes a site link with every page's code", async () => {
  const plan = {
    theme: "#16a34a",
    pages: [
      { name: "Home", path: "/", sections: [navbar, { type: "hero-section", props: { title: "Fresh coffee, every week" } }, footer] },
      { name: "Plans", path: "/plans", sections: [navbar, { type: "pricing", props: { title: "Plans" } }, footer] },
    ],
  };
  const { status, body } = await createPageLink(plan, "https://example.com");
  assert.equal(status, 200);
  assert.deepEqual(body.notes, []);
  assert.match(body.link, /^https:\/\/example\.com\/builder\?page=2\./);
  const site = await decodeSite(new URL(body.link).searchParams.get("page"));
  assert.deepEqual(site.pages.map((page) => page.path), ["/", "/plans"]);
  assert.equal(site.header.props.brand, "BeanBox");
  assert.deepEqual(body.pages.map((page) => [page.name, page.path, page.file]), [
    ["Home", "/", "page.tsx"],
    ["Plans", "/plans", "plans/page.tsx"],
  ]);
  assert.deepEqual(body.pages[1].sections.map((section) => section.type), ["navbar", "pricing", "footer"]);
  assert.match(body.pages[1].code, /export const metadata = \{ title: "Plans" \};/);
  assert.equal(body.code, body.pages[0].code);
  assert.ok(body.theme);
  assert.deepEqual(body.checks, []);
  // The navbar and footer are listed once, on the home page.
  assert.ok(body.exampleContent.every((entry) => entry.page === "/" || !["navbar", "footer"].includes(entry.type)));
  assert.ok(body.exampleContent.some((entry) => entry.page === "/plans" && entry.type === "pricing"));
});

test("a site plan's notes say what was changed and why", () => {
  const { site, notes } = readSitePlan({
    sections: [],
    pages: [
      { name: "Plans", path: "plans", sections: [navbar, { type: "pricing" }] },
      { name: "About Us", sections: [{ type: "navbar", props: { brand: "Other" } }, { type: "cta" }] },
      { name: "Twice", path: "/plans", sections: [{ type: "faq" }] },
      { name: "Bad", path: "/???", sections: [] },
      { name: "Empty", path: "/empty" },
    ],
  });
  assert.deepEqual(site.pages.map((page) => page.path), ["/", "/about-us", "/empty"]);
  const expected = [
    /not both/,
    /Page 1 \("Plans"\): the path "plans" became "\/plans"/,
    /Page 2 \("About Us"\): has no path, so it got "\/about-us"/,
    /Page 2 \("About Us"\): a site has one navbar, shared by every page, so this page's navbar was left out\. The one on Page 1 \("Plans"\) is used/,
    /Page 3 \("Twice"\) was left out: another page already uses "\/plans"/,
    /Page 4 \("Bad"\) was left out: "\/\?\?\?" can't be a path/,
    /Page 5 \("Empty"\) has no "sections" list/,
    /No page has the path "\/", so Plans became the home page/,
  ];
  assert.equal(notes.length, expected.length, notes.join("\n"));
  expected.forEach((pattern, index) => assert.match(notes[index], pattern));
  // The same navbar on every page is no problem.
  const same = readSitePlan({ pages: [{ name: "Home", path: "/", sections: [navbar] }, { name: "B", path: "/b", sections: [navbar, { type: "faq" }] }] });
  assert.deepEqual(same.notes, []);
});

test("a site plan is refused when nothing can be used, and sections are described for sites", async () => {
  const empty = await createPageLink({ pages: [{ name: "Home", path: "/", sections: [{ type: "nope" }] }] }, "https://example.com");
  assert.equal(empty.status, 400);
  assert.match(empty.body.notes[0], /"nope" is not a section/);
  assert.equal((await createPageLink({ pages: "x" }, "https://example.com")).status, 400);
  // Old plans with sections still give a single page.
  const single = await createPageLink({ sections: [{ type: "hero-section" }] }, "https://example.com");
  assert.equal(single.status, 200);
  assert.match(single.body.link, /page=1\./);
  assert.equal(single.body.pages, undefined);

  const described = pageSections();
  assert.equal(described.format, 1);
  assert.equal(described.maxPages, 10);
  assert.ok(described.rules.some((rule) => rule.includes("shares one navbar")));
});

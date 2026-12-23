/**
 * The page builder's model: share links, cleaning what a link carries, the page's headings
 * and ids, the generated page.tsx, and the StackBlitz project, which must be exactly the app
 * `blox create --page` makes.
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
import { BLOCK_TYPES, blockSpec, FEATURE_ICONS } from "../lib/page-builder/blocks.ts";
import {
  arrange,
  cleanPage,
  decodePage,
  DEFAULT_PAGE,
  encodePage,
  pageBlocks,
  pageChecks,
  pageCode,
  PAGE_PRESETS,
  resolvePage,
  safeHref,
  sectionValues,
  updateSection,
} from "../lib/page-builder/page.ts";
import { pageProject } from "../lib/page-builder/project.ts";
import { templateFiles } from "../lib/templates.ts";
import { parseTheme, themeCss, themeQuery } from "../lib/theme.ts";

const run = promisify(execFile);
const bin = join(process.cwd(), "../../packages/cli/bin/blox.mjs");
const registry = join(process.cwd(), "public/r");
const readItem = (name) => JSON.parse(readFileSync(join(registry, `${name}.json`), "utf8"));

const page = (...sections) => ({ sections: sections.map((section) => (typeof section === "string" ? { type: section, props: {} } : section)) });

test("every block's defaults are valid settings", () => {
  for (const type of BLOCK_TYPES) {
    const cleaned = cleanPage({ sections: [{ type, props: blockSpec(type).defaults }] });
    assert.deepEqual(cleaned.sections, [{ type, props: {} }], type);
  }
});

test("every ready-made page is clean and has a main heading", () => {
  assert.ok(PAGE_PRESETS.length > 1);
  assert.equal(DEFAULT_PAGE, PAGE_PRESETS[0].page);
  for (const preset of PAGE_PRESETS) {
    assert.deepEqual(cleanPage(preset.page), preset.page, preset.name);
    if (preset.page.sections.length) assert.deepEqual(pageChecks(preset.page), [], preset.name);
  }
});

test("a page survives its share link", async () => {
  for (const preset of PAGE_PRESETS) {
    const value = await encodePage(preset.page);
    assert.match(value, /^1\.[\w-]+$/);
    assert.deepEqual(await decodePage(value), preset.page, preset.name);
  }
  const edited = page("navbar", updateSection({ type: "hero-section", props: {} }, "title", 'Ship "faster" & <safer>'), "footer");
  assert.deepEqual(await decodePage(await encodePage(edited)), edited);
});

test("a broken or hostile link reads as nothing, or as only its valid parts", async () => {
  for (const value of ["", "1.", "2.abc", "1.not-deflate", "1.!!!!", `1.${"a".repeat(50_000)}`]) {
    assert.equal(await decodePage(value), null, value);
  }
  const messy = cleanPage({
    sections: [
      { type: "footer" },
      { type: "nope" },
      { type: "__proto__" },
      { type: "hero-section", props: { title: 42, description: "Fine", unknown: "x", primaryHref: "javascript:alert(1)", secondaryHref: " JavaScript:alert(1)" } },
      { type: "navbar" },
      { type: "navbar", props: { brand: "Second" } },
      { type: "faq", props: { items: "not a list" } },
      null,
    ],
  });
  assert.deepEqual(
    messy.sections.map((section) => section.type),
    ["navbar", "hero-section", "faq", "footer"],
  );
  const hero = messy.sections[1];
  assert.equal(hero.props.title, undefined);
  assert.equal(hero.props.description, "Fine");
  assert.equal(hero.props.unknown, undefined);
  assert.equal(/javascript:/i.test(JSON.stringify(hero)), false);
  assert.deepEqual(messy.sections[2].props, {});
  assert.equal(cleanPage({ sections: Array.from({ length: 40 }, () => ({ type: "faq" })) }).sections.length, 24);
});

test("a header stays first and a footer last", () => {
  const sorted = arrange(page("footer", "faq", "navbar", "cta"));
  assert.deepEqual(
    sorted.sections.map((section) => section.type),
    ["navbar", "faq", "cta", "footer"],
  );
});

test("a page has one h1 and unique section ids", () => {
  const resolved = resolvePage(page("navbar", "pricing", "hero-section", "faq", "faq", { type: "contact", props: { id: "faq" } }, "blog-posts"));
  const levels = resolved.filter((section) => section.values.headingLevel).map((section) => [section.type, section.values.headingLevel]);
  assert.deepEqual(levels, [
    ["pricing", "h1"],
    ["hero-section", "h2"],
    ["contact", "h2"],
    ["blog-posts", "h2"],
  ]);
  // Props are written only where they differ from the block's own default.
  assert.equal(resolved[1].props.headingLevel, undefined);
  assert.equal(resolved[2].props.headingLevel, "h2");
  assert.equal(resolved[6].props.headingLevel, undefined);
  assert.deepEqual(
    resolved.filter((section) => section.values.id).map((section) => section.values.id),
    ["pricing", "faq", "faq-2", "faq-3", "blog"],
  );
  assert.equal(resolved[3].props.id, undefined);
  assert.equal(resolved[4].props.id, "faq-2");
  assert.equal(resolved[5].props.id, "faq-3");
});

test("links that could run code never reach the page", () => {
  for (const href of ["javascript:alert(1)", " JAVASCRIPT:x", "java\tscript:x", "data:text/html,x", "vbscript:x"]) {
    assert.equal(safeHref(href), false, href);
  }
  for (const href of ["#pricing", "/docs", "./a", "https://example.com", "http://a.b", "mailto:a@b.c", "tel:+1", "?q=1", ""]) {
    assert.equal(safeHref(href), true, href);
  }
  // Typed in the builder rather than read from a link: shown and exported as "#".
  const typed = updateSection({ type: "hero-section", props: {} }, "primaryHref", "javascript:alert(1)");
  assert.equal(resolvePage(page(typed))[0].values.primaryHref, "#");
  assert.doesNotMatch(pageCode(page(typed)), /javascript/i);
});

test("lists of text lose empty and repeated entries before they render", () => {
  const plans = sectionValues({ type: "pricing", props: {} }).plans;
  plans[0] = { ...plans[0], features: [" A ", "", "A", "B"] };
  const [resolved] = resolvePage(page({ type: "pricing", props: { plans } }));
  assert.deepEqual(resolved.values.plans[0].features, ["A", "B"]);
  assert.deepEqual(resolved.props.plans[0].features, ["A", "B"]);
});

test("the page code imports what it uses and writes only changed props", () => {
  const code = pageCode(
    page(
      "navbar",
      updateSection({ type: "hero-section", props: {} }, "title", 'Say "hi" & {more}'),
      updateSection({ type: "features", props: {} }, "features", [{ icon: "home", title: "Home", description: "A place." }]),
      updateSection({ type: "bento-grid", props: {} }, "items", [{ title: "Tile", description: "Text.", visual: "chart", span: 2 }]),
      "faq",
      "faq",
      "pricing",
      "footer",
    ),
  );
  assert.match(code, /^import \{ BentoGridBlock, bentoVisuals \} from "@\/components\/blocks\/bento-grid";$/m);
  assert.match(code, /^import \{ HomeIcon \} from "@\/lib\/icons";$/m);
  assert.match(code, /^export default function Page\(\) \{$/m);
  assert.match(code, /title=\{'Say "hi" & \{more\}'\}|title=\{"Say \\"hi\\" & \{more\}"\}/);
  assert.match(code, /icon: <HomeIcon \/>/);
  assert.match(code, /visual: bentoVisuals\.chart/);
  assert.match(code, /<FaqBlock id="faq-2" \/>/);
  assert.match(code, /onSelectPlan/);
  // Header, then the main landmark, then the footer.
  assert.ok(code.indexOf("<NavbarBlock") < code.indexOf("<main>"));
  assert.ok(code.indexOf("</main>") < code.indexOf("<FooterBlock"));
  assert.equal(new Set(code.match(/^import .+$/gm)).size, code.match(/^import .+$/gm).length);

  assert.match(pageCode(page()), /<main \/>/);
  assert.match(pageCode(page("faq"), { blocks: "~blocks", lib: "~lib" }), /from "~blocks\/faq"/);
});

test("every icon the builder offers exists", () => {
  const icons = readItem("icons").files[0].content;
  for (const [name, { component }] of Object.entries(FEATURE_ICONS)) {
    assert.match(icons, new RegExp(`export (function|const) ${component}\\b`), name);
  }
});

test("Open in StackBlitz gives the app blox create --page makes", async () => {
  const preset = PAGE_PRESETS[0].page;
  const theme = parseTheme(new URLSearchParams("hue=150&radius=1"));
  const query = themeQuery(theme);
  const css = themeCss(theme, { comment: `Blox UI theme: test/themes?${query}` });

  // Stands in for the site's /builder/code and /themes/css.
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    if (url.pathname === "/builder/code") {
      const built = await decodePage(url.searchParams.get("page") ?? "");
      const themeParams = themeQuery(parseTheme(url.searchParams));
      response.setHeader("Content-Type", "application/json");
      response.end(JSON.stringify({ blocks: pageBlocks(built), code: pageCode(built, { blocks: "~blocks", lib: "~lib" }), theme: themeParams }));
    } else if (url.pathname === "/themes/css") {
      response.setHeader("Content-Type", "text/css");
      response.end(css);
    } else {
      response.statusCode = 404;
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const scratch = await mkdtemp(join(tmpdir(), "blox-builder-"));
  try {
    const link = `http://127.0.0.1:${server.address().port}/builder?page=${await encodePage(preset)}&${query}`;
    await run(process.execPath, [bin, "create", "app", "--page", link, "--registry", registry, "--no-install"], { cwd: scratch });

    const app = join(scratch, "app");
    const list = (dir) =>
      readdirSync(dir).flatMap((entry) => {
        const path = join(dir, entry);
        return statSync(path).isDirectory() ? list(path) : [relative(app, path).split("\\").join("/")];
      });
    const created = Object.fromEntries(list(app).map((path) => [path, readFileSync(join(app, path), "utf8")]));
    const project = await pageProject(preset, { starter: templateFiles("starter"), load: async (name) => readItem(name), themeCss: css });

    assert.deepEqual(Object.keys(project).sort(), Object.keys(created).sort());
    for (const path of Object.keys(project)) {
      if (path === "blox.json") continue; // create records the registry it was given
      if (path === "package.json") {
        assert.deepEqual({ ...JSON.parse(project[path]), name: "app" }, JSON.parse(created[path]), path);
        continue;
      }
      assert.equal(project[path], created[path], path);
    }
    assert.match(created["app/globals.css"], /@import "\.\.\/styles\/blox-theme\.css";/);
  } finally {
    server.close();
    await rm(scratch, { recursive: true, force: true });
  }
});

test("values in order keep their repeats and empty places through a link", async () => {
  const rows = [{ feature: "Fast", values: ["yes", "no", "no"] }, { feature: "Price", values: ["$5", "", "$9"] }];
  const built = cleanPage({ sections: [{ type: "comparison", props: { columns: ["A", "B", "C"], rows } }] });
  assert.deepEqual(built.sections[0].props.rows, rows);
  assert.deepEqual((await decodePage(await encodePage(built))).sections[0].props.rows, rows);
  assert.deepEqual(resolvePage(built)[0].values.rows, rows);
  // Other text lists still drop repeats and empty entries.
  const tidy = resolvePage(cleanPage({ sections: [{ type: "comparison", props: { columns: ["A", "A", " ", "B"] } }] }))[0].values.columns;
  assert.deepEqual(tidy, ["A", "B"]);
  const code = pageCode(built);
  assert.match(code, /import \{ ComparisonBlock \} from "@\/components\/blocks\/comparison";/);
  assert.match(code, /values: \["yes", "no", "no"\]/);
});

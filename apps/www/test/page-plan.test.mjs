/**
 * Page plans from outside the builder (an AI assistant through the MCP server): they become the
 * same clean page a share link gives, and every change is explained.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { blockSpec } from "../lib/page-builder/blocks.ts";
import { createPageLink, pageSections, readPagePlan, readTheme } from "../lib/page-builder/check.ts";
import { decodePage, PAGE_PRESETS, sectionValues } from "../lib/page-builder/page.ts";
import { DEFAULT_THEME, THEME_PRESETS, themeQuery } from "../lib/theme.ts";

const origin = "https://example.test";
const linkPage = async (link) => decodePage(new URL(link).searchParams.get("page"));

test("a page the builder itself makes passes without a single note", () => {
  for (const preset of PAGE_PRESETS) {
    // With every setting written out, as a careful writer would.
    const full = { sections: preset.page.sections.map((section) => ({ type: section.type, props: sectionValues(section) })) };
    const { page, notes } = readPagePlan(full);
    assert.deepEqual(notes, [], preset.name);
    assert.deepEqual(page, preset.page, preset.name);
  }
});

test("the link holds the cleaned page, and nothing unsafe", async () => {
  const { status, body } = await createPageLink(
    {
      sections: [
        { type: "hero-section", props: { title: "Hi", primaryHref: "javascript:alert(1)" } },
        { type: "faq", props: { items: [{ question: "Q?", answer: "A." }] } },
      ],
    },
    origin,
  );
  assert.equal(status, 200);
  assert.ok(body.link.startsWith(`${origin}/builder?page=1.`));
  const page = await linkPage(body.link);
  assert.deepEqual(page.sections[0].props, { title: "Hi" });
  assert.deepEqual(page.sections[1].props.items, [{ question: "Q?", answer: "A." }]);
  assert.doesNotMatch(JSON.stringify(page), /javascript/i);
  assert.deepEqual(body.blocks, ["block-hero-section", "block-faq"]);
  assert.match(body.code, /export default function Page\(\)/);
  assert.deepEqual(body.sections, [
    { type: "hero-section", title: "Hero" },
    { type: "faq", title: "FAQ" },
  ]);
});

test("every change is explained", () => {
  const { notes } = readPagePlan({
    sections: [
      "not a section",
      { type: "carousel" },
      { type: "hero-section", props: { title: 5, headingLevel: "h2", extra: 1, eyebrow: "y".repeat(80) } },
      { type: "pricing", props: { plans: [{ name: "Solo", monthly: -1, yearly: 1e9, features: ["A", 2] }, "x"] } },
      { type: "stats", props: { stats: [] } },
      { type: "blog-posts", props: { posts: [{ title: "T", date: "March 1st", author: { name: "A", twitter: "@a" } }] } },
      { type: "footer" },
      { type: "faq" },
      { type: "navbar" },
      { type: "navbar" },
      { type: "contact", props: "nope" },
    ],
  });
  const expectNote = (pattern) => assert.ok(notes.some((note) => pattern.test(note)), `no note matching ${pattern}:\n${notes.join("\n")}`);
  expectNote(/^Section 1 was left out: each section is an object/);
  expectNote(/^Section 2 was left out: "carousel" is not a section/);
  expectNote(/Section 3 \(hero-section\): "title" was 5, which it can't use: it takes text/);
  expectNote(/"headingLevel", "extra" are not settings here.*Heading levels are set for you/);
  expectNote(/"eyebrow" is 80 characters, so it was cut to 60/);
  expectNote(/"plans"\[0\]: "monthly" was -1; it takes a number from 0 to 100000, so it became 0/);
  expectNote(/"plans"\[0\]: "yearly" was 1000000000; .* so it became 100000/);
  expectNote(/"plans"\[0\]: "features" can only hold text/);
  expectNote(/"plans"\[0\] has no "description"/);
  expectNote(/"plans"\[1\] was left out: each entry is an object/);
  expectNote(/Section 5 \(stats\): "stats" needs at least 1 entry/);
  expectNote(/"posts"\[0\]: "date" was "March 1st".*"2026-03-14"/);
  expectNote(/"author\.twitter" is not a setting here/);
  expectNote(/A page has one navbar; only the first was kept/);
  expectNote(/The navbar was moved to the top/);
  expectNote(/The footer was moved to the bottom/);
  expectNote(/Section 11 \(contact\): "props" must be an object/);
  // On/off settings left out are simply off, not something to fix.
  assert.ok(!notes.some((note) => /has no [^.]*"popular"/.test(note)));
});

test("list entries with settings left out are filled in, never half-empty", () => {
  const { page } = readPagePlan({ sections: [{ type: "features", props: { features: [{ title: "Fast" }] } }] });
  const [feature] = page.sections[0].props.features;
  const spec = blockSpec("features").fields.find((field) => field.key === "features");
  assert.deepEqual(feature, { ...spec.newItem, title: "Fast" });
});

test("settings left at the example content are listed", async () => {
  const { body } = await createPageLink({ sections: [{ type: "faq", props: { title: "Questions" } }] }, origin);
  assert.deepEqual(body.exampleContent, [{ section: 1, type: "faq", keys: ["description", "items", "contactLabel"] }]);
  // A turned-off button's label is not shown, so it is not example content.
  const hero = await createPageLink({ sections: [{ type: "hero-section", props: { secondaryHref: null } }] }, origin);
  assert.ok(!hero.body.exampleContent[0].keys.includes("secondaryLabel"));
  const shown = await createPageLink({ sections: [{ type: "hero-section" }] }, origin);
  assert.ok(shown.body.exampleContent[0].keys.includes("secondaryLabel"));
  const preset = PAGE_PRESETS.find((item) => item.name === "Blank");
  assert.equal(preset.page.sections.length, 0);
});

test("a plan with nothing usable, or too big for a link, is refused", async () => {
  const empty = await createPageLink({ sections: [{ type: "carousel" }] }, origin);
  assert.equal(empty.status, 400);
  assert.match(empty.body.error, /no sections it can use/);
  assert.match(empty.body.notes[0], /"carousel" is not a section/);
  assert.equal((await createPageLink("nope", origin)).status, 400);
  assert.equal((await createPageLink({ sections: "nope" }, origin)).status, 400);
});

test("a theme can be a name, a brand colour, a theme builder link or its query", () => {
  const forest = THEME_PRESETS.find((preset) => preset.name !== "Default");
  assert.deepEqual(readTheme(forest.name.toUpperCase()).theme, forest.theme);
  assert.equal(readTheme("#16a34a").theme.hue > 120 && readTheme("#16a34a").theme.hue < 170, true);
  assert.deepEqual(readTheme("16a34a").theme, readTheme("#16a34a").theme);
  assert.equal(themeQuery(readTheme("https://bloxui-kit.vercel.app/themes?hue=150&gray=stone").theme), "hue=150&gray=stone");
  assert.equal(themeQuery(readTheme("hue=150").theme), "hue=150");
  assert.deepEqual(readTheme(undefined), { theme: null });
  for (const bad of ["neon", "https://example.com/other?hue=1", "#zzzzzz", 42, "javascript:alert(1)"]) {
    const result = readTheme(bad);
    assert.equal(result.theme, null, String(bad));
    assert.match(result.note, /wasn't used/);
  }
  assert.equal(readTheme("Default").theme.hue, DEFAULT_THEME.hue);
});

test("the sections description is plain JSON a writer can use", () => {
  const data = pageSections();
  assert.equal(data.format, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(data)), data, "no functions or other non-JSON values");
  const hero = data.sections.find((section) => section.type === "hero-section");
  assert.equal(hero.role, "section");
  assert.deepEqual(hero.fields.find((field) => field.key === "title"), { key: "title", kind: "text", label: "Headline", maxLength: 120, multiline: true });
  const features = data.sections.find((section) => section.type === "features").fields.find((field) => field.key === "features");
  assert.ok(features.fields.find((field) => field.key === "icon").options.includes("zap"));
  assert.ok(data.themes.includes("Default"));
});

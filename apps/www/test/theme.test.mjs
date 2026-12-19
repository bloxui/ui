/**
 * The theme builder's generator, checked against the real theme in packages/ui.
 * Node runs the TypeScript module directly (type stripping, Node 22.18+).
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import {
  brandTokens,
  contrastChecks,
  contrastRatio,
  DEFAULT_THEME,
  grayTokens,
  parseTheme,
  shadowTokens,
  themeCss,
  themeQuery,
  themeTokens,
} from "../lib/theme.ts";

const css = readFileSync(new URL("../../../packages/ui/src/styles/blox.css", import.meta.url), "utf8").replace(/\r\n/g, "\n");

/** Variables declared in the first `selector { … }` block of blox.css, with whitespace collapsed. */
function declared(selector) {
  const start = css.indexOf(`\n${selector} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  const tokens = {};
  for (const match of body.matchAll(/(--bx-[\w-]+):\s*([^;]+);/g)) tokens[match[1]] = match[2].replace(/\s+/g, " ").trim();
  return tokens;
}

const shipped = { light: declared(":root"), dark: declared(".dark") };

function assertShipped(tokens, mode) {
  for (const [name, value] of Object.entries(tokens)) assert.equal(value, shipped[mode][name], `${mode} ${name}`);
}

describe("default theme equals blox.css", () => {
  for (const mode of ["light", "dark"]) {
    test(`brand, gray and shadow in ${mode} mode`, () => {
      assertShipped(brandTokens(DEFAULT_THEME.hue, DEFAULT_THEME.chroma)[mode], mode);
      assertShipped(grayTokens(DEFAULT_THEME)[mode], mode);
      assertShipped(shadowTokens(DEFAULT_THEME)[mode], mode);
    });
  }

  test("radius", () => {
    assert.equal(themeTokens(DEFAULT_THEME).light["--bx-radius"], shipped.light["--bx-radius"]);
  });

  test("every gray role in blox.css is generated", () => {
    const generated = Object.keys(grayTokens(DEFAULT_THEME).light);
    const grays = Object.keys(shipped.light).filter((name) => /^--bx-(bg|fg|surface|sunken|muted|border|neutral)/.test(name));
    assert.deepEqual(generated.sort(), grays.sort());
  });
});

describe("themeTokens", () => {
  test("default theme sets only brand and radius", () => {
    const { light, dark } = themeTokens(DEFAULT_THEME);
    assert.deepEqual(Object.keys(light), ["--bx-brand", "--bx-brand-hover", "--bx-brand-fg", "--bx-brand-soft", "--bx-brand-text", "--bx-radius"]);
    assert.equal(Object.keys(dark).length, 5);
  });

  test("every colour set for light is also set for dark", () => {
    const themes = [
      { ...DEFAULT_THEME, gray: "stone", shadow: "strong", font: "serif" },
      { ...DEFAULT_THEME, gray: "neutral", shadow: "none" },
      { ...DEFAULT_THEME, gray: "brand", hue: 150 },
    ];
    for (const theme of themes) {
      const { light, dark } = themeTokens(theme);
      const colours = Object.keys(light).filter((name) => name !== "--bx-radius" && name !== "--font-sans");
      assert.deepEqual(colours.sort(), Object.keys(dark).sort(), JSON.stringify(theme));
    }
  });

  test("neutral gray has no chroma, brand gray takes the brand hue", () => {
    assert.equal(grayTokens({ ...DEFAULT_THEME, gray: "neutral" }).light["--bx-fg"], "oklch(0.21 0 0)");
    assert.equal(grayTokens({ ...DEFAULT_THEME, gray: "brand", hue: 150 }).light["--bx-fg"], "oklch(0.21 0.02 150)");
    assert.match(shadowTokens({ ...DEFAULT_THEME, gray: "neutral" }).light["--bx-shadow-raised"], /oklch\(0\.2 0 0 \/ 0\.06\)/);
  });

  test("font sets --font-sans, which Tailwind's font-sans and the page font read", () => {
    assert.match(themeTokens({ ...DEFAULT_THEME, font: "mono" }).light["--font-sans"], /^ui-monospace/);
    assert.equal(themeTokens(DEFAULT_THEME).light["--font-sans"], undefined);
  });
});

describe("themeCss", () => {
  test("writes :root and .dark blocks with an optional comment", () => {
    const out = themeCss(DEFAULT_THEME, { comment: "Blox UI theme" });
    assert.match(out, /^\/\* Blox UI theme \*\/\n:root \{\n  --bx-brand: oklch\(0\.55 0\.22 275\);/);
    assert.match(out, /\n\n\.dark \{\n  --bx-brand: oklch\(0\.68 0\.19 275\);/);
  });

  test("custom selectors", () => {
    assert.match(themeCss(DEFAULT_THEME, { light: ":root", dark: ":root.dark" }), /^:root\.dark \{/m);
  });
});

describe("share links", () => {
  test("default theme has an empty query, and values round-trip", () => {
    assert.equal(themeQuery(DEFAULT_THEME), "");
    const theme = { hue: 150, chroma: 0.17, gray: "stone", radius: 0.25, font: "rounded", shadow: "subtle" };
    assert.equal(themeQuery(theme), "hue=150&strength=0.17&gray=stone&radius=0.25&font=rounded&shadow=subtle");
    assert.deepEqual(parseTheme(new URLSearchParams(themeQuery(theme))), theme);
  });

  test("bad values fall back or are clamped to the slider's range and step", () => {
    const theme = parseTheme(new URLSearchParams("hue=abc&strength=9&gray=purple&radius=0.3&font=__proto__&shadow=toString"));
    assert.deepEqual(theme, { ...DEFAULT_THEME, chroma: 0.26, radius: 0.25 });
    assert.equal(parseTheme(new URLSearchParams("hue=360")).hue, 0);
    assert.equal(parseTheme(new URLSearchParams("hue=-20")).hue, 0);
    assert.equal(parseTheme(new URLSearchParams("hue=")).hue, DEFAULT_THEME.hue);
  });
});

describe("contrast", () => {
  test("matches known WCAG ratios", () => {
    assert.equal(Number(contrastRatio("oklch(1 0 0)", "oklch(0 0 0)").toFixed(1)), 21);
    assert.equal(Number(contrastRatio("oklch(1 0 0)", "oklch(1 0 0)").toFixed(2)), 1);
    // #767676 on white is the classic 4.54:1. A gray's OKLab lightness is the cube root of its
    // linear luminance (0.18116), so #767676 is oklch(0.5658 0 0).
    assert.equal(Number(contrastRatio("oklch(0.5658 0 0)", "oklch(1 0 0)").toFixed(2)), 4.54);
  });

  test("the default theme passes AA for every brand text pair", () => {
    const checks = contrastChecks(DEFAULT_THEME);
    assert.equal(checks.length, 6);
    for (const check of checks) assert.ok(check.passes, `${check.mode} ${check.label}: ${check.ratio.toFixed(2)}`);
  });

  test("out-of-gamut colours are mapped, not clipped to nonsense", () => {
    const ratio = contrastRatio("oklch(1 0 0)", "oklch(0.55 0.26 150)");
    assert.ok(ratio > 1 && ratio < 21);
  });
});

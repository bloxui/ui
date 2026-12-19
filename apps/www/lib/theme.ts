/**
 * The theme builder's model: a handful of choices that expand into Blox UI's CSS variables.
 * Used by the /themes page, the /themes/css endpoint the CLI reads, and nowhere else, so the
 * page and the CLI always produce the same CSS. With the default choices every value equals
 * the one in packages/ui/src/styles/blox.css.
 */

export const GRAYS = {
  slate: { label: "Slate", hint: "Cool blue gray", hue: 270, tint: 1 },
  neutral: { label: "Neutral", hint: "Pure gray", hue: 0, tint: 0 },
  stone: { label: "Stone", hint: "Warm gray", hue: 70, tint: 0.8 },
  brand: { label: "Brand", hint: "Gray tinted with your colour", hue: null, tint: 1 },
} as const;

export const FONTS = {
  system: { label: "System", stack: null },
  geometric: { label: "Geometric", stack: 'Avenir, Montserrat, Corbel, "URW Gothic", source-sans-pro, sans-serif' },
  rounded: {
    label: "Rounded",
    stack: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", Quicksand, Comfortaa, Manjari, "Arial Rounded MT", Calibri, source-sans-pro, sans-serif',
  },
  serif: { label: "Serif", stack: 'ui-serif, Charter, "Bitstream Charter", "Sitka Text", Cambria, Georgia, serif' },
  mono: { label: "Mono", stack: 'ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, "DejaVu Sans Mono", monospace' },
} as const;

export const SHADOWS = {
  none: { label: "None" },
  subtle: { label: "Subtle" },
  default: { label: "Default" },
  strong: { label: "Strong" },
} as const;

export type GrayName = keyof typeof GRAYS;
export type FontName = keyof typeof FONTS;
export type ShadowName = keyof typeof SHADOWS;

export interface Theme {
  /** Brand hue, 0–360. */
  hue: number;
  /** Brand colour strength (OKLCH chroma), 0.04–0.26. */
  chroma: number;
  gray: GrayName;
  /** Corner radius in rem, 0–1.25. */
  radius: number;
  font: FontName;
  shadow: ShadowName;
}

export const DEFAULT_THEME: Theme = { hue: 275, chroma: 0.22, gray: "slate", radius: 0.625, font: "system", shadow: "default" };

export const LIMITS = {
  hue: { min: 0, max: 360, step: 1 },
  chroma: { min: 0.04, max: 0.26, step: 0.01 },
  radius: { min: 0, max: 1.25, step: 0.125 },
} as const;

export const BRAND_PRESETS = [
  { name: "Indigo", hue: 275, chroma: 0.22 },
  { name: "Blue", hue: 250, chroma: 0.2 },
  { name: "Sky", hue: 230, chroma: 0.15 },
  { name: "Teal", hue: 185, chroma: 0.13 },
  { name: "Green", hue: 150, chroma: 0.17 },
  { name: "Amber", hue: 65, chroma: 0.17 },
  { name: "Orange", hue: 45, chroma: 0.19 },
  { name: "Rose", hue: 10, chroma: 0.21 },
  { name: "Pink", hue: 350, chroma: 0.2 },
  { name: "Violet", hue: 300, chroma: 0.22 },
] as const;

// --- Values ---------------------------------------------------------------------------------

/** Chroma steps of 0.005 keep the CSS short and land exactly on the default theme's values. */
const roundChroma = (value: number) => Number((Math.round(value / 0.005) * 0.005).toFixed(3));
const roundTint = (value: number) => Number(value.toFixed(3));
const oklch = (l: number, c: number, h: number) => (c === 0 ? `oklch(${l} 0 0)` : `oklch(${l} ${c} ${h})`);

type Tokens = Record<string, string>;

/** The five brand roles, for one hue and strength, in both modes. */
export function brandTokens(hue: number, chroma: number): { light: Tokens; dark: Tokens } {
  const c = (factor: number) => roundChroma(chroma * factor);
  return {
    light: {
      "--bx-brand": oklch(0.55, c(1), hue),
      "--bx-brand-hover": oklch(0.49, c(1), hue),
      "--bx-brand-fg": "oklch(1 0 0)",
      "--bx-brand-soft": oklch(0.95, c(0.16), hue),
      "--bx-brand-text": oklch(0.45, c(0.9), hue),
    },
    dark: {
      "--bx-brand": oklch(0.68, c(0.86), hue),
      "--bx-brand-hover": oklch(0.74, c(0.77), hue),
      "--bx-brand-fg": oklch(0.15, 0.03, hue),
      "--bx-brand-soft": oklch(0.3, c(0.36), hue),
      "--bx-brand-text": oklch(0.82, c(0.55), hue),
    },
  };
}

/** Lightness and chroma of the gray roles in blox.css, which uses hue 270 for all of them. */
const GRAY_STEPS: Record<"light" | "dark", Record<string, [number, number]>> = {
  light: {
    "--bx-bg": [0.99, 0.003],
    "--bx-fg": [0.21, 0.02],
    "--bx-surface": [1, 0],
    "--bx-sunken": [0.97, 0.005],
    "--bx-muted": [0.5, 0.02],
    "--bx-border": [0.91, 0.008],
    "--bx-border-strong": [0.82, 0.012],
    "--bx-neutral": [0.25, 0.02],
    "--bx-neutral-hover": [0.34, 0.02],
    "--bx-neutral-fg": [0.99, 0],
    "--bx-neutral-soft": [0.95, 0.005],
    "--bx-neutral-text": [0.3, 0.02],
  },
  dark: {
    "--bx-bg": [0.16, 0.015],
    "--bx-fg": [0.96, 0.005],
    "--bx-surface": [0.2, 0.017],
    "--bx-sunken": [0.13, 0.015],
    "--bx-muted": [0.7, 0.02],
    "--bx-border": [0.3, 0.02],
    "--bx-border-strong": [0.4, 0.02],
    "--bx-neutral": [0.93, 0.005],
    "--bx-neutral-hover": [1, 0],
    "--bx-neutral-fg": [0.18, 0.015],
    "--bx-neutral-soft": [0.27, 0.017],
    "--bx-neutral-text": [0.92, 0.005],
  },
};

function grayHue(theme: Theme) {
  const gray = GRAYS[theme.gray];
  return { hue: gray.hue ?? theme.hue, tint: gray.tint };
}

/** Surfaces, text, borders and the neutral tone, in both modes. */
export function grayTokens(theme: Theme): { light: Tokens; dark: Tokens } {
  const { hue, tint } = grayHue(theme);
  const build = (steps: Record<string, [number, number]>) =>
    Object.fromEntries(Object.entries(steps).map(([name, [l, c]]) => [name, oklch(l, roundTint(c * tint), hue)]));
  return { light: build(GRAY_STEPS.light), dark: build(GRAY_STEPS.dark) };
}

/** --bx-shadow-raised in both modes. The light shadow takes the gray's tint. */
export function shadowTokens(theme: Theme): { light: Tokens; dark: Tokens } {
  const { hue, tint } = grayHue(theme);
  const inkChroma = roundTint(0.02 * tint);
  const ink = (alpha: number) => (inkChroma === 0 ? `oklch(0.2 0 0 / ${alpha})` : `oklch(0.2 ${inkChroma} ${hue} / ${alpha})`);
  const black = (alpha: number) => `oklch(0 0 0 / ${alpha})`;
  const shadows: Record<ShadowName, [string, string]> = {
    none: ["none", "none"],
    subtle: [`0 1px 2px ${ink(0.04)}, 0 4px 12px -4px ${ink(0.08)}`, `0 1px 2px ${black(0.3)}, 0 6px 16px -6px ${black(0.45)}`],
    default: [`0 1px 2px ${ink(0.06)}, 0 6px 20px -6px ${ink(0.14)}`, `0 1px 2px ${black(0.4)}, 0 8px 24px -8px ${black(0.6)}`],
    strong: [`0 2px 4px ${ink(0.08)}, 0 12px 32px -8px ${ink(0.22)}`, `0 2px 4px ${black(0.5)}, 0 14px 36px -10px ${black(0.7)}`],
  };
  const [light, dark] = shadows[theme.shadow];
  return { light: { "--bx-shadow-raised": light }, dark: { "--bx-shadow-raised": dark } };
}

const sameGray = (theme: Theme) => theme.gray === DEFAULT_THEME.gray;

/**
 * The variables a theme sets. Brand and radius are always included; gray, shadow and font
 * only when they differ from the default theme, so the CSS stays as short as it can be.
 * Every colour set for light mode is set for dark mode too, so no light value can leak into
 * dark mode through the cascade.
 */
export function themeTokens(theme: Theme): { light: Tokens; dark: Tokens } {
  const brand = brandTokens(theme.hue, theme.chroma);
  const light: Tokens = { ...brand.light };
  const dark: Tokens = { ...brand.dark };
  if (!sameGray(theme)) {
    const gray = grayTokens(theme);
    Object.assign(light, gray.light);
    Object.assign(dark, gray.dark);
  }
  // Shadow tint follows the gray, so a new gray changes the light shadow even at "default".
  if (theme.shadow !== DEFAULT_THEME.shadow || !sameGray(theme)) {
    const shadow = shadowTokens(theme);
    Object.assign(light, shadow.light);
    Object.assign(dark, shadow.dark);
  }
  light["--bx-radius"] = `${theme.radius}rem`;
  const font = FONTS[theme.font].stack;
  if (font) light["--font-sans"] = font;
  return { light, dark };
}

const block = (selector: string, tokens: Tokens) =>
  `${selector} {\n${Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}`;

/**
 * The theme as CSS to put after the Blox UI theme import. `selectors` lets the builder apply it
 * to its own page, where ":root.dark" must outrank the site's ".dark".
 */
export function themeCss(theme: Theme, { light = ":root", dark = ".dark", comment }: { light?: string; dark?: string; comment?: string } = {}) {
  const tokens = themeTokens(theme);
  const head = comment ? `/* ${comment} */\n` : "";
  return `${head}${block(light, tokens.light)}\n\n${block(dark, tokens.dark)}\n`;
}

// --- Share links ----------------------------------------------------------------------------

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const snap = (value: number, step: number) => Number((Math.round(value / step) * step).toFixed(3));

function readNumber(value: string | null, limits: { min: number; max: number; step: number }, fallback: number) {
  if (value === null || value.trim() === "") return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? snap(clamp(number, limits.min, limits.max), limits.step) : fallback;
}

function readChoice<T extends string>(value: string | null, choices: Record<T, unknown>, fallback: T): T {
  return value !== null && Object.hasOwn(choices, value) ? (value as T) : fallback;
}

/** Reads a theme from a share link's query. Missing or invalid values fall back to the default. */
export function parseTheme(params: URLSearchParams): Theme {
  return {
    hue: readNumber(params.get("hue"), LIMITS.hue, DEFAULT_THEME.hue) % 360,
    chroma: readNumber(params.get("strength"), LIMITS.chroma, DEFAULT_THEME.chroma),
    gray: readChoice(params.get("gray"), GRAYS, DEFAULT_THEME.gray),
    radius: readNumber(params.get("radius"), LIMITS.radius, DEFAULT_THEME.radius),
    font: readChoice(params.get("font"), FONTS, DEFAULT_THEME.font),
    shadow: readChoice(params.get("shadow"), SHADOWS, DEFAULT_THEME.shadow),
  };
}

/** The query for a share link, leaving out values that equal the default. */
export function themeQuery(theme: Theme): string {
  const params = new URLSearchParams();
  if (theme.hue !== DEFAULT_THEME.hue) params.set("hue", String(theme.hue));
  if (theme.chroma !== DEFAULT_THEME.chroma) params.set("strength", String(theme.chroma));
  if (theme.gray !== DEFAULT_THEME.gray) params.set("gray", theme.gray);
  if (theme.radius !== DEFAULT_THEME.radius) params.set("radius", String(theme.radius));
  if (theme.font !== DEFAULT_THEME.font) params.set("font", theme.font);
  if (theme.shadow !== DEFAULT_THEME.shadow) params.set("shadow", theme.shadow);
  return params.toString();
}

export const sameTheme = (a: Theme, b: Theme) => themeQuery(a) === themeQuery(b);

// --- Contrast -------------------------------------------------------------------------------

/** Parses "oklch(L C H)" as written by this module. */
function parseOklch(value: string): [number, number, number] {
  const match = value.match(/oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/);
  if (!match) throw new Error(`Not an oklch colour: ${value}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function oklchToLinearSrgb(l: number, c: number, h: number): [number, number, number] {
  const radians = (h * Math.PI) / 180;
  const a = c * Math.cos(radians);
  const b = c * Math.sin(radians);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const inGamut = (rgb: number[]) => rgb.every((channel) => channel >= -1e-4 && channel <= 1 + 1e-4);

/**
 * WCAG relative luminance of an OKLCH colour as a screen shows it. Colours outside sRGB are
 * brought in by lowering chroma at the same lightness and hue, as browsers do.
 */
export function luminance(value: string) {
  const [l, c, h] = parseOklch(value);
  let rgb = oklchToLinearSrgb(l, c, h);
  if (!inGamut(rgb)) {
    let low = 0;
    let high = c;
    for (let step = 0; step < 24; step += 1) {
      const middle = (low + high) / 2;
      if (inGamut(oklchToLinearSrgb(l, middle, h))) low = middle;
      else high = middle;
    }
    rgb = oklchToLinearSrgb(l, low, h);
  }
  const [r, g, b] = rgb.map((channel) => clamp(channel, 0, 1)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

export interface ContrastCheck {
  label: string;
  mode: "light" | "dark";
  ratio: number;
  /** Meets WCAG AA for normal text (4.5:1). */
  passes: boolean;
}

/** The brand pairs that carry text: button labels, links and soft badges, in both modes. */
export function contrastChecks(theme: Theme): ContrastCheck[] {
  const brand = brandTokens(theme.hue, theme.chroma);
  const gray = grayTokens(theme);
  const pairs = [
    ["Button text", "--bx-brand-fg", "--bx-brand"],
    ["Link text", "--bx-brand-text", "--bx-bg"],
    ["Soft badge", "--bx-brand-text", "--bx-brand-soft"],
  ] as const;
  return (["light", "dark"] as const).flatMap((mode) => {
    const tokens: Tokens = { ...gray[mode], ...brand[mode] };
    return pairs.map(([label, text, background]) => {
      const ratio = contrastRatio(tokens[text]!, tokens[background]!);
      return { label, mode, ratio, passes: ratio >= 4.5 };
    });
  });
}

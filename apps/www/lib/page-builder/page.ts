/**
 * A page made in the page builder: its sections in order, each with the settings changed from
 * the block's defaults. Turns into a share link, into the props the preview renders, and into
 * the page.tsx the builder, the /builder/code endpoint and the CLI hand out.
 *
 * No React here, so it runs in the endpoint and in plain Node tests.
 */

import { BLOCK_TYPES, blockSpec, FEATURE_ICONS, isBlockType, type BlockType, type Field, type FieldValue, type Values } from "./blocks.ts";

export interface PageSection {
  type: BlockType;
  /** Only the settings that differ from the block's defaults. */
  props: Values;
}

export interface PageState {
  sections: PageSection[];
}

export const MAX_SECTIONS = 24;

// --- Values ---------------------------------------------------------------------------------

/** Reads a value by key; "author.name" reads a field of an object. */
export function getValue(values: Values, key: string): FieldValue | undefined {
  let current: FieldValue | undefined = values;
  for (const part of key.split(".")) {
    if (current === null || typeof current !== "object" || Array.isArray(current)) return undefined;
    current = (current as Values)[part];
  }
  return current;
}

/** Returns new values with one key set, or removed when `value` is undefined. */
export function setValue(values: Values, key: string, value: FieldValue | undefined): Values {
  const [head, ...rest] = key.split(".") as [string, ...string[]];
  const next = { ...values };
  if (rest.length === 0) {
    if (value === undefined) delete next[head];
    else next[head] = value;
    return next;
  }
  const child = next[head];
  const inner = setValue(child && typeof child === "object" && !Array.isArray(child) ? (child as Values) : {}, rest.join("."), value);
  if (Object.keys(inner).length === 0) delete next[head];
  else next[head] = inner;
  return next;
}

/** Deep equality for setting values. */
export function sameValue(a: FieldValue | undefined, b: FieldValue | undefined): boolean {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((item, index) => sameValue(item, b[index]));
  const keysA = Object.keys(a as Values);
  const keysB = Object.keys(b as Values);
  return keysA.length === keysB.length && keysA.every((key) => sameValue((a as Values)[key], (b as Values)[key]));
}

/** A section's settings: its changes on top of the block's defaults. */
export function sectionValues(section: PageSection): Values {
  return { ...blockSpec(section.type).defaults, ...section.props };
}

/** Sets one top-level setting of a section, keeping only what differs from the defaults. */
export function updateSection(section: PageSection, key: string, value: FieldValue): PageSection {
  const defaults = blockSpec(section.type).defaults;
  const props = { ...section.props };
  if (sameValue(value, defaults[key])) delete props[key];
  else props[key] = value;
  return { ...section, props };
}

// --- Checking values from a link ------------------------------------------------------------

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Whether a link is safe to put in a page: relative, or http, https, mailto or tel. Anything
 * else (javascript:, data:…) could run code when clicked.
 */
export function safeHref(value: string): boolean {
  const scheme = /^\s*([a-z][a-z\d+.-]*):/i.exec(value.replace(/[\u0000-\u001f]/g, ""))?.[1]?.toLowerCase();
  return scheme === undefined || ["http", "https", "mailto", "tel"].includes(scheme);
}

/**
 * A value for one field, cleaned up, or undefined when it can't be used. Share links come from
 * anywhere, so everything is checked: types, lengths, list sizes, allowed choices.
 */
export function cleanField(field: Field, value: unknown): FieldValue | undefined {
  switch (field.kind) {
    case "text":
      if (typeof value !== "string") return undefined;
      return value.slice(0, field.maxLength ?? 500);
    case "link":
      return typeof value === "string" && safeHref(value) ? value.slice(0, 500) : undefined;
    case "date":
      return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
    case "optionalLink":
      if (value === null) return null;
      return typeof value === "string" && safeHref(value) ? value.slice(0, 500) : undefined;
    case "number": {
      if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
      return Math.min(field.max, Math.max(field.min, Math.round(value * 100) / 100));
    }
    case "toggle":
      return typeof value === "boolean" ? value : undefined;
    case "select":
      return field.options.some((option) => option.value === value) ? (value as string | number) : undefined;
    case "strings": {
      if (!Array.isArray(value)) return undefined;
      const items = [...new Set(value.filter((item): item is string => typeof item === "string").map((item) => item.slice(0, 120)))];
      return items.slice(0, field.max);
    }
    case "list": {
      if (!Array.isArray(value)) return undefined;
      return value
        .filter(isPlainObject)
        .slice(0, field.max)
        // An entry with settings missing gets them from a new entry, so it never renders half-empty.
        .map((item) => cleanValues(field.fields, { ...field.newItem, ...item }));
    }
  }
}

/** Keeps the known fields of an object, each cleaned; optional fields left empty are dropped. */
function cleanValues(fields: Field[], input: Record<string, unknown>): Values {
  let values: Values = {};
  for (const field of fields) {
    const raw = getValue(input as Values, field.key);
    if (raw === undefined) continue;
    const value = cleanField(field, raw);
    if (value === undefined) continue;
    if ("optional" in field && field.optional && value === "") continue;
    values = setValue(values, field.key, value);
  }
  return values;
}

/** A page from anywhere (a link, a request), with anything that is not a valid section left out. */
export function cleanPage(input: unknown): PageState {
  const sections: PageSection[] = [];
  const list = isPlainObject(input) && Array.isArray(input.sections) ? input.sections : [];
  for (const entry of list.slice(0, MAX_SECTIONS)) {
    if (!isPlainObject(entry) || !isBlockType(entry.type)) continue;
    const spec = blockSpec(entry.type);
    const values = cleanValues(spec.fields, isPlainObject(entry.props) ? entry.props : {});
    const props: Values = {};
    for (const [key, value] of Object.entries(values)) {
      if (!sameValue(value, spec.defaults[key])) props[key] = value;
    }
    sections.push({ type: entry.type, props });
  }
  return arrange({ sections });
}

/**
 * Puts a header first and a footer last, keeping only the first of each, the order a page's
 * landmarks need.
 */
export function arrange(page: PageState): PageState {
  const header = page.sections.find((section) => blockSpec(section.type).role === "header");
  const footer = page.sections.find((section) => blockSpec(section.type).role === "footer");
  const middle = page.sections.filter((section) => blockSpec(section.type).role === "section");
  return { sections: [...(header ? [header] : []), ...middle, ...(footer ? [footer] : [])] };
}

// --- Share links ----------------------------------------------------------------------------

const FORMAT = "1";

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function fromBase64Url(text: string) {
  const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function transform(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const output = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(output).arrayBuffer());
}

/** The longest "page" parameter a link may have, after its format. */
export const MAX_LINK_DATA = 40_000;

/** JSON as the value of a link's "page" parameter: "<format>.<compressed JSON>", safe in a URL. */
export async function encodeData(format: string, data: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  return `${format}.${toBase64Url(await transform(bytes, new CompressionStream("deflate")))}`;
}

/** Reads what encodeData made. Returns null when the value is not one or is too big. */
export async function decodeData(value: string): Promise<{ format: string; data: unknown } | null> {
  const [format, data, ...rest] = value.split(".");
  if (!format || !data || rest.length || data.length > MAX_LINK_DATA) return null;
  try {
    const bytes = await transform(fromBase64Url(data), new DecompressionStream("deflate"));
    if (bytes.length > 200_000) return null;
    return { format, data: JSON.parse(new TextDecoder().decode(bytes)) as unknown };
  } catch {
    return null;
  }
}

/** A section as a link stores it: [type] or [type, props]. */
export const compactSection = (section: PageSection) => (Object.keys(section.props).length ? [section.type, section.props] : [section.type]);

/** Reads compactSection's output; anything else becomes null, which cleanPage leaves out. */
export const expandSection = (entry: unknown) => (Array.isArray(entry) ? { type: entry[0], props: entry[1] ?? {} } : null);

/** The page as the value of a link's "page" parameter. */
export async function encodePage(page: PageState): Promise<string> {
  return encodeData(FORMAT, page.sections.map(compactSection));
}

/** Reads a "page" parameter. Returns null when it is not one; bad sections are left out. */
export async function decodePage(value: string): Promise<PageState | null> {
  const decoded = await decodeData(value);
  if (!decoded || decoded.format !== FORMAT || !Array.isArray(decoded.data)) return null;
  return cleanPage({ sections: decoded.data.map(expandSection) });
}

// --- What a page renders --------------------------------------------------------------------

/**
 * Settings as a block can take them: lists of text without empty or repeated entries (a select
 * can't have an empty or repeated option) and links that can't run code, at any depth.
 * Everything else is left as typed.
 */
export function tidyValues(fields: Field[], values: Values): Values {
  let out = values;
  for (const field of fields) {
    const value = getValue(out, field.key);
    if ((field.kind === "link" || field.kind === "optionalLink") && typeof value === "string" && !safeHref(value)) {
      out = setValue(out, field.key, "#");
    } else if (field.kind === "strings" && Array.isArray(value)) {
      const items = [...new Set(value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean))];
      out = setValue(out, field.key, items);
    } else if (field.kind === "list" && Array.isArray(value)) {
      out = setValue(
        out,
        field.key,
        value.map((item) => (item && typeof item === "object" && !Array.isArray(item) ? tidyValues(field.fields, item as Values) : item)),
      );
    }
  }
  return out;
}

export interface ResolvedSection {
  type: BlockType;
  /** Every setting, with the page's heading level and a unique id worked out. */
  values: Values;
  /** Props to write in code: the changed settings plus any heading level or id the page needs. */
  props: Values;
}

/**
 * Each section's final settings. The first section that can carry the page's main heading gets
 * h1 and every other one h2, so a page has one h1. Section ids are made unique.
 */
export function resolvePage(page: PageState): ResolvedSection[] {
  let mainHeading = false;
  const ids = new Map<string, number>();
  return page.sections.map((section) => {
    const spec = blockSpec(section.type);
    const values = tidyValues(spec.fields, sectionValues(section));
    const props = tidyValues(spec.fields, { ...section.props });

    if (spec.headingLevel) {
      const level = mainHeading ? "h2" : "h1";
      mainHeading = true;
      values.headingLevel = level;
      if (level !== spec.headingLevel) props.headingLevel = level;
    }

    if (spec.hasId) {
      const wanted = String(values.id ?? "").trim() || section.type;
      const seen = ids.get(wanted) ?? 0;
      ids.set(wanted, seen + 1);
      const id = seen === 0 ? wanted : `${wanted}-${seen + 1}`;
      values.id = id;
      if (id === spec.defaults.id) delete props.id;
      else props.id = id;
    }

    return { type: section.type, values, props };
  });
}

/** Things worth fixing before using the page. */
export function pageChecks(page: PageState): string[] {
  const checks: string[] = [];
  if (page.sections.length === 0) return ["The page is empty. Add a section to start."];
  if (!page.sections.some((section) => blockSpec(section.type).headingLevel)) {
    checks.push("The page has no main heading (h1). Add a hero, pricing, contact or blog section.");
  }
  if (!page.sections.some((section) => blockSpec(section.type).role === "section")) {
    checks.push("Add a section between the header and the footer.");
  }
  return checks;
}

/** The registry items the page needs, in page order. */
export function pageBlocks(page: PageState): string[] {
  return [...new Set(page.sections.map((section) => blockSpec(section.type).registryName))];
}

// --- Code -----------------------------------------------------------------------------------

export interface CodeOptions {
  /** Import path of the blocks folder. */
  blocks?: string;
  /** Import path of the lib folder (for the icons). */
  lib?: string;
  /** The page's title, for a page of a site other than its home page. */
  title?: string;
}

const WIDTH = 100;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** An expression standing for a value in code, e.g. an icon element instead of its name. */
class Code {
  readonly text: string;
  constructor(text: string) {
    this.text = text;
  }
}
type CodeValue = FieldValue | Code | CodeValue[] | { [key: string]: CodeValue };

const quote = (text: string) => JSON.stringify(text);

function inline(value: CodeValue): string {
  if (value instanceof Code) return value.text;
  if (typeof value === "string") return quote(value);
  if (value === null || typeof value !== "object") return String(value);
  if (Array.isArray(value)) return `[${value.map(inline).join(", ")}]`;
  const entries = Object.entries(value).map(([key, item]) => `${IDENTIFIER.test(key) ? key : quote(key)}: ${inline(item)}`);
  return entries.length ? `{ ${entries.join(", ")} }` : "{}";
}

/**
 * A value as code, on one line when it fits and broken over lines when it doesn't. `indent` is
 * the indentation of the line it starts on, `column` where on that line it starts.
 */
function format(value: CodeValue, indent: number, column = indent): string {
  const single = inline(value);
  if (column + single.length <= WIDTH || value instanceof Code || value === null || typeof value !== "object") return single;
  const pad = " ".repeat(indent + 2);
  const end = " ".repeat(indent);
  if (Array.isArray(value)) return `[\n${value.map((item) => `${pad}${format(item, indent + 2)},`).join("\n")}\n${end}]`;
  const entries = Object.entries(value).map(([key, item]) => {
    const name = IDENTIFIER.test(key) ? key : quote(key);
    return `${pad}${name}: ${format(item, indent + 2, indent + 2 + name.length + 2)},`;
  });
  return `{\n${entries.join("\n")}\n${end}}`;
}

/** A JSX attribute on a line indented by `indent`: plain quotes when that reads the same, braces otherwise. */
function attribute(name: string, value: CodeValue, indent: number): string {
  if (value === true) return name;
  if (typeof value === "string" && /^[^"\\&{}<>\n]*$/.test(value)) return `${name}=${quote(value)}`;
  return `${name}={${format(value, indent, indent + name.length + 2)}}`;
}

/** Turns stored names into code: icon names into icon elements, tile pictures into bentoVisuals. */
function toCode(type: BlockType, props: Values, icons: Set<string>, uses: Set<string>): Record<string, CodeValue> {
  const out: Record<string, CodeValue> = { ...props };
  if (type === "features" && Array.isArray(props.features)) {
    out.features = props.features.map((item) => {
      const feature = { ...(item as Values) } as Record<string, CodeValue>;
      const icon = (item as Values).icon;
      if (typeof icon === "string") {
        const component = FEATURE_ICON_COMPONENTS[icon];
        if (component) {
          icons.add(component);
          feature.icon = new Code(`<${component} />`);
        }
      }
      return feature;
    });
  }
  if (type === "bento-grid" && Array.isArray(props.items)) {
    out.items = props.items.map((item) => {
      const tile = { ...(item as Values) } as Record<string, CodeValue>;
      const visual = (item as Values).visual;
      if (typeof visual === "string") {
        uses.add("bentoVisuals");
        tile.visual = new Code(`bentoVisuals.${visual}`);
      }
      return tile;
    });
  }
  return out;
}

const FEATURE_ICON_COMPONENTS: Record<string, string> = Object.fromEntries(
  Object.entries(FEATURE_ICONS).map(([name, icon]) => [name, icon.component]),
);

function element(section: ResolvedSection, indent: number, icons: Set<string>, uses: Map<string, Set<string>>): string {
  const spec = blockSpec(section.type);
  const extra = uses.get(spec.file) ?? new Set<string>();
  uses.set(spec.file, extra);
  const props = toCode(section.type, section.props, icons, extra);
  // Keep the order the builder shows the settings in.
  const order = [...spec.fields.map((field) => field.key), "headingLevel"];
  const keys = Object.keys(props).sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const pad = " ".repeat(indent);
  const lines: string[] = [];
  if (spec.callbacks) lines.push(`${pad}{/* ${spec.callbacks} */}`);
  if (keys.length === 0) {
    lines.push(`${pad}<${spec.component} />`);
    return lines.join("\n");
  }
  const attributes = keys.map((key) => attribute(key, props[key]!, indent + 2));
  const single = `${pad}<${spec.component} ${attributes.join(" ")} />`;
  if (single.length <= WIDTH && !attributes.some((text) => text.includes("\n"))) lines.push(single);
  else lines.push(`${pad}<${spec.component}`, ...attributes.map((text) => `${pad}  ${text}`), `${pad}/>`);
  return lines.join("\n");
}

/**
 * The page as a Next.js page.tsx. Header and footer sit outside <main>, the sections inside it.
 * Only changed settings are written, so the code reads like hand-written code.
 */
export function pageCode(page: PageState, { blocks = "@/components/blocks", lib = "@/lib", title }: CodeOptions = {}): string {
  const sections = resolvePage(page);
  const icons = new Set<string>();
  const uses = new Map<string, Set<string>>();
  const render = (section: ResolvedSection, indent: number) => element(section, indent, icons, uses);

  const header = sections.filter((section) => blockSpec(section.type).role === "header");
  const footer = sections.filter((section) => blockSpec(section.type).role === "footer");
  const middle = sections.filter((section) => blockSpec(section.type).role === "section");

  const body: string[] = [];
  for (const section of header) body.push(render(section, 6));
  if (middle.length) body.push("      <main>", ...middle.map((section) => render(section, 8)), "      </main>");
  else body.push("      <main />");
  for (const section of footer) body.push(render(section, 6));

  const imports = new Map<string, string[]>();
  for (const section of sections) {
    const spec = blockSpec(section.type);
    const names = imports.get(spec.file) ?? [spec.component];
    for (const extra of uses.get(spec.file) ?? []) if (!names.includes(extra)) names.push(extra);
    imports.set(spec.file, names);
  }
  const importLines = [...imports.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([file, names]) => `import { ${names.sort((a, b) => a.localeCompare(b)).join(", ")} } from "${blocks}/${file}";`);
  if (icons.size) importLines.push(`import { ${[...icons].sort().join(", ")} } from "${lib}/icons";`);

  // The browser tab shows the page's own name; the layout's title stays the site's.
  const metadata = title?.trim() ? `export const metadata = { title: ${quote(title.trim())} };\n\n` : "";

  return `${importLines.join("\n")}${importLines.length ? "\n\n" : ""}${metadata}export default function Page() {
  return (
    <>
${body.join("\n")}
    </>
  );
}
`;
}

// --- Starting points ------------------------------------------------------------------------

const section = (type: BlockType, props: Values = {}): PageSection => ({ type, props });

const nimbusHero: Values = {
  eyebrow: "New: SQL on every chart",
  title: "Know what your users do, and why.",
  description: "Funnels, retention and live dashboards for product teams. Set up in minutes, with no cookies and no personal data.",
  primaryLabel: "Start free trial",
  secondaryLabel: "See pricing",
  secondaryHref: "#pricing",
  note: "Free for 14 days · No card needed",
};

const nimbusPlans: Values = {
  eyebrow: "Pricing",
  title: "Pay for what you measure",
  description: "Start free, then choose the plan that fits your traffic. Every paid plan has a 14-day free trial.",
  plans: [
    { name: "Starter", description: "For side projects and early products.", monthly: 0, yearly: 0, features: ["10,000 events a month", "3 dashboards", "30 days of history", "Community support"], popular: false },
    { name: "Growth", description: "For teams finding product-market fit.", monthly: 49, yearly: 39, features: ["1 million events a month", "Unlimited dashboards", "Funnels and retention", "Slack and email alerts", "Email support"], popular: true },
    { name: "Business", description: "For companies with more data and more people.", monthly: 199, yearly: 159, features: ["20 million events a month", "SQL and data export", "SSO and audit log", "Unlimited history", "Priority support"], popular: false },
  ],
};

const plain = (sections: PageSection[]): PageState => cleanPage({ sections });

/** Whole pages to start from. The first is what the builder opens with. */
export const PAGE_PRESETS: { name: string; description: string; page: PageState }[] = [
  {
    name: "SaaS landing",
    description: "Everything a product home page needs",
    page: plain([
      section("navbar"),
      section("hero-section", nimbusHero),
      section("logo-cloud"),
      section("features"),
      section("bento-grid"),
      section("stats"),
      section("testimonials"),
      section("pricing", nimbusPlans),
      section("faq"),
      section("cta"),
      section("footer"),
    ]),
  },
  {
    name: "Product launch",
    description: "A short page to announce something new",
    page: plain([section("navbar"), section("hero-section", nimbusHero), section("features"), section("testimonials"), section("cta"), section("footer")]),
  },
  {
    name: "Pricing",
    description: "Plans, questions and a way to ask more",
    page: plain([
      section("navbar"),
      section("pricing", nimbusPlans),
      section("faq", { title: "Pricing questions", description: "Plans, trials, limits and billing." }),
      section("cta", { title: "Not sure which plan fits?", description: "Tell us about your product and traffic, and we will suggest a plan. No sales pitch.", primaryLabel: "Talk to us", primaryHref: "#contact", secondaryHref: null, note: "" }),
      section("footer"),
    ]),
  },
  {
    name: "Contact",
    description: "Contact details, a form and answers",
    page: plain([section("navbar"), section("contact"), section("faq", { contactHref: null }), section("footer")]),
  },
  {
    name: "Blog",
    description: "Latest posts and a sign-up nudge",
    page: plain([section("navbar"), section("blog-posts", { title: "Blog", viewAllHref: null }), section("cta"), section("footer")]),
  },
  { name: "Blank", description: "Start from nothing", page: { sections: [] } },
];

export const DEFAULT_PAGE = PAGE_PRESETS[0]!.page;

export { BLOCK_TYPES };

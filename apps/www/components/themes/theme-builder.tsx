"use client";

import * as React from "react";
import { Check, Link2, Moon, RotateCcw, Shuffle, Sun } from "lucide-react";
import {
  Badge,
  Button,
  cn,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Slider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
} from "@blox-ui/ui";
import { CopyButton } from "@/components/docs/copy-button";
import { ScaledFrame } from "@/components/scaled-frame";
import {
  BRAND_PRESETS,
  brandFromHex,
  brandHex,
  brandTokens,
  contrastChecks,
  DEFAULT_THEME,
  FONTS,
  GRAYS,
  grayTokens,
  hexToOklch,
  LIMITS,
  parseTheme,
  randomTheme,
  sameTheme,
  SHADOWS,
  themeCss,
  THEME_PRESETS,
  themeQuery,
  type FontName,
  type GrayName,
  type ShadowName,
  type Theme,
} from "@/lib/theme";
import { ThemePreview } from "./theme-preview";
import { ThemeTokens } from "./theme-tokens";

const STYLE_ID = "blox-theme-builder";

const blockPreviews = [
  { name: "dashboard", label: "Dashboard" },
  { name: "login", label: "Login" },
  { name: "pricing", label: "Pricing" },
  { name: "settings", label: "Settings" },
] as const;

/** Tracks the site's dark class, which the header toggle and this page both change. */
function useDarkMode() {
  const [dark, setDark] = React.useState(false);
  React.useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  const setMode = React.useCallback((next: boolean) => {
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("blox-theme", next ? "dark" : "light");
    } catch {
      // Storage can be unavailable (private mode); the switch still works for this visit.
    }
  }, []);
  return [dark, setMode] as const;
}

/** Puts the theme into a block preview, which is a separate document on the same origin. */
function applyToFrame(frame: HTMLIFrameElement | undefined, css: string, dark: boolean) {
  const doc = frame?.contentDocument;
  if (!doc?.head) return;
  let style = doc.getElementById(STYLE_ID);
  if (!style) {
    style = doc.createElement("style");
    style.id = STYLE_ID;
    doc.head.appendChild(style);
  }
  style.textContent = css;
  doc.documentElement.classList.toggle("dark", dark);
}

function ControlLabel({ children, value }: { children: React.ReactNode; value?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="font-medium">{children}</span>
      {value !== undefined ? <span className="text-muted tabular-nums">{value}</span> : null}
    </div>
  );
}

function ShareButton({ query }: { query: string }) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Button
      variant="outline"
      tone="neutral"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(`${window.location.origin}/themes${query ? `?${query}` : ""}`);
          setCopied(true);
        } catch {
          // Clipboard access can be blocked; the address bar has the same link.
        }
      }}
    >
      {copied ? <Check /> : <Link2 />}
      {copied ? "Link copied" : "Share link"}
    </Button>
  );
}

function CodePanel({ code, title, copyLabel }: { code: string; title: string; copyLabel: string }) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-border bg-sunken">
      <div className="border-b border-border px-4 py-2 font-mono text-xs text-muted">{title}</div>
      <CopyButton value={code} label={copyLabel} className="absolute top-1.5 right-2" />
      <pre className="max-h-80 overflow-auto p-4 font-mono text-[0.8125rem] leading-relaxed">{code}</pre>
    </div>
  );
}

function ExportDialog({ theme, query }: { theme: Theme; query: string }) {
  const [origin, setOrigin] = React.useState("https://bloxui-kit.vercel.app");
  React.useEffect(() => setOrigin(window.location.origin), []);
  const link = `${origin}/themes${query ? `?${query}` : ""}`;
  const css = themeCss(theme, { comment: `Blox UI theme: ${link}` });
  const commands = `# A project that already uses Blox UI
npx @bloxui/cli@latest theme "${link}"

# A new project
npx @bloxui/cli@latest init --theme "${link}"`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">Use this theme</Button>
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Use this theme</DialogTitle>
          <DialogDescription>Add it with the CLI, or paste the CSS yourself.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Tabs defaultValue="cli" variant="pills" size="sm">
            <TabsList aria-label="How to add the theme">
              <TabsTrigger value="cli">CLI</TabsTrigger>
              <TabsTrigger value="css">CSS</TabsTrigger>
            </TabsList>
            <TabsContent value="cli" className="space-y-3">
              <CodePanel code={commands} title="Terminal" copyLabel="Copy commands" />
              <p className="text-sm text-muted">
                Writes the theme to <code className="font-mono text-[0.8125rem] text-fg">blox-theme.css</code> next to{" "}
                <code className="font-mono text-[0.8125rem] text-fg">blox.css</code> and imports it right after, so it
                overrides the defaults. Running it again replaces the theme.
              </p>
            </TabsContent>
            <TabsContent value="css" className="space-y-3">
              <CodePanel code={css} title="Paste after the Blox UI theme import in your stylesheet" copyLabel="Copy CSS" />
              <p className="text-sm text-muted">
                Every colour has a light and a dark value, and dark mode follows the{" "}
                <code className="font-mono text-[0.8125rem] text-fg">dark</code> class.
                {FONTS[theme.font].stack ? " The font is a list of fonts already on most devices; put a web font first to use it." : ""}
              </p>
            </TabsContent>
          </Tabs>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

function ContrastPanel({ theme }: { theme: Theme }) {
  const checks = contrastChecks(theme);
  const allPass = checks.every((check) => check.passes);
  return (
    <div className="space-y-2">
      <ControlLabel>Contrast</ControlLabel>
      <p className="text-xs text-muted">
        {allPass ? "Brand text meets WCAG AA (4.5:1) in both modes." : "Some brand text is below WCAG AA (4.5:1)."}
      </p>
      <dl className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-1 text-xs">
        {checks.map((check) => (
          <React.Fragment key={`${check.mode}-${check.label}`}>
            <dt className="text-muted">
              {check.label} <span className="text-muted/80">({check.mode})</span>
            </dt>
            <dd className="text-right tabular-nums">{check.ratio.toFixed(2)}:1</dd>
            <dd>
              <Badge size="sm" tone={check.passes ? "success" : "danger"}>
                {check.passes ? "AA" : "Low"}
              </Badge>
            </dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  );
}

/** Tailwind's default font stack, used to show "System" when another font is applied to the page. */
const SYSTEM_FONT = "ui-sans-serif, system-ui, sans-serif";

/** Whole themes to start from, each shown in its own font, corners and colour. */
function StartingPoints({ theme, onPick }: { theme: Theme; onPick: (theme: Theme) => void }) {
  return (
    <div className="space-y-2">
      <p id="starting-points-label" className="text-sm font-medium">
        Start from
      </p>
      <div role="group" aria-labelledby="starting-points-label" className="-mx-1 flex gap-2 overflow-x-auto px-1 pt-0.5 pb-2">
        {THEME_PRESETS.map(({ name, theme: preset }) => {
          const active = sameTheme(theme, preset);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => onPick(preset)}
              className={cn(
                "flex shrink-0 items-center gap-2 border bg-surface px-3 py-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-fg font-medium" : "border-border hover:border-border-strong",
              )}
              style={{ borderRadius: `${preset.radius}rem`, fontFamily: FONTS[preset.font].stack ?? SYSTEM_FONT }}
            >
              <span aria-hidden className="size-3.5 rounded-full" style={{ backgroundColor: brandTokens(preset.hue, preset.chroma).light["--bx-brand"] }} />
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Brand colour from a hex value or the system colour picker, matched to the nearest hue and strength. */
function BrandColourInput({ theme, onChange }: { theme: Theme; onChange: (patch: Partial<Theme>) => void }) {
  const hex = brandHex(theme);
  const [draft, setDraft] = React.useState(hex);
  const [editing, setEditing] = React.useState(false);
  // Follow the sliders and presets, but never rewrite what the user is typing.
  React.useEffect(() => {
    if (!editing) setDraft(hex);
  }, [hex, editing]);

  const invalid = draft.trim() !== "" && hexToOklch(draft) === null;
  const apply = (value: string) => {
    const brand = brandFromHex(value, theme.hue);
    if (brand) onChange(brand);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <label
          className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border-strong focus-within:ring-2 focus-within:ring-ring"
          style={{ backgroundColor: hex }}
        >
          <span className="sr-only">Pick a brand colour</span>
          <input type="color" value={hex} onChange={(event) => apply(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </label>
        <Input
          aria-label="Brand colour as hex"
          value={draft}
          invalid={invalid}
          spellCheck={false}
          autoComplete="off"
          className="font-mono"
          onFocus={() => setEditing(true)}
          onBlur={() => setEditing(false)}
          onChange={(event) => {
            setDraft(event.target.value);
            apply(event.target.value);
          }}
        />
      </div>
      <p className="text-xs text-muted">
        {invalid
          ? "Enter a hex colour, like #4f46e5."
          : "Paste your brand colour. Lightness is set so text on it stays readable, so buttons can be a little lighter or darker."}
      </p>
    </div>
  );
}

export function ThemeBuilder() {
  const [theme, setTheme] = React.useState<Theme>(DEFAULT_THEME);
  const [loaded, setLoaded] = React.useState(false);
  const [dark, setDark] = useDarkMode();
  const frames = React.useRef(new Map<string, HTMLIFrameElement>());

  const update = (patch: Partial<Theme>) => setTheme((current) => ({ ...current, ...patch }));
  const query = themeQuery(theme);
  // ":root.dark" outranks the site's own ".dark", so the theme wins in both modes.
  const pageCss = themeCss(theme, { light: ":root", dark: ":root.dark" });

  // A shared link opens with its theme.
  React.useEffect(() => {
    setTheme(parseTheme(new URLSearchParams(window.location.search)));
    setLoaded(true);
  }, []);

  // Keep the address bar in step, so it is always a link to this theme. Debounced because
  // browsers limit how often the history can change while a slider is dragged.
  React.useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      window.history.replaceState(window.history.state, "", `/themes${query ? `?${query}` : ""}`);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, loaded]);

  React.useEffect(() => {
    for (const frame of frames.current.values()) applyToFrame(frame, pageCss, dark);
  }, [pageCss, dark]);

  const frameRef = (name: string) => (node: HTMLIFrameElement | null) => {
    if (node) frames.current.set(name, node);
    else frames.current.delete(name);
  };

  return (
    <div className="space-y-6">
      <style id={STYLE_ID}>{pageCss}</style>

      <div className="flex flex-wrap items-center gap-2">
        <ExportDialog theme={theme} query={query} />
        <ShareButton query={query} />
        <Button variant="ghost" tone="neutral" size="sm" onClick={() => setTheme(DEFAULT_THEME)} disabled={sameTheme(theme, DEFAULT_THEME)}>
          <RotateCcw />
          Reset
        </Button>
        <Button variant="ghost" tone="neutral" size="sm" onClick={() => setTheme(randomTheme())}>
          <Shuffle />
          Shuffle
        </Button>
      </div>

      <StartingPoints theme={theme} onPick={setTheme} />

      <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside aria-label="Theme settings" className="space-y-6 rounded-xl border border-border bg-surface p-5 lg:sticky lg:top-20">
          <div className="space-y-3">
            <ControlLabel>Colour</ControlLabel>
            <div className="grid grid-cols-5 gap-2">
              {BRAND_PRESETS.map((preset) => {
                const active = preset.hue === theme.hue && preset.chroma === theme.chroma;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    title={preset.name}
                    aria-label={preset.name}
                    aria-pressed={active}
                    onClick={() => update({ hue: preset.hue, chroma: preset.chroma })}
                    className={cn(
                      "grid aspect-square place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                      active && "ring-2 ring-fg ring-offset-2 ring-offset-surface",
                    )}
                    style={{ backgroundColor: `oklch(0.55 ${preset.chroma} ${preset.hue})` }}
                  >
                    {active ? <Check aria-hidden className="size-4 text-white" /> : null}
                  </button>
                );
              })}
            </div>
            <BrandColourInput theme={theme} onChange={update} />
          </div>

          <div className="space-y-2">
            <ControlLabel value={`${theme.hue}°`}>Hue</ControlLabel>
            <div
              aria-hidden
              className="h-2 rounded-full"
              style={{
                background: `linear-gradient(to right, ${Array.from({ length: 13 }, (_, step) => `oklch(0.6 ${theme.chroma} ${step * 30})`).join(", ")})`,
              }}
            />
            <Slider
              value={[theme.hue]}
              onValueChange={([value]) => update({ hue: value ?? theme.hue })}
              min={LIMITS.hue.min}
              max={359}
              step={LIMITS.hue.step}
              aria-label="Hue"
            />
          </div>

          <div className="space-y-2">
            <ControlLabel value={theme.chroma.toFixed(2)}>Strength</ControlLabel>
            <Slider
              value={[theme.chroma]}
              onValueChange={([value]) => update({ chroma: value ?? theme.chroma })}
              min={LIMITS.chroma.min}
              max={LIMITS.chroma.max}
              step={LIMITS.chroma.step}
              aria-label="Colour strength"
            />
          </div>

          <div className="space-y-2">
            <Label id="gray-label">Gray</Label>
            <div role="radiogroup" aria-labelledby="gray-label" className="grid grid-cols-2 gap-2">
              {(Object.keys(GRAYS) as GrayName[]).map((name) => {
                const tokens = grayTokens({ ...theme, gray: name })[dark ? "dark" : "light"];
                const active = theme.gray === name;
                return (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    title={GRAYS[name].hint}
                    onClick={() => update({ gray: name })}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "border-fg font-medium" : "border-border hover:border-border-strong",
                    )}
                  >
                    <span aria-hidden className="flex -space-x-1">
                      {(["--bx-sunken", "--bx-border-strong", "--bx-muted"] as const).map((token) => (
                        <span key={token} className="size-3.5 rounded-full border border-border" style={{ backgroundColor: tokens[token] }} />
                      ))}
                    </span>
                    {GRAYS[name].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <ControlLabel value={`${theme.radius}rem`}>Corner radius</ControlLabel>
            <Slider
              value={[theme.radius]}
              onValueChange={([value]) => update({ radius: value ?? theme.radius })}
              min={LIMITS.radius.min}
              max={LIMITS.radius.max}
              step={LIMITS.radius.step}
              aria-label="Corner radius"
            />
          </div>

          <div className="space-y-2">
            <Label id="font-label">Font</Label>
            <ToggleGroup
              type="single"
              size="sm"
              value={theme.font}
              onValueChange={(value) => value && update({ font: value as FontName })}
              aria-labelledby="font-label"
              className="grid w-full grid-cols-3 gap-1.5"
            >
              {(Object.keys(FONTS) as FontName[]).map((name) => (
                <ToggleGroupItem
                  key={name}
                  value={name}
                  className="border border-border-strong data-[state=on]:border-(color:--t)"
                  // Each choice is shown in its own font; "System" is Tailwind's default stack.
                  style={{ fontFamily: FONTS[name].stack ?? SYSTEM_FONT }}
                >
                  {FONTS[name].label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="space-y-2">
            <Label id="shadow-label">Shadow</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={theme.shadow}
              onValueChange={(value) => value && update({ shadow: value as ShadowName })}
              aria-labelledby="shadow-label"
              className="grid w-full grid-cols-4"
            >
              {(Object.keys(SHADOWS) as ShadowName[]).map((name) => (
                <ToggleGroupItem key={name} value={name} className="px-1">
                  {SHADOWS[name].label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="space-y-2">
            <Label id="mode-label">Mode</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={dark ? "dark" : "light"}
              onValueChange={(value) => value && setDark(value === "dark")}
              aria-labelledby="mode-label"
              className="grid w-full grid-cols-2"
            >
              <ToggleGroupItem value="light">
                <Sun /> Light
              </ToggleGroupItem>
              <ToggleGroupItem value="dark">
                <Moon /> Dark
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <ContrastPanel theme={theme} />
        </aside>

        <Tabs defaultValue="components" className="min-w-0">
          <TabsList aria-label="Preview" className="max-w-full overflow-x-auto">
            <TabsTrigger value="components">Components</TabsTrigger>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            {blockPreviews.map((block) => (
              <TabsTrigger key={block.name} value={block.name}>
                {block.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="components">
            <ThemePreview />
          </TabsContent>
          <TabsContent value="tokens">
            <ThemeTokens theme={theme} />
          </TabsContent>
          {blockPreviews.map((block) => (
            <TabsContent key={block.name} value={block.name}>
              <ScaledFrame
                ref={frameRef(block.name)}
                src={`/blocks/${block.name}/preview`}
                title={`${block.label} block with this theme`}
                width={1280}
                onLoad={() => applyToFrame(frames.current.get(block.name), pageCss, dark)}
                className="h-[42rem] rounded-xl border border-border bg-bg"
              />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}

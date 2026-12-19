import { brandTokens, FONTS, grayTokens, shadowTokens, type Theme } from "@/lib/theme";

const groups = [
  {
    title: "Brand",
    names: ["--bx-brand", "--bx-brand-hover", "--bx-brand-fg", "--bx-brand-soft", "--bx-brand-text"],
  },
  {
    title: "Surfaces and text",
    names: ["--bx-bg", "--bx-surface", "--bx-sunken", "--bx-fg", "--bx-muted", "--bx-border", "--bx-border-strong"],
  },
  {
    title: "Neutral tone",
    names: ["--bx-neutral", "--bx-neutral-hover", "--bx-neutral-fg", "--bx-neutral-soft", "--bx-neutral-text"],
  },
] as const;

function Value({ value }: { value: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden className="size-5 shrink-0 rounded-md border border-border" style={{ backgroundColor: value }} />
      <code className="truncate font-mono text-xs text-muted">{value}</code>
    </span>
  );
}

/** Every variable the theme sets, in both modes, as they come out of the generator. */
export function ThemeTokens({ theme }: { theme: Theme }) {
  const colours = {
    light: { ...brandTokens(theme.hue, theme.chroma).light, ...grayTokens(theme).light },
    dark: { ...brandTokens(theme.hue, theme.chroma).dark, ...grayTokens(theme).dark },
  };
  const shadow = shadowTokens(theme);

  return (
    <div className="space-y-6 rounded-xl border border-border bg-surface p-4 sm:p-5">
      {groups.map((group) => (
        <section key={group.title} className="space-y-2">
          <h3 className="text-sm font-semibold">{group.title}</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  <th scope="col" className="w-[36%] py-2 font-medium">
                    Variable
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Light
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Dark
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.names.map((name) => (
                  <tr key={name} className="border-b border-border last:border-0">
                    <th scope="row" className="py-2 pr-3 font-mono text-xs font-normal">
                      {name}
                    </th>
                    <td className="py-2 pr-3">
                      <Value value={colours.light[name]!} />
                    </td>
                    <td className="py-2">
                      <Value value={colours.dark[name]!} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Shape and type</h3>
        <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
          <dt className="font-mono text-xs">--bx-radius</dt>
          <dd className="font-mono text-xs text-muted">{theme.radius}rem</dd>
          <dt className="font-mono text-xs">--bx-shadow-raised</dt>
          <dd className="font-mono text-xs break-words text-muted">
            {shadow.light["--bx-shadow-raised"]} <span className="text-fg">(light)</span>
            <br />
            {shadow.dark["--bx-shadow-raised"]} <span className="text-fg">(dark)</span>
          </dd>
          <dt className="font-mono text-xs">--font-sans</dt>
          <dd className="font-mono text-xs break-words text-muted">{FONTS[theme.font].stack ?? "Tailwind's default (not set)"}</dd>
        </dl>
      </section>

      <p className="text-xs text-muted">
        The danger, success and warning tones and the chart colours keep their defaults. The CSS you copy only includes
        values that differ from the default theme.
      </p>
    </div>
  );
}

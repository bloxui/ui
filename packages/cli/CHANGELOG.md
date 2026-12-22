# @bloxui/cli

## 0.3.0

### Minor Changes

- f79582b: Add pages made in the page builder: `blox page "<link>"` adds the blocks a page uses and writes it to `app/page.tsx` (or wherever `--out` says), with its theme, and `blox create my-site --page "<link>"` starts a new app with it. A new `starter` template gives `create` a minimal app to start from.

## 0.2.0

### Minor Changes

- 336a0c4: Add `blox diff` and `blox update`, which keep the components in your project up to date. `diff` lists the components, blocks and helpers Blox UI has changed since you added them; name one to see the exact lines an update would change. `update` brings in the latest versions, of everything or only what you name: a file you haven't changed is replaced, a file you changed gets Blox UI's changes merged in around yours, and where both changed the same lines both versions are kept between git-style conflict markers. A file that doesn't match any Blox UI version is left alone, and components and packages the new versions need are added. `create` also accepts `--template landing`.

## 0.1.0

### Minor Changes

- 1bc5387: Add `blox create <folder> --template dashboard`, which starts a whole Next.js app from a template: every page, component and helper in your project, packages listed in package.json, and an optional `--theme` link from the theme builder. `blox add` now explains that a template is started with `create`.
- 5f55d7f: Add `theme <link>` and `init --theme <link>`, which add a theme made in the theme builder (https://bloxui-kit.vercel.app/themes). The theme is written to `blox-theme.css` next to `blox.css` and imported right after it, so it overrides the defaults; running it again with another link replaces it. Links that do not come from the theme builder are refused before anything is written.

## 0.0.2

### Patch Changes

- Fix two problems found when installing every component into a fresh Next.js 16 app: `themeScript` now lives in `lib/theme-script` so a server layout can call it without breaking the build, and `init` makes the create-next-app starter colours follow the Blox theme instead of hiding it.

## 0.0.1

First public release.

- `init` sets up a project: detects the `src` folder, the `@/*` import alias from `tsconfig.json`, the global stylesheet and the package manager; writes `blox.json`; adds the theme and the `cn` helper; and imports the theme after Tailwind.
- `add <names...>` installs components and blocks with every component, helper and npm package they need, rewriting imports to the project's alias or to relative paths. Files you have changed are left alone unless you pass `--overwrite`, and packages your project already lists keep their version.
- `add --all` installs every component; `list` shows what the registry offers.
- Options: `--dry-run`, `--no-install`, `--overwrite`, `--force`, `--registry` (a URL or a local folder) and `--cwd`.
- The default registry is the docs site, https://bloxui-kit.vercel.app/r.
- No runtime dependencies; requires Node 18.17 or later.

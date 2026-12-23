# @bloxui/cli

Adds [Blox UI](https://bloxui-kit.vercel.app) components to your project. The CLI copies each component's source into your codebase, so you own it and can change it freely.

Requires Node 18.17 or later, React 18 or 19, and Tailwind CSS v4.

## Start a new app

```bash
npx @bloxui/cli create my-app --template dashboard
npx @bloxui/cli create my-site --template landing
npx @bloxui/cli create my-app --template dashboard --theme "<theme builder link>"
npx @bloxui/cli create my-site --page "<page builder link>"
```

Makes a Next.js app in `my-app` from a [template](https://bloxui-kit.vercel.app/templates): every page, component and helper is a file in your project, the packages are in `package.json`, and they are installed for you. `blox add` works in it as in any project.

With `--page`, the app is a minimal starter whose home page is the one you made in the [page builder](https://bloxui-kit.vercel.app/builder), with its blocks and theme. A site made there brings every page, each in its own folder under `app/`.

## Set up an existing project

Run this in your project's root folder:

```bash
npx @bloxui/cli init
```

It:

- creates `blox.json` with where components go and how they import each other
- adds the theme (`styles/blox.css`) and the `cn` helper (`lib/cn.ts`)
- imports the theme in your global stylesheet, right after `@import "tailwindcss"`
- installs the packages those files need with your package manager

If your project has a `src` folder, everything goes inside it. If `tsconfig.json` maps `@/*` to that folder, imports use `@/…`; otherwise they are written as relative paths.

## Add components

```bash
npx @bloxui/cli add button dialog
npx @bloxui/cli add data-table      # also adds table, pagination, checkbox, input…
npx @bloxui/cli add block-login     # a ready-made screen
npx @bloxui/cli add --all           # every component
```

Each component brings the other components and helpers it uses. A file you have changed is never overwritten unless you pass `--overwrite`.

Browse every component with live examples at [bloxui-kit.vercel.app](https://bloxui-kit.vercel.app/docs/components/button).

## Keep components up to date

Your components are your files, so fixes in Blox UI don't reach them on their own. Check and update them:

```bash
npx @bloxui/cli diff                # what has changed since you added your components
npx @bloxui/cli diff button         # the exact lines an update would change
npx @bloxui/cli update              # update everything, keeping your own edits
npx @bloxui/cli update button       # or only what you name
```

A file you haven't changed is replaced. A file you changed gets Blox UI's changes merged in around yours. Where you both changed the same lines, both versions are kept between `<<<<<<<` and `>>>>>>>` markers, as in a git merge. A file that doesn't match any Blox UI version is left alone. Commit first, so you can review the update.

## See what is available

```bash
npx @bloxui/cli list
```

## Use a theme

Make a theme in the [theme builder](https://bloxui-kit.vercel.app/themes), copy its link, and run:

```bash
npx @bloxui/cli theme "https://bloxui-kit.vercel.app/themes?hue=150&gray=stone"
npx @bloxui/cli init --theme "<link>"   # set up a new project with the theme
```

The theme goes in `styles/blox-theme.css`, imported right after `blox.css` so it overrides the defaults. Run it again with another link to switch themes. Put the link in quotes: it contains `&`.

## Add a page from the page builder

Put a page together in the [page builder](https://bloxui-kit.vercel.app/builder), choose **Use this page**, copy the link, and run:

```bash
npx @bloxui/cli page "https://bloxui-kit.vercel.app/builder?page=…"
npx @bloxui/cli page "<link>" --out app/home/page.tsx   # somewhere other than app/page.tsx
```

It adds the blocks the page uses, writes the page to `app/page.tsx` (or `src/app/page.tsx`) with imports that match your project, and adds the page's theme. An existing page is kept unless you pass `--overwrite`.

A link to a site of several pages writes each page to its own file, so its links keep working: `/` to `app/page.tsx`, `/pricing` to `app/pricing/page.tsx`. Pages that already exist are kept unless you pass `--overwrite`, and nothing is written until every page can be. `--out` is for single pages only.

## Options

| Option | Does |
|---|---|
| `--overwrite` | Replace files that already exist; with `page`, also the page |
| `--dry-run` | Show what would change, write nothing |
| `--no-install` | Skip installing packages and print the command instead |
| `--force` | `init`: recreate `blox.json` |
| `--theme <link>` | `init`, `create`: also use a theme from the theme builder |
| `--template <name>` | `create`: the template to start from |
| `--page <link>` | `create`: start from a page or site made in the page builder |
| `--out <path>` | `page`: where to write the page (default `app/page.tsx`) |
| `--registry <url>` | Use another registry, a URL or a local folder |
| `--cwd <path>` | Run in another folder |

## blox.json

```json
{
  "registry": "https://bloxui-kit.vercel.app/r",
  "aliases": { "ui": "@/components/ui", "lib": "@/lib", "blocks": "@/components/blocks" },
  "dirs": { "ui": "src/components/ui", "lib": "src/lib", "blocks": "src/components/blocks", "styles": "src/styles" },
  "css": "src/app/globals.css"
}
```

`dirs` are where files are written. `aliases` are the import paths written into them; leave it empty (`{}`) to use relative imports. Edit either to match your layout.

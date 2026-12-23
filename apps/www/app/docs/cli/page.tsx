import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/docs/code-block";
import { Code, DocsHeader, H2, List, P, Section } from "@/components/docs/prose";
import { highlight } from "@/lib/highlight";

export const metadata: Metadata = {
  title: "CLI",
  description: "Commands and options of the blox command-line tool.",
};

const snippets = {
  init: "npx @bloxui/cli init",
  add: `npx @bloxui/cli add button dialog
npx @bloxui/cli add block-login
npx @bloxui/cli add --all`,
  list: "npx @bloxui/cli list",
  theme: `npx @bloxui/cli theme "https://bloxui-kit.vercel.app/themes?hue=150&gray=stone"
npx @bloxui/cli init --theme "<link>"`,
  diff: `npx @bloxui/cli diff
npx @bloxui/cli diff button`,
  update: `npx @bloxui/cli update
npx @bloxui/cli update button dialog
npx @bloxui/cli update --dry-run`,
  create: `npx @bloxui/cli create my-app --template dashboard
npx @bloxui/cli create my-site --template landing
npx @bloxui/cli create my-app --template dashboard --theme "<link>"
npx @bloxui/cli create my-site --page "<page builder link>"`,
  page: `npx @bloxui/cli page "https://bloxui-kit.vercel.app/builder?page=…"
npx @bloxui/cli page "<link>" --out app/home/page.tsx`,
  config: `{
  "registry": "https://bloxui-kit.vercel.app/r",
  "aliases": { "ui": "@/components/ui", "lib": "@/lib", "blocks": "@/components/blocks" },
  "dirs": { "ui": "src/components/ui", "lib": "src/lib", "blocks": "src/components/blocks", "styles": "src/styles" },
  "css": "src/app/globals.css"
}`,
};

const options = [
  ["--overwrite", "Replace files that already exist; with page, also the page."],
  ["--dry-run", "Show what would change without writing anything, also for update."],
  ["--no-install", "Skip installing packages and print the command instead."],
  ["--force", "init: recreate blox.json."],
  ["--theme <link>", "init, create: also use a theme from the theme builder."],
  ["--template <name>", "create: the template to start from."],
  ["--page <link>", "create: start from a page or site made in the page builder."],
  ["--out <path>", "page: where to write the page (default app/page.tsx)."],
  ["--registry <url>", "Use another registry, a URL or a local folder."],
  ["--cwd <path>", "Run in another folder."],
] as const;

export default async function CliPage() {
  const html = {
    init: await highlight(snippets.init, "bash"),
    add: await highlight(snippets.add, "bash"),
    list: await highlight(snippets.list, "bash"),
    theme: await highlight(snippets.theme, "bash"),
    create: await highlight(snippets.create, "bash"),
    page: await highlight(snippets.page, "bash"),
    diff: await highlight(snippets.diff, "bash"),
    update: await highlight(snippets.update, "bash"),
    config: await highlight(snippets.config, "json"),
  };

  return (
    <div className="space-y-10">
      <DocsHeader title="CLI" description="The blox command copies components from the registry into your project." />

      <Section>
        <H2 id="init">init</H2>
        <CodeBlock html={html.init} code={snippets.init} />
        <List>
          <li>
            Puts files inside <Code>src</Code> when the project has one.
          </li>
          <li>
            Uses the <Code>@/*</Code> alias from <Code>tsconfig.json</Code> when it points at that folder, and relative
            imports otherwise.
          </li>
          <li>Imports the theme in your global stylesheet, right after Tailwind.</li>
          <li>Installs packages with the package manager your lockfile belongs to.</li>
        </List>
      </Section>

      <Section>
        <H2 id="add">add</H2>
        <CodeBlock html={html.add} code={snippets.add} />
        <P>
          Each component brings the components and helpers it uses. A file you have changed is left alone unless you
          pass <Code>--overwrite</Code>, and packages your project already lists keep their version.
        </P>
      </Section>

      <Section>
        <H2 id="diff">diff</H2>
        <CodeBlock html={html.diff} code={snippets.diff} />
        <P>
          Components are your files, so fixes and improvements in Blox UI don&apos;t reach them on their own.{" "}
          <Code>diff</Code> checks every component, block and helper in your project against the latest version and
          lists the ones that changed. Name a component to also see the exact lines an update would change.
        </P>
      </Section>

      <Section>
        <H2 id="update">update</H2>
        <CodeBlock html={html.update} code={snippets.update} />
        <P>
          Brings in the latest versions, of everything or only the components you name, and keeps the changes you made.
          It works out which version each file started from:
        </P>
        <List>
          <li>A file you haven&apos;t changed is replaced with the latest version.</li>
          <li>A file you changed gets Blox UI&apos;s changes merged in around yours.</li>
          <li>
            Where you and Blox UI changed the same lines, both versions are kept between <Code>{"<<<<<<<"}</Code> and{" "}
            <Code>{">>>>>>>"}</Code> markers, as in a git merge: keep what you want and delete the markers.
          </li>
          <li>A file that doesn&apos;t match any Blox UI version is left alone.</li>
          <li>Components and packages the new versions need are added.</li>
        </List>
        <P>Commit your work first, so you can review the update as a diff and undo it if you need to.</P>
      </Section>

      <Section>
        <H2 id="list">list</H2>
        <CodeBlock html={html.list} code={snippets.list} />
      </Section>

      <Section>
        <H2 id="theme">theme</H2>
        <CodeBlock html={html.theme} code={snippets.theme} />
        <P>
          Uses a theme from the{" "}
          <Link href="/themes" className="font-medium text-brand-text underline-offset-4 hover:underline">
            theme builder
          </Link>
          : copy its link and pass it in quotes. The theme goes in <Code>blox-theme.css</Code> next to{" "}
          <Code>blox.css</Code>, imported right after it so it overrides the defaults. Running it again with another
          link replaces the theme.
        </P>
      </Section>

      <Section>
        <H2 id="create">create</H2>
        <CodeBlock html={html.create} code={snippets.create} />
        <P>
          Starts a new Next.js app in the folder you name, from one of the{" "}
          <Link href="/templates" className="font-medium text-brand-text underline-offset-4 hover:underline">
            templates
          </Link>
          . Every page, component and helper is a file in your project, the packages go in <Code>package.json</Code> and
          are installed for you, and a <Code>blox.json</Code> is written so <Code>add</Code> keeps working. The folder
          must be new or empty.
        </P>
        <P>
          With <Code>--page</Code>, the app is a minimal starter whose home page is the one you made in the{" "}
          <Link href="/builder" className="font-medium text-brand-text underline-offset-4 hover:underline">
            page builder
          </Link>
          , with the blocks it uses and its theme. A site made there brings every page, each in its own folder under{" "}
          <Code>app/</Code>.
        </P>
      </Section>

      <Section>
        <H2 id="page">page</H2>
        <CodeBlock html={html.page} code={snippets.page} />
        <P>
          Adds a page made in the{" "}
          <Link href="/builder" className="font-medium text-brand-text underline-offset-4 hover:underline">
            page builder
          </Link>{" "}
          to a project that uses Blox UI: choose <strong>Use this page</strong> there and copy the link. It adds the
          blocks the page uses, writes the page to <Code>app/page.tsx</Code> (or <Code>src/app/page.tsx</Code>) with
          imports that match your project, and adds the page&apos;s theme. An existing page is kept unless you pass{" "}
          <Code>--overwrite</Code>; <Code>--out</Code> writes it somewhere else.
        </P>
        <P>
          A link to a site of several pages writes each page to its own file, so its links work as they did in the
          builder: <Code>/</Code> to <Code>app/page.tsx</Code>, <Code>/pricing</Code> to{" "}
          <Code>app/pricing/page.tsx</Code>. Pages that already exist are kept unless you pass{" "}
          <Code>--overwrite</Code>, and nothing is written until every page can be.
        </P>
      </Section>

      <Section>
        <H2 id="options">Options</H2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full border-collapse text-left text-sm">
            <tbody>
              {options.map(([flag, description]) => (
                <tr key={flag} className="border-b border-border last:border-0">
                  <th scope="row" className="px-4 py-3 align-top font-normal whitespace-nowrap">
                    <Code>{flag}</Code>
                  </th>
                  <td className="px-4 py-3 text-muted">{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section>
        <H2 id="config">blox.json</H2>
        <CodeBlock html={html.config} code={snippets.config} title="blox.json" />
        <P>
          <Code>dirs</Code> are where files are written. <Code>aliases</Code> are the import paths written into them;
          set it to <Code>{"{}"}</Code> for relative imports.
        </P>
      </Section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/docs/code-block";
import { Code, DocsHeader, H2, List, P, Section } from "@/components/docs/prose";
import { highlight } from "@/lib/highlight";

export const metadata: Metadata = {
  title: "MCP server",
  description: "Let Claude Code, Cursor, VS Code and other AI tools find, read and add Blox UI components.",
};

const server = { command: "npx", args: ["-y", "@bloxui/mcp@latest"] };

const snippets = {
  claude: "claude mcp add blox-ui -- npx -y @bloxui/mcp@latest",
  cursor: JSON.stringify({ mcpServers: { "blox-ui": server } }, null, 2),
  vscode: JSON.stringify({ servers: { "blox-ui": { type: "stdio", ...server } } }, null, 2),
  windows: JSON.stringify({ mcpServers: { "blox-ui": { command: "cmd", args: ["/c", ...[server.command, ...server.args]] } } }, null, 2),
};

const prompts = [
  "Add a login page using Blox UI.",
  "Which Blox UI component should I use for a searchable dropdown?",
  "Build a settings screen with Blox UI tabs, switches and a form.",
];

const tools = [
  ["search_components", "Finds components and blocks for what you describe, such as “modal” or “login page”."],
  ["list_components", "Lists everything, grouped by category, or only blocks or one category."],
  ["get_component_docs", "A component’s usage example and props, the same as its docs page."],
  ["get_component_source", "The source, with imports written for your project, optionally with what it imports."],
  ["get_install_command", "The CLI command to add components, and the other components and packages it brings in."],
  ["get_setup_instructions", "How to set up Blox UI in a project that does not use it yet."],
  ["get_page_sections", "The sections a landing page can be made of in the page builder, with their settings and limits."],
  ["create_page", "Turns the assistant’s page or site plan into a page builder link you can open and edit, and lists anything it had to fix."],
] as const;

export default async function McpPage() {
  const html = {
    claude: await highlight(snippets.claude, "bash"),
    cursor: await highlight(snippets.cursor, "json"),
    vscode: await highlight(snippets.vscode, "json"),
    windows: await highlight(snippets.windows, "json"),
  };

  return (
    <div className="space-y-10">
      <DocsHeader
        title="MCP server"
        description="Connect your AI coding tool to Blox UI. It can then search the components, read their docs and add them with the CLI, instead of guessing."
      />

      <Section>
        <H2 id="claude-code">Claude Code</H2>
        <CodeBlock html={html.claude} code={snippets.claude} />
      </Section>

      <Section>
        <H2 id="cursor">Cursor, Windsurf and Claude Desktop</H2>
        <P>
          Add the server to the tool’s MCP settings: <Code>.cursor/mcp.json</Code> in Cursor,{" "}
          <Code>~/.codeium/windsurf/mcp_config.json</Code> in Windsurf, and <Code>claude_desktop_config.json</Code> in
          Claude Desktop.
        </P>
        <CodeBlock html={html.cursor} code={snippets.cursor} title=".cursor/mcp.json" />
      </Section>

      <Section>
        <H2 id="vscode">VS Code</H2>
        <CodeBlock html={html.vscode} code={snippets.vscode} title=".vscode/mcp.json" />
      </Section>

      <Section>
        <H2 id="windows">On Windows</H2>
        <P>
          If the tool reports that it cannot start <Code>npx</Code>, run it through <Code>cmd</Code>:
        </P>
        <CodeBlock html={html.windows} code={snippets.windows} />
      </Section>

      <Section>
        <H2 id="use">Use it</H2>
        <P>Ask for UI in plain words and mention Blox UI:</P>
        <List>
          {prompts.map((prompt) => (
            <li key={prompt}>“{prompt}”</li>
          ))}
        </List>
        <P>
          The assistant looks up the components, reads how they work, and runs <Code>npx @bloxui/cli add</Code> for
          you. In a project without Blox UI, it runs <Code>init</Code> first.
        </P>
      </Section>

      <Section>
        <H2 id="pages">Make a page</H2>
        <P>Describe the page you want, for example:</P>
        <List>
          <li>“Make a landing page for BeanBox, a weekly coffee subscription, with Blox UI. Plans are $12 and $20 a month.”</li>
          <li>“Make a website for my gym with Blox UI: a home page, pricing, classes and contact.”</li>
        </List>
        <P>
          The assistant writes the page from the{" "}
          <Link href="/builder" className="font-medium text-brand-text underline-offset-4 hover:underline">
            page builder
          </Link>
          ’s sections and gives you a link to it. Open the link to see the page at any screen size, in light or dark,
          and change anything. A site of several pages shares one navbar and footer, and its pages link to each other. Then add it with <Code>npx @bloxui/cli page "&lt;link&gt;"</Code>, or start a new app with{" "}
          <Code>npx @bloxui/cli create my-site --page "&lt;link&gt;"</Code>.
        </P>
        <P>
          The page builder checks every page the same way it checks a shared link: unknown settings and unsafe links are
          left out, and the assistant is told what to fix. Settings it leaves out show example content, and the
          assistant is told which ones, so give it your real product details, prices and quotes. Nothing is stored:
          the whole page lives in the link.
        </P>
      </Section>

      <Section>
        <H2 id="tools">Tools</H2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full border-collapse text-left text-sm">
            <tbody>
              {tools.map(([name, description]) => (
                <tr key={name} className="border-b border-border last:border-0">
                  <th scope="row" className="px-4 py-3 align-top font-normal whitespace-nowrap">
                    <Code>{name}</Code>
                  </th>
                  <td className="px-4 py-3 text-muted">{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <P>
          Every tool only reads; <Code>create_page</Code> only makes a link. Files change only when the assistant runs
          the CLI, which your tool asks you to approve.
        </P>
      </Section>

      <Section>
        <H2 id="llms-txt">Without MCP</H2>
        <List>
          <li>
            <a href="/llms.txt" className="font-medium text-brand-text underline-offset-4 hover:underline">
              /llms.txt
            </a>{" "}
            lists every docs page for AI tools that read it.
          </li>
          <li>
            Every component page has a Markdown copy at the same address plus <Code>.md</Code>, and a{" "}
            <strong className="font-medium text-fg">Copy page</strong> menu to paste it into a chat.
          </li>
        </List>
      </Section>
    </div>
  );
}

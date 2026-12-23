# @bloxui/mcp

An [MCP](https://modelcontextprotocol.io) server for [Blox UI](https://bloxui-kit.vercel.app). It lets AI coding tools such as Claude Code, Cursor and VS Code search the components, read their docs and add them to your project with the CLI, instead of guessing.

Requires Node 18.17 or later.

## Add it to your tool

**Claude Code**

```bash
claude mcp add blox-ui -- npx -y @bloxui/mcp@latest
```

**Cursor** (`.cursor/mcp.json`), **Windsurf** and **Claude Desktop**

```json
{
  "mcpServers": {
    "blox-ui": { "command": "npx", "args": ["-y", "@bloxui/mcp@latest"] }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "blox-ui": { "type": "stdio", "command": "npx", "args": ["-y", "@bloxui/mcp@latest"] }
  }
}
```

On Windows, if the tool cannot start `npx`, use `"command": "cmd", "args": ["/c", "npx", "-y", "@bloxui/mcp@latest"]`.

Then ask for UI in plain words, for example "Add a login page using Blox UI".

## Tools

| Tool | Does |
|---|---|
| `search_components` | Finds components and blocks for what you describe, such as "modal" or "login page" |
| `list_components` | Lists everything by category, or only blocks or one category |
| `get_component_docs` | A component's usage example and props |
| `get_component_source` | The source, with imports written for your project, optionally with what it imports |
| `get_install_command` | The CLI command to add components, and what else it brings in |
| `get_setup_instructions` | How to set up Blox UI in a new project |
| `get_page_sections` | The sections a landing page can be made of in the page builder, with their settings and limits |
| `create_page` | Turns the assistant's page or site plan into a page builder link you can open and edit, and lists anything it had to fix |

Every tool only reads; `create_page` only makes a link, and nothing is stored on the site. Files change only when the assistant runs `@bloxui/cli`.

## Make a page

Ask for a page in plain words, for example "Make a landing page for BeanBox, a weekly coffee subscription, with Blox UI". The assistant writes it from the [page builder](https://bloxui-kit.vercel.app/builder)'s sections and gives you a link. Ask for a website ("a home page, pricing, classes and contact") and you get a site whose pages share one navbar and footer and link to each other. Open it to see and change the page, then add it with `npx @bloxui/cli page "<link>"` or start a new app with `npx @bloxui/cli create my-site --page "<link>"`.

## Options

| Option | Does |
|---|---|
| `--registry <url>` | Use another registry, a URL or a local folder (also `BLOX_REGISTRY`) |

Full guide: [bloxui-kit.vercel.app/docs/mcp](https://bloxui-kit.vercel.app/docs/mcp)

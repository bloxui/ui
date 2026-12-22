# @bloxui/mcp

## 0.0.3

### Patch Changes

- f79582b: Point assistants at the page builder's `blox page` and `blox create --page` commands, and leave out the preview link for templates that have no preview page.

## 0.0.2

### Patch Changes

- The server instructions now tell AI tools how to bring components a project already has up to date with `blox diff` and `blox update`.

## 0.0.1

### Patch Changes

- ed06e2e: First release of the Blox UI MCP server. AI coding tools such as Claude Code, Cursor and VS Code can search the components and blocks, read their docs and source with the project's import paths, and get the CLI command that adds them with everything they need.
- ff227d4: Find templates in search. Their docs give the `create` command, and asking for a template's source or install command explains how to start one instead.

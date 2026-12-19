#!/usr/bin/env node
/**
 * blox-mcp: an MCP server over stdio that lets AI coding tools find, read and install
 * Blox UI components.
 *
 *   blox-mcp                     use the public registry
 *   blox-mcp --registry <url>    use another registry, a URL or a local folder
 *
 * BLOX_REGISTRY sets the registry too. Nothing may be printed to stdout: it carries the protocol.
 */

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createRegistry, DEFAULT_REGISTRY } from "../src/registry.mjs";
import { createServer } from "../src/server.mjs";

const args = process.argv.slice(2);
if (args.includes("-h") || args.includes("--help")) {
  process.stderr.write(`Usage: blox-mcp [--registry <url or folder>]\n\nAn MCP server for Blox UI. Add it to your AI tool; see https://bloxui-kit.vercel.app/docs/mcp\n`);
  process.exit(0);
}

const flag = args.indexOf("--registry");
const source = (flag !== -1 && args[flag + 1]) || process.env.BLOX_REGISTRY || DEFAULT_REGISTRY;

const server = createServer({ registry: createRegistry(source) });
await server.connect(new StdioServerTransport());
process.stderr.write(`Blox UI MCP server running (registry: ${source})\n`);

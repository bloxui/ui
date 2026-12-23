import { pageSections } from "@/lib/page-builder/check";

/**
 * Every section the page builder offers, with its settings, limits and defaults, as JSON. The
 * Blox UI MCP server reads it so an AI assistant can write a page plan for /builder/link.
 */
export function GET() {
  return Response.json(pageSections(), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      // Changes only with a deploy, which clears the CDN copy.
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}

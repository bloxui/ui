import type { NextRequest } from "next/server";
import { createPageLink } from "@/lib/page-builder/check";

/** A plan bigger than this is not a page. */
const MAX_BODY = 200_000;

/**
 * Turns a page plan (POST { sections: [{ type, props }], theme? }) into a page builder link, the
 * page's code, and notes on anything that had to be left out or changed. Used by the Blox UI MCP
 * server, so an AI assistant can make a page that people then edit in the builder. Nothing is
 * stored: the whole page lives in the link.
 */
export async function POST(request: NextRequest) {
  const headers = { "Cache-Control": "no-store" };
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY) return Response.json({ error: "The page plan is too big." }, { status: 413, headers });

  const text = await request.text();
  if (text.length > MAX_BODY) return Response.json({ error: "The page plan is too big." }, { status: 413, headers });
  let plan: unknown;
  try {
    plan = JSON.parse(text);
  } catch {
    return Response.json({ error: 'Send the page plan as JSON: { "sections": [{ "type": "hero-section", "props": {} }] }.' }, { status: 400, headers });
  }

  const { status, body } = await createPageLink(plan, request.nextUrl.origin);
  return Response.json(body, { status, headers });
}

import type { NextRequest } from "next/server";
import { decodePage, pageBlocks, pageCode } from "@/lib/page-builder/page";
import { parseTheme, themeQuery } from "@/lib/theme";

const headers = {
  "Access-Control-Allow-Origin": "*",
  // The output depends only on the query; a new deploy clears the CDN copy.
  "Cache-Control": "public, max-age=3600, s-maxage=86400",
};

/**
 * A page from the builder for `blox page <link>` and `blox create --page <link>`. Takes the same
 * query as a share link (/builder?page=…&hue=…). The code imports from "~blocks/" and "~lib/",
 * which the CLI points at the project's own folders.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const value = params.get("page");
  const page = value ? await decodePage(value) : null;
  if (!page) {
    return Response.json({ error: "This is not a page builder link. Copy it again from the page builder." }, { status: 400, headers });
  }
  const theme = themeQuery(parseTheme(params));
  return Response.json(
    {
      blocks: pageBlocks(page),
      code: pageCode(page, { blocks: "~blocks", lib: "~lib" }),
      ...(theme ? { theme } : {}),
    },
    { headers },
  );
}

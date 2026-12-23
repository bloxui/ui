import type { NextRequest } from "next/server";
import { pageCode } from "@/lib/page-builder/page";
import { decodeSite, isSinglePage, pageOf, siteBlocks, siteFiles } from "@/lib/page-builder/site";
import { parseTheme, themeQuery } from "@/lib/theme";

const headers = {
  "Access-Control-Allow-Origin": "*",
  // The output depends only on the query; a new deploy clears the CDN copy.
  "Cache-Control": "public, max-age=3600, s-maxage=86400",
};

/**
 * A page or a site from the builder for `blox page <link>` and `blox create --page <link>`.
 * Takes the same query as a share link (/builder?page=…&hue=…). The code imports from
 * "~blocks/" and "~lib/", which the CLI points at the project's own folders.
 *
 * `code` is always the home page, so a CLI from before sites still writes that. A site of more
 * than one page also lists every page in `pages`, each with the file it goes in under app/.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const value = params.get("page");
  const site = value ? await decodeSite(value) : null;
  if (!site) {
    return Response.json({ error: "This is not a page builder link. Copy it again from the page builder." }, { status: 400, headers });
  }
  const theme = themeQuery(parseTheme(params));
  const options = { blocks: "~blocks", lib: "~lib" };
  return Response.json(
    {
      blocks: siteBlocks(site),
      code: pageCode(pageOf(site, 0), options),
      ...(isSinglePage(site) ? {} : { pages: siteFiles(site, options).map(({ name, path, file, code }) => ({ name, path, file, code })) }),
      ...(theme ? { theme } : {}),
    },
    { headers },
  );
}

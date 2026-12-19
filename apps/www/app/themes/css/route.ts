import type { NextRequest } from "next/server";
import { SITE } from "@/lib/markdown";
import { parseTheme, themeCss, themeQuery } from "@/lib/theme";

/**
 * A theme from the builder as CSS, for `blox theme <link>`. Takes the same query as a share
 * link (/themes?hue=150&gray=stone…). Unknown or out-of-range values fall back to the default.
 */
export function GET(request: NextRequest) {
  const theme = parseTheme(request.nextUrl.searchParams);
  const query = themeQuery(theme);
  const css = themeCss(theme, { comment: `Blox UI theme: ${SITE}/themes${query ? `?${query}` : ""}` });
  return new Response(css, {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      // The output depends only on the query; a new deploy clears the CDN copy.
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}

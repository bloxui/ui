import { cn } from "@blox-ui/ui";

/** A template page's screenshot, in light or dark to match the site. */
export function TemplateShot({
  name,
  page,
  alt,
  priority = false,
  className,
}: {
  name: string;
  /** The file stem, e.g. "overview". */
  page: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const props = { width: 1440, height: 900, loading: priority ? ("eager" as const) : ("lazy" as const), decoding: "async" as const };
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- static screenshots, already sized and compressed */}
      <img {...props} src={`/templates/${name}/${page}-light.webp`} alt={alt} className={cn("block h-auto w-full dark:hidden", className)} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...props} src={`/templates/${name}/${page}-dark.webp`} alt={alt} className={cn("hidden h-auto w-full dark:block", className)} />
    </>
  );
}

/** "/" → "overview", "/orders" → "orders": how the screenshot files are named. */
export function shotName(path: string) {
  return path === "/" ? "overview" : path.slice(1).replaceAll("/", "-");
}

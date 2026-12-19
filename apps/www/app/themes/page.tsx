import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeBuilder } from "@/components/themes/theme-builder";

export const metadata: Metadata = {
  title: "Theme builder",
  description: "Make a Blox UI theme: brand colour, grays, corners, font and shadows. Preview it on real components and screens, then add it with the CLI.",
};

export default function ThemesPage() {
  return (
    <>
      <SiteHeader />
      <main id="content" className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6">
        <header className="max-w-2xl space-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Theme builder</h1>
          <p className="text-lg text-muted">
            Pick a colour, grays, corners, font and shadows. The whole page and real screens update as you go, in light
            and dark mode. Share the link, or add the theme to your project with one command.
          </p>
          <p className="text-sm text-muted">
            Every value is a CSS variable.{" "}
            <Link href="/docs/theming" className="font-medium text-brand-text underline-offset-4 hover:underline">
              Read how theming works
            </Link>
            .
          </p>
        </header>
        <ThemeBuilder />
      </main>
      <SiteFooter />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PageBuilder } from "@/components/page-builder/page-builder";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Page builder",
  description:
    "Build a landing page from Blox UI blocks: pick sections, edit their text, choose a theme, then start a Next.js app with it or copy the code.",
};

export default function BuilderPage() {
  return (
    <>
      <SiteHeader />
      <main id="content" className="mx-auto max-w-[96rem] space-y-6 px-4 py-10 sm:px-6">
        <header className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Page builder</h1>
          <p className="text-lg text-muted">
            Put a page together from Blox UI blocks: add sections, move them, change their text and links, and pick a
            theme. Then start a Next.js app with it, add it to your project, or copy the code.
          </p>
          <p className="text-sm text-muted">
            The link in the address bar always opens this page as it is now. You can also{" "}
            <Link href="/docs/mcp#pages" className="font-medium text-brand-text underline-offset-4 hover:underline">
              ask your AI assistant to make one
            </Link>
            .{" "}
            <Link href="/blocks" className="font-medium text-brand-text underline-offset-4 hover:underline">
              See every block
            </Link>
            .
          </p>
        </header>
        <PageBuilder />
      </main>
      <SiteFooter />
    </>
  );
}

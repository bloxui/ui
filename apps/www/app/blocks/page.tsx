import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BlocksGallery } from "@/components/blocks-gallery";

export const metadata: Metadata = {
  title: "Blocks",
  description: "Ready-made screens composed from Blox UI components.",
};

export default function BlocksPage() {
  return (
    <>
    <SiteHeader />
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Blocks</h1>
          <p className="text-muted">Browse ready-made screens, preview them, and open one to try it.</p>
        </div>
      </header>

      <BlocksGallery />
    </main>
    <SiteFooter />
    </>
  );
}

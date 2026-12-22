import type { Metadata } from "next";
import { PagePreview } from "@/components/page-builder/page-preview";

export const metadata: Metadata = {
  title: "Page builder preview",
  robots: { index: false },
};

/** The page builder's preview frame: the page being built, with nothing of the site around it. */
export default function PageBuilderPreview() {
  return <PagePreview />;
}

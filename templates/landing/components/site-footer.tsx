"use client";

import { FooterBlock } from "@/components/blocks/footer";
import { footerColumns, site, socialLinks } from "@/lib/content";

export function SiteFooter() {
  return (
    <FooterBlock
      brand={site.name}
      tagline={site.tagline}
      columns={footerColumns}
      socialLinks={socialLinks}
      onSubscribe={async () => {
        // Replace with a request to your newsletter provider. Throw to show an error.
        await new Promise((resolve) => setTimeout(resolve, 600));
      }}
    />
  );
}

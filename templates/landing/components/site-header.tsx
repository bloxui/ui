"use client";

import { usePathname } from "next/navigation";
import { NavbarBlock } from "@/components/blocks/navbar";
import { navLinks, site } from "@/lib/content";

/** The navbar, with the link for the page you are on marked as current. */
export function SiteHeader() {
  const pathname = usePathname();
  // Blog posts count as the blog.
  const current = navLinks.find((link) => link.href !== "/" && !link.href.includes("#") && (pathname === link.href || pathname.startsWith(`${link.href}/`)));
  return (
    <NavbarBlock
      brand={site.name}
      links={navLinks}
      currentHref={current?.href}
      signInHref="/contact"
      ctaLabel="Start free trial"
      ctaHref="/contact"
    />
  );
}

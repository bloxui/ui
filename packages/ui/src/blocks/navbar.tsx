"use client";

import * as React from "react";
import { Button } from "../components/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../components/sheet";
import { cn } from "../lib/cn";
import { MenuIcon } from "../lib/icons";

export interface NavbarLink {
  label: string;
  href: string;
}

export interface NavbarBlockProps {
  /** The product name, shown next to its mark. */
  brand?: string;
  /** Where the brand links to. */
  brandHref?: string;
  links?: NavbarLink[];
  /** The href of the page being shown, so its link is marked as current. */
  currentHref?: string;
  signInLabel?: string;
  signInHref?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

const defaultLinks: NavbarLink[] = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "Blog", href: "#blog" },
  { label: "Docs", href: "#docs" },
];

/** A sticky site header with links, sign in and a main action; the links move into a sheet on phones. */
export function NavbarBlock({
  brand = "Nimbus",
  brandHref = "/",
  links = defaultLinks,
  currentHref,
  signInLabel = "Sign in",
  signInHref = "#sign-in",
  ctaLabel = "Start free trial",
  ctaHref = "#get-started",
}: NavbarBlockProps) {
  const linkClass = (href: string) =>
    cn(
      "rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
      href === currentHref ? "text-fg" : "text-muted hover:text-fg",
    );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <a href={brandHref} className="flex items-center gap-2.5 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-brand-fg">
            {brand.charAt(0)}
          </span>
          {brand}
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((link, index) => (
              <li key={`${index}-${link.label}`}>
                <a href={link.href} aria-current={link.href === currentHref ? "page" : undefined} className={linkClass(link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" tone="neutral" className="hidden sm:inline-flex">
            <a href={signInHref}>{signInLabel}</a>
          </Button>
          <Button asChild className="hidden sm:inline-flex">
            <a href={ctaHref}>{ctaLabel}</a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" tone="neutral" iconOnly aria-label="Open menu" className="md:hidden">
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" size="sm" aria-describedby={undefined}>
              <SheetHeader>
                <SheetTitle>{brand}</SheetTitle>
              </SheetHeader>
              <nav aria-label="Main" className="flex flex-1 flex-col gap-6 overflow-y-auto px-(--dialog-pad) pb-(--dialog-pad)">
                <ul className="grid gap-1">
                  {links.map((link, index) => (
                    <li key={`${index}-${link.label}`}>
                      <SheetClose asChild>
                        <a
                          href={link.href}
                          aria-current={link.href === currentHref ? "page" : undefined}
                          className={cn(linkClass(link.href), "block px-2 text-base")}
                        >
                          {link.label}
                        </a>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto grid gap-2">
                  <Button asChild variant="outline" tone="neutral" fullWidth>
                    <a href={signInHref}>{signInLabel}</a>
                  </Button>
                  <Button asChild fullWidth>
                    <a href={ctaHref}>{ctaLabel}</a>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

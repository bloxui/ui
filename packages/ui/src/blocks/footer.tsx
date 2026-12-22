"use client";

import * as React from "react";
import { Button } from "../components/button";
import { Input } from "../components/input";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterBlockProps {
  brand?: string;
  brandHref?: string;
  tagline?: string;
  columns?: FooterColumn[];
  /** Links in the bottom row, e.g. social profiles. */
  socialLinks?: FooterLink[];
  /** Shows the newsletter signup. */
  newsletter?: boolean;
  /** Called with the email when someone subscribes. A rejected promise shows an error. */
  onSubscribe?: (email: string) => void | Promise<void>;
  /** Shown after the brand, e.g. "2026 Nimbus Inc." Defaults to the current year and the brand. */
  copyright?: string;
}

const defaultColumns: FooterColumn[] = [
  { title: "Product", links: [{ label: "Features", href: "#features" }, { label: "Pricing", href: "#pricing" }, { label: "Changelog", href: "#changelog" }, { label: "Integrations", href: "#integrations" }] },
  { title: "Company", links: [{ label: "About", href: "#about" }, { label: "Customers", href: "#customers" }, { label: "Careers", href: "#careers" }, { label: "Blog", href: "#blog" }] },
  { title: "Resources", links: [{ label: "Docs", href: "#docs" }, { label: "Guides", href: "#guides" }, { label: "API reference", href: "#api" }, { label: "Status", href: "#status" }] },
  { title: "Legal", links: [{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }, { label: "Security", href: "#security" }, { label: "DPA", href: "#dpa" }] },
];

const defaultSocial: FooterLink[] = [
  { label: "GitHub", href: "#github" },
  { label: "LinkedIn", href: "#linkedin" },
  { label: "X", href: "#x" },
];

const linkClass = "rounded-sm text-sm text-muted transition-colors outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring";

function Newsletter({ onSubscribe }: { onSubscribe?: (email: string) => void | Promise<void> }) {
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const id = React.useId();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setError("");
    setPending(true);
    try {
      await onSubscribe?.(email);
      setDone(true);
      form.reset();
    } catch {
      setError("We couldn’t subscribe you. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-2">
      <label htmlFor={`${id}-email`} className="text-sm font-semibold">
        Get product news once a month
      </label>
      <div className="flex gap-2">
        <Input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          invalid={Boolean(error)}
          aria-describedby={`${id}-message`}
          className="min-w-0 flex-1"
        />
        <Button type="submit" loading={pending}>Subscribe</Button>
      </div>
      <p id={`${id}-message`} role={error ? "alert" : "status"} className={error ? "text-sm text-danger-text" : "text-sm text-muted"}>
        {error || (done ? "Thanks! Check your inbox to confirm." : "No spam. Unsubscribe any time.")}
      </p>
    </form>
  );
}

/** A site footer with link columns, an optional newsletter signup, social links and a copyright line. */
export function FooterBlock({
  brand = "Nimbus",
  brandHref = "/",
  tagline = "Product analytics that respects your users.",
  columns = defaultColumns,
  socialLinks = defaultSocial,
  newsletter = true,
  onSubscribe,
  copyright,
}: FooterBlockProps) {
  return (
    <footer className="border-t border-border bg-sunken px-4 pt-16 pb-10 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-sm space-y-6">
            <div className="space-y-3">
              <a href={brandHref} className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-brand-fg">
                  {brand.charAt(0)}
                </span>
                {brand}
              </a>
              {tagline ? <p className="text-sm text-muted">{tagline}</p> : null}
            </div>
            {newsletter ? <Newsletter onSubscribe={onSubscribe} /> : null}
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((column, columnIndex) => (
              <div key={`${columnIndex}-${column.title}`} className="space-y-3">
                <h2 className="text-sm font-semibold">{column.title}</h2>
                <ul className="space-y-2.5">
                  {column.links.map((link, index) => (
                    <li key={`${index}-${link.label}`}>
                      <a href={link.href} className={linkClass}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex flex-col-reverse gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">© {copyright ?? `${new Date().getFullYear()} ${brand}`}. All rights reserved.</p>
          {socialLinks.length ? (
            <ul aria-label="Social" className="flex gap-5">
              {socialLinks.map((link, index) => (
                <li key={`${index}-${link.label}`}>
                  <a href={link.href} className={linkClass}>{link.label}</a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  );
}

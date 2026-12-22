"use client";

import * as React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/accordion";

export interface FaqItem {
  question: string;
  answer: React.ReactNode;
}

export interface FaqBlockProps {
  id?: string;
  title?: string;
  description?: string;
  items?: FaqItem[];
  contactLabel?: string;
  /** Where people go when their question is not answered. Pass null to hide the link. */
  contactHref?: string | null;
}

const defaultItems: FaqItem[] = [
  { question: "How long does setup take?", answer: "Most teams send their first events within ten minutes: add the script tag or install the SDK, and data shows up right away. Importing history from another tool takes about an hour." },
  { question: "Do I need a cookie banner?", answer: "No. Nimbus sets no cookies and stores no personal data, so in most countries you can measure without asking for consent. We still give you a data processing agreement." },
  { question: "What happens when I go over my plan’s events?", answer: "Nothing breaks. We keep collecting, let you know, and suggest the plan that fits. You are never charged for overage without agreeing to it first." },
  { question: "Can I export my data?", answer: "Yes, any time. Download any chart as CSV, query everything over the API, or stream raw events to your own warehouse on the Business plan." },
  { question: "Is there a free trial?", answer: "Every paid plan starts with 14 days free, no card needed. The Starter plan is free for good, up to 10,000 events a month." },
  { question: "Can I cancel any time?", answer: "Yes. Cancel from your settings in two clicks. You keep access until the end of the period you paid for, and you can export everything first." },
];

/** Common questions as an accordion, next to a heading and a way to get in touch. */
export function FaqBlock({
  id = "faq",
  title = "Frequently asked questions",
  description = "Everything you need to know about the product and billing.",
  items = defaultItems,
  contactLabel = "Contact our team",
  contactHref = "#contact",
}: FaqBlockProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <header className="space-y-4">
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
          {contactHref ? (
            <p className="text-sm text-muted">
              Can’t find your answer?{" "}
              <a href={contactHref} className="rounded-sm font-medium text-brand-text underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                {contactLabel}
              </a>
            </p>
          ) : null}
        </header>
        <Accordion type="single" collapsible defaultValue="item-0" className="border-t border-border">
          {items.map((item, index) => (
            <AccordionItem key={`${index}-${item.question}`} value={`item-${index}`}>
              <AccordionTrigger headingLevel="h3" className="text-base">{item.question}</AccordionTrigger>
              <AccordionContent className="text-base leading-7">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

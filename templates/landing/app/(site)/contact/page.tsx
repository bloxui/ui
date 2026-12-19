import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm, ContactFormForPlan } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about plans, a demo for your team, or help with something tricky? Write to us.",
};

export default function ContactPage() {
  return (
    // The chosen plan is read from the address in the browser; until then the empty form shows.
    <Suspense fallback={<ContactForm />}>
      <ContactFormForPlan />
    </Suspense>
  );
}

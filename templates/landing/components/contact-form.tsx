"use client";

import { useSearchParams } from "next/navigation";
import { ContactBlock, type ContactValues } from "@/components/blocks/contact";
import { site } from "@/lib/content";

/** The contact form. */
export function ContactForm({ defaultValues }: { defaultValues?: Partial<ContactValues> }) {
  return (
    <ContactBlock
      email={site.email}
      phone={site.phone}
      address={site.address}
      defaultValues={defaultValues}
      onSubmit={async () => {
        // Replace with a request to your API or form service. Throw to show an error.
        await new Promise((resolve) => setTimeout(resolve, 800));
      }}
    />
  );
}

/** The contact form, starting with the plan chosen on the pricing page (?plan=Growth&billing=yearly). */
export function ContactFormForPlan() {
  const params = useSearchParams();
  const plan = params.get("plan");
  const billing = params.get("billing") === "monthly" ? "monthly" : "yearly";
  return <ContactForm defaultValues={plan ? { topic: "Sales", message: `I'd like to start the ${plan} plan, billed ${billing}.` } : undefined} />;
}

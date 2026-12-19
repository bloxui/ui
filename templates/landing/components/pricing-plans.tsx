"use client";

import { useRouter } from "next/navigation";
import { PricingBlock } from "@/components/blocks/pricing";
import { plans } from "@/lib/content";

/** The pricing table; choosing a plan goes to the contact page with the plan filled in. */
export function PricingPlans() {
  const router = useRouter();
  return (
    <PricingBlock
      eyebrow="Pricing"
      title="Pay for what you measure"
      description="Start free, then choose the plan that fits your traffic. Every paid plan has a 14-day free trial."
      plans={plans}
      // Replace with your sign-up or checkout.
      onSelectPlan={(plan, interval) => router.push(`/contact?plan=${encodeURIComponent(plan)}&billing=${interval}`)}
    />
  );
}

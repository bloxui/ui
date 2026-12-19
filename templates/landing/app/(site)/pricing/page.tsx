import type { Metadata } from "next";
import { CtaBlock } from "@/components/blocks/cta";
import { FaqBlock } from "@/components/blocks/faq";
import { PricingPlans } from "@/components/pricing-plans";
import { pricingFaq } from "@/lib/content";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Start free, then pay for the events you use. Every paid plan has a 14-day free trial.",
};

export default function PricingPage() {
  return (
    <>
      <PricingPlans />
      <FaqBlock title="Pricing questions" description="Plans, trials, limits and billing." items={pricingFaq} contactHref="/contact" />
      <CtaBlock title="Not sure which plan fits?" description="Tell us about your product and traffic, and we will suggest a plan. No sales pitch." primaryLabel="Talk to us" primaryHref="/contact" secondaryHref={null} note="" />
    </>
  );
}

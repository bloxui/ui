import { BentoGridBlock } from "@/components/blocks/bento-grid";
import { CtaBlock } from "@/components/blocks/cta";
import { FaqBlock } from "@/components/blocks/faq";
import { FeaturesBlock } from "@/components/blocks/features";
import { HeroSectionBlock } from "@/components/blocks/hero-section";
import { LogoCloudBlock } from "@/components/blocks/logo-cloud";
import { StatsBlock } from "@/components/blocks/stats";
import { TestimonialsBlock } from "@/components/blocks/testimonials";
import { ProductPreview } from "@/components/product-preview";
import { features, hero, homeFaq, logos, site, stats, testimonials } from "@/lib/content";

export default function HomePage() {
  return (
    <>
      <HeroSectionBlock {...hero} visual={<ProductPreview />} />
      <LogoCloudBlock logos={logos} />
      <FeaturesBlock features={features} />
      <BentoGridBlock />
      <StatsBlock stats={stats} />
      <TestimonialsBlock title={`Teams that ship faster with ${site.name}`} testimonials={testimonials} />
      <FaqBlock items={homeFaq} contactHref="/contact" />
      <CtaBlock primaryHref="/contact" secondaryHref="/pricing" secondaryLabel="See pricing" />
    </>
  );
}

/**
 * No JSX here, so tests outside the site can load it with any JSX setting.
 *
 * The page builder's sections as real blocks: stored settings become the props the generated
 * code passes, so the preview shows exactly what the code renders.
 */

import { createElement, type ComponentType } from "react";
import { BentoGridBlock, bentoVisuals } from "@blox-ui/ui/blocks/bento-grid";
import { BlogPostsBlock } from "@blox-ui/ui/blocks/blog-posts";
import { ChangelogBlock } from "@blox-ui/ui/blocks/changelog";
import { ComparisonBlock } from "@blox-ui/ui/blocks/comparison";
import { ContactBlock } from "@blox-ui/ui/blocks/contact";
import { ContentBlock } from "@blox-ui/ui/blocks/content";
import { CtaBlock } from "@blox-ui/ui/blocks/cta";
import { FaqBlock } from "@blox-ui/ui/blocks/faq";
import { FeaturesBlock } from "@blox-ui/ui/blocks/features";
import { FooterBlock } from "@blox-ui/ui/blocks/footer";
import { HeroSectionBlock } from "@blox-ui/ui/blocks/hero-section";
import { LogoCloudBlock } from "@blox-ui/ui/blocks/logo-cloud";
import { NavbarBlock } from "@blox-ui/ui/blocks/navbar";
import { NewsletterBlock } from "@blox-ui/ui/blocks/newsletter";
import { PricingBlock } from "@blox-ui/ui/blocks/pricing";
import { StatsBlock } from "@blox-ui/ui/blocks/stats";
import { StepsBlock } from "@blox-ui/ui/blocks/steps";
import { TeamBlock } from "@blox-ui/ui/blocks/team";
import { TestimonialsBlock } from "@blox-ui/ui/blocks/testimonials";
import * as Icons from "@blox-ui/ui/lib/icons";
import { FEATURE_ICONS, type BlockType, type FieldValue, type Values } from "./blocks";

// Each block takes its own props; the builder only ever passes props its fields describe.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const BLOCK_COMPONENTS: Record<BlockType, ComponentType<any>> = {
  navbar: NavbarBlock,
  "hero-section": HeroSectionBlock,
  "logo-cloud": LogoCloudBlock,
  features: FeaturesBlock,
  "bento-grid": BentoGridBlock,
  stats: StatsBlock,
  testimonials: TestimonialsBlock,
  pricing: PricingBlock,
  faq: FaqBlock,
  cta: CtaBlock,
  contact: ContactBlock,
  "blog-posts": BlogPostsBlock,
  team: TeamBlock,
  steps: StepsBlock,
  comparison: ComparisonBlock,
  newsletter: NewsletterBlock,
  changelog: ChangelogBlock,
  content: ContentBlock,
  footer: FooterBlock,
};

const iconComponents = Icons as unknown as Record<string, ComponentType>;

/** A section's settings as the props its block takes. */
export function blockProps(type: BlockType, values: Values): Record<string, unknown> {
  const props: Record<string, unknown> = { ...values };
  if (type === "features" && Array.isArray(values.features)) {
    props.features = values.features.map((item) => {
      const feature = item as Values;
      const name = feature.icon as keyof typeof FEATURE_ICONS | undefined;
      const Icon = name && FEATURE_ICONS[name] ? iconComponents[FEATURE_ICONS[name].component] : undefined;
      return { ...feature, icon: Icon ? createElement(Icon) : undefined };
    });
  }
  if (type === "bento-grid" && Array.isArray(values.items)) {
    props.items = values.items.map((item) => {
      const tile = item as Values;
      const visual = tile.visual as keyof typeof bentoVisuals | undefined;
      return { ...tile, visual: visual ? bentoVisuals[visual] : undefined };
    });
  }
  return props;
}

export type { FieldValue };

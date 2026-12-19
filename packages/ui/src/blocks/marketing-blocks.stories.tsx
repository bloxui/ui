import type { Meta, StoryObj } from "@storybook/react-vite";
import { BentoGridBlock } from "./bento-grid";
import { BlogPostsBlock } from "./blog-posts";
import { ContactBlock } from "./contact";
import { CtaBlock } from "./cta";
import { FaqBlock } from "./faq";
import { FeaturesBlock } from "./features";
import { FooterBlock } from "./footer";
import { HeroSectionBlock } from "./hero-section";
import { LogoCloudBlock } from "./logo-cloud";
import { NavbarBlock } from "./navbar";
import { StatsBlock } from "./stats";
import { TestimonialsBlock } from "./testimonials";

const meta = {
  title: "Blocks/Marketing",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Every marketing block stacked, the way a landing page uses them. */
export const LandingPage: Story = {
  render: () => (
    <>
      <NavbarBlock />
      <HeroSectionBlock />
      <LogoCloudBlock />
      <FeaturesBlock />
      <BentoGridBlock />
      <StatsBlock />
      <TestimonialsBlock />
      <FaqBlock />
      <CtaBlock />
      <FooterBlock onSubscribe={() => wait(600)} />
    </>
  ),
};

export const Navbar: Story = { render: () => <NavbarBlock currentHref="#pricing" /> };
export const Features: Story = { render: () => <FeaturesBlock /> };
export const BentoGrid: Story = { render: () => <BentoGridBlock /> };
export const LogoCloud: Story = { render: () => <LogoCloudBlock /> };
export const Testimonials: Story = { render: () => <TestimonialsBlock /> };
export const Stats: Story = { render: () => <StatsBlock /> };
export const Faq: Story = { render: () => <FaqBlock /> };
export const Cta: Story = { render: () => <CtaBlock /> };
export const Footer: Story = { render: () => <FooterBlock onSubscribe={() => wait(600)} /> };
export const BlogPosts: Story = { render: () => <BlogPostsBlock /> };

export const Contact: Story = {
  render: () => (
    <ContactBlock
      onSubmit={async ({ message }) => {
        await wait(800);
        if (message.toLowerCase().includes("fail")) throw new Error("Server error");
      }}
    />
  ),
};

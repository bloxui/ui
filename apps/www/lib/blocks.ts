import type { ComponentType } from "react";
import { AnalyticsBlock } from "@blox-ui/ui/blocks/analytics";
import { DashboardBlock } from "@blox-ui/ui/blocks/dashboard";
import { ErrorPageBlock } from "@blox-ui/ui/blocks/error-page";
import { ForgotPasswordBlock } from "@blox-ui/ui/blocks/forgot-password";
import { HeroSectionBlock } from "@blox-ui/ui/blocks/hero-section";
import { KanbanBoardBlock } from "@blox-ui/ui/blocks/kanban-board";
import { LoginBlock } from "@blox-ui/ui/blocks/login";
import { NotFoundBlock } from "@blox-ui/ui/blocks/not-found";
import { OTPVerifyBlock } from "@blox-ui/ui/blocks/otp-verify";
import { PricingBlock } from "@blox-ui/ui/blocks/pricing";
import { ProfileBlock } from "@blox-ui/ui/blocks/profile";
import { SettingsBlock } from "@blox-ui/ui/blocks/settings";
import { SignupBlock } from "@blox-ui/ui/blocks/signup";
import { NavbarBlock } from "@blox-ui/ui/blocks/navbar";
import { FeaturesBlock } from "@blox-ui/ui/blocks/features";
import { BentoGridBlock } from "@blox-ui/ui/blocks/bento-grid";
import { LogoCloudBlock } from "@blox-ui/ui/blocks/logo-cloud";
import { TestimonialsBlock } from "@blox-ui/ui/blocks/testimonials";
import { StatsBlock } from "@blox-ui/ui/blocks/stats";
import { FaqBlock } from "@blox-ui/ui/blocks/faq";
import { CtaBlock } from "@blox-ui/ui/blocks/cta";
import { FooterBlock } from "@blox-ui/ui/blocks/footer";
import { ContactBlock } from "@blox-ui/ui/blocks/contact";
import { BlogPostsBlock } from "@blox-ui/ui/blocks/blog-posts";
import { TeamBlock } from "@blox-ui/ui/blocks/team";
import { StepsBlock } from "@blox-ui/ui/blocks/steps";
import { ComparisonBlock } from "@blox-ui/ui/blocks/comparison";
import { NewsletterBlock } from "@blox-ui/ui/blocks/newsletter";
import { ChangelogBlock } from "@blox-ui/ui/blocks/changelog";
import { ContentBlock } from "@blox-ui/ui/blocks/content";

export interface BlockEntry {
  title: string;
  description: string;
  category: "Auth" | "App" | "Marketing" | "Pages";
  /** Name of the item in the registry. */
  registryName: string;
  Component: ComponentType;
}

export const blocks: Record<string, BlockEntry> = {
  login: {
    title: "Login",
    description: "A sign-in card with validation, a loading state and an error message.",
    category: "Auth",
    registryName: "block-login",
    Component: LoginBlock,
  },
  signup: {
    title: "Signup",
    description: "A sign-up card with a password strength meter and a terms checkbox.",
    category: "Auth",
    registryName: "block-signup",
    Component: SignupBlock,
  },
  settings: {
    title: "Settings",
    description: "An account settings page with profile, notifications and delete account.",
    category: "App",
    registryName: "block-settings",
    Component: SettingsBlock,
  },
  dashboard: {
    title: "Dashboard",
    description: "An app shell with a sidebar, stat cards, a chart and an orders table.",
    category: "App",
    registryName: "block-dashboard",
    Component: DashboardBlock,
  },
  analytics: {
    title: "Analytics",
    description: "KPIs with sparklines, traffic by source, devices and top pages, for 7, 30 or 90 days.",
    category: "App",
    registryName: "block-analytics",
    Component: AnalyticsBlock,
  },
  "not-found": {
    title: "404 page",
    description: "A not-found page with a way back and a few useful links.",
    category: "Pages",
    registryName: "block-not-found",
    Component: NotFoundBlock,
  },
  "error-page": {
    title: "Error page",
    description: "An error page for any status code, with retry and a support reference.",
    category: "Pages",
    registryName: "block-error-page",
    Component: ErrorPageBlock,
  },
  "forgot-password": {
    title: "Forgot password",
    description: "A password reset form with email validation and a clear confirmation state.",
    category: "Auth",
    registryName: "block-forgot-password",
    Component: ForgotPasswordBlock,
  },
  "otp-verify": {
    title: "OTP verification",
    description: "A six-digit email verification step with paste, autofill and resend affordances.",
    category: "Auth",
    registryName: "block-otp-verify",
    Component: OTPVerifyBlock,
  },
  pricing: {
    title: "Pricing",
    description: "Three responsive pricing tiers with monthly and yearly billing options.",
    category: "Marketing",
    registryName: "block-pricing",
    Component: PricingBlock,
  },
  "hero-section": {
    title: "Hero section",
    description: "A responsive marketing hero with a prominent message and clear actions.",
    category: "Marketing",
    registryName: "block-hero-section",
    Component: HeroSectionBlock,
  },
  "kanban-board": {
    title: "Kanban board",
    description: "A sprint board with keyboard-accessible cards you can move between columns.",
    category: "App",
    registryName: "block-kanban-board",
    Component: KanbanBoardBlock,
  },
  profile: {
    title: "Profile",
    description: "An editable profile page for personal details, bio and account identity.",
    category: "App",
    registryName: "block-profile",
    Component: ProfileBlock,
  },
  "navbar": {
    title: "Navbar",
    description: "A sticky site header with links, sign in and a main action, with a menu sheet on phones.",
    category: "Marketing",
    registryName: "block-navbar",
    Component: NavbarBlock,
  },
  "features": {
    title: "Features",
    description: "A grid of product features, each with an icon, a title and a short description.",
    category: "Marketing",
    registryName: "block-features",
    Component: FeaturesBlock,
  },
  "bento-grid": {
    title: "Bento grid",
    description: "Product highlights as tiles in two sizes, each with a small visual.",
    category: "Marketing",
    registryName: "block-bento-grid",
    Component: BentoGridBlock,
  },
  "logo-cloud": {
    title: "Logo cloud",
    description: "A row of customer logos under a short line of social proof.",
    category: "Marketing",
    registryName: "block-logo-cloud",
    Component: LogoCloudBlock,
  },
  "testimonials": {
    title: "Testimonials",
    description: "Customer quotes with names, roles and star ratings in a flowing column layout.",
    category: "Marketing",
    registryName: "block-testimonials",
    Component: TestimonialsBlock,
  },
  "stats": {
    title: "Stats",
    description: "A row of headline numbers, each with a label and a short note.",
    category: "Marketing",
    registryName: "block-stats",
    Component: StatsBlock,
  },
  "faq": {
    title: "FAQ",
    description: "Common questions in an accordion, next to a heading and a way to get in touch.",
    category: "Marketing",
    registryName: "block-faq",
    Component: FaqBlock,
  },
  "cta": {
    title: "Call to action",
    description: "A closing call to action on a brand-coloured panel, with one or two buttons.",
    category: "Marketing",
    registryName: "block-cta",
    Component: CtaBlock,
  },
  "footer": {
    title: "Footer",
    description: "A site footer with link columns, a newsletter signup, social links and a copyright line.",
    category: "Marketing",
    registryName: "block-footer",
    Component: FooterBlock,
  },
  "contact": {
    title: "Contact",
    description: "Ways to reach you next to a validated contact form with a sent state.",
    category: "Marketing",
    registryName: "block-contact",
    Component: ContactBlock,
  },
  "blog-posts": {
    title: "Blog posts",
    description: "Post cards with a cover, category, date, reading time and author.",
    category: "Marketing",
    registryName: "block-blog-posts",
    Component: BlogPostsBlock,
  },
  "team": {
    title: "Team",
    description: "The people behind the product, each with a photo or initials, a role and a short bio.",
    category: "Marketing",
    registryName: "block-team",
    Component: TeamBlock,
  },
  "steps": {
    title: "How it works",
    description: "Numbered steps, each with a short title and a sentence or two.",
    category: "Marketing",
    registryName: "block-steps",
    Component: StepsBlock,
  },
  "comparison": {
    title: "Comparison table",
    description: "Your product next to the alternatives, feature by feature, with ticks, dashes and prices.",
    category: "Marketing",
    registryName: "block-comparison",
    Component: ComparisonBlock,
  },
  "newsletter": {
    title: "Newsletter",
    description: "An email signup on a panel, with validation, a loading state and a thank-you.",
    category: "Marketing",
    registryName: "block-newsletter",
    Component: NewsletterBlock,
  },
  "changelog": {
    title: "Changelog",
    description: "Dated releases on a timeline, each with a version, a title, a note and its kind.",
    category: "Marketing",
    registryName: "block-changelog",
    Component: ChangelogBlock,
  },
  "content": {
    title: "Content",
    description: "A block of text, such as a story or an about section, with an optional picture beside it.",
    category: "Marketing",
    registryName: "block-content",
    Component: ContentBlock,
  },
};

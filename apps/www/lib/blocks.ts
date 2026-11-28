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
};

import { Code2, Globe2, Layers, ShieldCheck, Users, Zap } from "lucide-react";
import type { BlogPost } from "@/components/blocks/blog-posts";
import type { FaqItem } from "@/components/blocks/faq";
import type { Feature } from "@/components/blocks/features";
import type { FooterColumn } from "@/components/blocks/footer";
import type { PricingPlan } from "@/components/blocks/pricing";
import type { Stat } from "@/components/blocks/stats";
import type { Testimonial } from "@/components/blocks/testimonials";

/**
 * Every word on the site lives here, so you can make it yours in one place.
 * The company, people and numbers are made up.
 */

export const site = {
  name: "Nimbus",
  tagline: "Product analytics that respects your users.",
  description: "Nimbus shows product teams how people use what they build: funnels, retention and live dashboards, with no cookies and no personal data.",
  email: "hello@nimbus.dev",
  phone: "+1 (555) 014-2290",
  address: "200 Market Street, San Francisco, CA",
};

export const navLinks = [
  { label: "Features", href: "/#features" },
  { label: "Customers", href: "/#customers" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export const hero = {
  eyebrow: "New: SQL on every chart",
  title: "Know what your users do, and why.",
  description: "Funnels, retention and live dashboards for product teams. Set up in minutes, with no cookies and no personal data.",
  primaryLabel: "Start free trial",
  primaryHref: "/contact",
  secondaryLabel: "See pricing",
  secondaryHref: "/pricing",
  note: "Free for 14 days · No card needed",
};

export const logos = [{ name: "Northwave" }, { name: "Kitefield" }, { name: "Halcyon" }, { name: "Bluefin" }, { name: "Quartzly" }, { name: "Emberline" }];

export const features: Feature[] = [
  { icon: <Zap />, title: "Live in minutes", description: "Add one script tag or the SDK and see your first events before your coffee cools." },
  { icon: <Layers />, title: "Every view you need", description: "Funnels, retention, paths and dashboards from the same events, without extra setup." },
  { icon: <Users />, title: "Built for the whole team", description: "Share boards, leave comments and set alerts so product, design and growth stay in step." },
  { icon: <ShieldCheck />, title: "Private by default", description: "No cookies, no personal data stored, and EU hosting. Compliant without a consent banner." },
  { icon: <Code2 />, title: "An API for everything", description: "Query any metric over REST or SQL, and stream raw events to your own warehouse." },
  { icon: <Globe2 />, title: "Fast everywhere", description: "Collected at the edge in 30 regions, so tracking never slows your pages down." },
];

export const stats: Stat[] = [
  { value: "4,000+", label: "Teams", description: "from startups to public companies" },
  { value: "12B", label: "Events a month", description: "collected at the edge" },
  { value: "99.99%", label: "Uptime", description: "over the last twelve months" },
  { value: "< 1 s", label: "Query time", description: "for 95% of dashboards" },
];

export const testimonials: Testimonial[] = [
  { quote: "We replaced three tools with this one. Our weekly product review went from an hour of exporting spreadsheets to ten minutes of actual decisions.", name: "Maya Chen", role: "Head of Product, Northwave", rating: 5 },
  { quote: "Setup took one afternoon. The funnels showed us where people dropped off in onboarding, and fixing it lifted activation by 18%.", name: "Leo Park", role: "Growth Lead, Kitefield", rating: 5 },
  { quote: "Finally analytics our legal team is happy with. No cookie banner, EU hosting, and nothing personal stored.", name: "Ines Duarte", role: "CTO, Halcyon", rating: 5 },
  { quote: "The SQL view is the killer feature. Analysts write the query once, and everyone else gets a chart they can trust.", name: "Tom Reyes", role: "Data Engineer, Bluefin", rating: 4 },
  { quote: "Alerts caught a broken checkout on a Friday night before any customer emailed us. That alone paid for the year.", name: "Sara Ali", role: "Engineering Manager, Quartzly", rating: 5 },
  { quote: "Our designers actually open the dashboards now. It is fast, clear and doesn't need a training session.", name: "Kai Moreau", role: "Design Director, Emberline", rating: 5 },
];

export const plans: PricingPlan[] = [
  { name: "Starter", description: "For side projects and early products.", monthly: 0, yearly: 0, features: ["10,000 events a month", "3 dashboards", "30 days of history", "Community support"] },
  { name: "Growth", description: "For teams finding product-market fit.", monthly: 49, yearly: 39, popular: true, features: ["1 million events a month", "Unlimited dashboards", "Funnels and retention", "Slack and email alerts", "Email support"] },
  { name: "Business", description: "For companies with more data and more people.", monthly: 199, yearly: 159, features: ["20 million events a month", "SQL and data export", "SSO and audit log", "Unlimited history", "Priority support"] },
];

export const pricingFaq: FaqItem[] = [
  { question: "What counts as an event?", answer: "Any page view or action you track, such as a sign-up or a click. Pages you do not tag cost nothing." },
  { question: "What happens when I go over my plan’s events?", answer: "Nothing breaks. We keep collecting, let you know, and suggest the plan that fits. You are never charged for overage without agreeing to it first." },
  { question: "Is there a free trial?", answer: "Every paid plan starts with 14 days free, no card needed. The Starter plan is free for good." },
  { question: "Can I change plans later?", answer: "Yes, at any time. Upgrades apply straight away; downgrades take effect at the end of the billing period." },
  { question: "Do you offer discounts?", answer: "Paying yearly saves about 20%. Non-profits and schools get 50% off any plan; just get in touch." },
  { question: "Can I cancel any time?", answer: "Yes. Cancel from your settings in two clicks. You keep access until the end of the period you paid for, and you can export everything first." },
];

export const homeFaq: FaqItem[] = [
  { question: "How long does setup take?", answer: "Most teams send their first events within ten minutes: add the script tag or install the SDK, and data shows up right away." },
  { question: "Do I need a cookie banner?", answer: "No. Nimbus sets no cookies and stores no personal data, so in most countries you can measure without asking for consent." },
  { question: "Can I import data from another tool?", answer: "Yes. Import history from the most common analytics tools in about an hour, or send it over the API." },
  { question: "Where is my data stored?", answer: "In the EU by default, or in the US if you choose. It never leaves the region you pick." },
];

export interface Post extends BlogPost {
  slug: string;
  /** The article, one paragraph per entry. A line starting with "## " is a subheading. */
  body: string[];
}

export const posts: Post[] = [
  {
    slug: "how-we-cut-onboarding-drop-off",
    href: "/blog/how-we-cut-onboarding-drop-off",
    title: "How we cut onboarding drop-off by 18%",
    excerpt: "A funnel, three experiments and one surprising fix: what we learned rebuilding our own sign-up flow.",
    category: "Growth",
    date: "2026-03-14",
    readingTime: "6 min read",
    author: { name: "Leo Park" },
    body: [
      "Last spring, almost one in three people who started our sign-up never reached their first dashboard. We had a hunch about why. We were wrong.",
      "## Start with the funnel",
      "We tracked five steps: account created, email confirmed, script installed, first event received and first dashboard opened. The biggest drop was not where we expected. People confirmed their email just fine; they stalled at installing the script.",
      "## Three experiments",
      "First we rewrote the install guide. It helped a little. Then we added copy buttons for each framework. It helped a little more. The fix that mattered was the third: sending a test event from the browser, so people saw data before touching their code.",
      "## What we learned",
      "Seeing your own data is the moment people believe a product works. Everything before it is friction. Since the change, 18% more people reach their first dashboard, and they do it nine minutes faster on average.",
    ],
  },
  {
    slug: "analytics-without-cookies",
    href: "/blog/analytics-without-cookies",
    title: "Analytics without cookies: a practical guide",
    excerpt: "What you can still measure without personal data, and why the numbers are often more honest.",
    category: "Privacy",
    date: "2026-02-27",
    readingTime: "8 min read",
    author: { name: "Ines Duarte" },
    body: [
      "Cookie banners annoy people, and many of them click “reject”. The result is analytics that only count the people who agreed, which skews every number you look at.",
      "## What you can measure",
      "Without cookies you can still count visits, pages, sources, devices, countries and every event you track. Funnels and retention work on anonymous, daily-rotating identifiers that cannot follow anyone across sites.",
      "## What you give up",
      "You cannot follow one person across months, or join analytics data to their profile. For most product questions, that is a feature: decisions should rest on patterns, not individuals.",
      "## Why the numbers improve",
      "When everyone is counted, not just people who accept a banner, your conversion rates stop being guesses. Teams that switch usually find 20 to 40% more traffic than they thought they had.",
    ],
  },
  {
    slug: "five-dashboards-every-product-team-needs",
    href: "/blog/five-dashboards-every-product-team-needs",
    title: "The five dashboards every product team needs",
    excerpt: "Activation, retention, feature use, revenue and health: what to put on each and who should own it.",
    category: "Guides",
    date: "2026-02-09",
    readingTime: "5 min read",
    author: { name: "Maya Chen" },
    body: [
      "Most teams have too many dashboards and too few answers. These five cover the questions that come up every week.",
      "## Activation",
      "How many new sign-ups reach the moment your product clicks, and how long it takes them. Owned by growth.",
      "## Retention",
      "Of the people who started each week, how many are still active after one, four and twelve weeks. Owned by product.",
      "## Feature use, revenue and health",
      "Which features people use and which they ignore; revenue by plan and churn; and errors, speed and uptime. Owned by product, finance and engineering. Five boards, five owners, one weekly review.",
    ],
  },
];

export const footerColumns: FooterColumn[] = [
  { title: "Product", links: [{ label: "Features", href: "/#features" }, { label: "Pricing", href: "/pricing" }, { label: "Customers", href: "/#customers" }, { label: "FAQ", href: "/pricing#faq" }] },
  { title: "Company", links: [{ label: "Blog", href: "/blog" }, { label: "Contact", href: "/contact" }, { label: "Careers", href: "/contact" }, { label: "Press", href: "/contact" }] },
  { title: "Resources", links: [{ label: "Docs", href: "#" }, { label: "Guides", href: "/blog" }, { label: "API", href: "#" }, { label: "Status", href: "#" }] },
  { title: "Legal", links: [{ label: "Privacy", href: "#" }, { label: "Terms", href: "#" }, { label: "Security", href: "#" }, { label: "DPA", href: "#" }] },
];

export const socialLinks = [
  { label: "GitHub", href: "https://github.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com" },
  { label: "X", href: "https://x.com" },
];

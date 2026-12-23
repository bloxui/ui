/**
 * What the page builder knows about each block: what it is called in the registry, where it
 * may go on a page, the settings people can change, and the value each setting has when it is
 * left alone. Those values equal the block's own defaults; a test renders every block both
 * ways to keep them in step.
 *
 * No React here, so the code generator, the /builder/code endpoint and the tests can use it.
 */

/** A setting's value as it is stored in a share link. */
export type FieldValue = string | number | boolean | null | FieldValue[] | { [key: string]: FieldValue };
export type Values = Record<string, FieldValue>;

interface FieldBase {
  /** The prop it sets. A dotted key ("author.name") sets a field of an object. */
  key: string;
  label: string;
  hint?: string;
  /** Shown only when this returns true for the values beside it. */
  showIf?: (values: Values) => boolean;
}

export type Field =
  | (FieldBase & { kind: "text"; multiline?: boolean; placeholder?: string; optional?: boolean; maxLength?: number })
  | (FieldBase & { kind: "link"; optional?: boolean; placeholder?: string })
  /** A link that can be turned off, which hides what it belongs to (the prop is then null). */
  | (FieldBase & { kind: "optionalLink"; toggleLabel: string; placeholder?: string })
  | (FieldBase & { kind: "number"; min: number; max: number; step?: number; prefix?: string })
  | (FieldBase & { kind: "toggle" })
  | (FieldBase & { kind: "date" })
  | (FieldBase & { kind: "select"; options: { value: string | number; label: string }[]; optional?: boolean; noneLabel?: string })
  /** Text entries. They are kept apart from each other unless `repeats`, where order and repeats count, e.g. one value per column. */
  | (FieldBase & { kind: "strings"; itemLabel: string; max: number; min?: number; repeats?: boolean })
  | (FieldBase & {
      kind: "list";
      /** What one entry is called, e.g. "Question". */
      itemLabel: string;
      /** The key whose value names an entry in the list of entries. */
      summaryKey: string;
      fields: Field[];
      max: number;
      min?: number;
      /** The values a new entry starts with. */
      newItem: Values;
    });

export type BlockRole = "header" | "section" | "footer";

export interface PageBlockSpec {
  title: string;
  description: string;
  /** The component's name and the file it is in, under the project's blocks folder. */
  component: string;
  file: string;
  registryName: string;
  /** A header always comes first and a footer last; a page has at most one of each. */
  role: BlockRole;
  /** The heading level the block uses when the prop is left out, for blocks that take one. */
  headingLevel?: "h1" | "h2";
  /** The section's own id prop, for blocks that have one. Duplicates get a number added. */
  hasId?: boolean;
  /** Callbacks a page can't pass from the server, and what to do about them. */
  callbacks?: string;
  fields: Field[];
  defaults: Values;
}

/** Icons the features block can show, by name, from the blocks' own icon set (lib/icons). */
export const FEATURE_ICONS = {
  zap: { label: "Lightning", component: "ZapIcon" },
  layers: { label: "Layers", component: "LayersIcon" },
  users: { label: "People", component: "UsersIcon" },
  shield: { label: "Shield", component: "ShieldIcon" },
  code: { label: "Code", component: "CodeIcon" },
  globe: { label: "Globe", component: "GlobeIcon" },
  chart: { label: "Chart", component: "BarChartIcon" },
  sparkles: { label: "Sparkles", component: "SparklesIcon" },
  clock: { label: "Clock", component: "ClockIcon" },
  key: { label: "Key", component: "KeyIcon" },
  mail: { label: "Mail", component: "MailIcon" },
  send: { label: "Send", component: "SendIcon" },
  search: { label: "Search", component: "SearchIcon" },
  star: { label: "Star", component: "StarIcon" },
  folder: { label: "Folder", component: "FolderIcon" },
  sliders: { label: "Sliders", component: "SlidersIcon" },
  check: { label: "Check", component: "CheckCircleIcon" },
  home: { label: "Home", component: "HomeIcon" },
} as const;
export type FeatureIconName = keyof typeof FEATURE_ICONS;

/** The bento grid's built-in tile visuals, exported by the block as bentoVisuals. */
export const BENTO_VISUALS = {
  chart: "Bar chart",
  team: "Team avatars",
  alerts: "Alerts",
  sql: "SQL query",
  privacy: "Privacy checks",
  reach: "Big number",
} as const;
export type BentoVisualName = keyof typeof BENTO_VISUALS;

const options = (record: Record<string, string | { label: string }>) =>
  Object.entries(record).map(([value, entry]) => ({ value, label: typeof entry === "string" ? entry : entry.label }));

const linkFields: Field[] = [
  { kind: "text", key: "label", label: "Label", maxLength: 60 },
  { kind: "link", key: "href", label: "Link" },
];

const idField: Field = {
  kind: "text",
  key: "id",
  label: "Anchor",
  hint: "Links to #anchor scroll here, e.g. from the navbar.",
  maxLength: 40,
};

const secondaryShown = (values: Values) => values.secondaryHref !== null;

/** A footer column: a heading and its links. */
const newFooterColumn: Values = { title: "Column", links: [{ label: "Link", href: "#" }] };
const footerColumnFields: Field[] = [
  { kind: "text", key: "title", label: "Heading", maxLength: 40 },
  { kind: "list", key: "links", label: "Links", itemLabel: "Link", summaryKey: "label", fields: linkFields, max: 8, newItem: { label: "New link", href: "#" } },
];

export const PAGE_BLOCKS = {
  navbar: {
    title: "Navbar",
    description: "Site header with links and a main action",
    component: "NavbarBlock",
    file: "navbar",
    registryName: "block-navbar",
    role: "header",
    fields: [
      { kind: "text", key: "brand", label: "Product name", maxLength: 40 },
      { kind: "list", key: "links", label: "Links", itemLabel: "Link", summaryKey: "label", fields: linkFields, max: 8, newItem: { label: "New link", href: "#" } },
      { kind: "text", key: "signInLabel", label: "Sign in label", maxLength: 40 },
      { kind: "link", key: "signInHref", label: "Sign in link" },
      { kind: "text", key: "ctaLabel", label: "Button label", maxLength: 40 },
      { kind: "link", key: "ctaHref", label: "Button link" },
    ],
    defaults: {
      brand: "Nimbus",
      links: [
        { label: "Features", href: "#features" },
        { label: "Pricing", href: "#pricing" },
        { label: "Customers", href: "#customers" },
        { label: "Blog", href: "#blog" },
        { label: "Docs", href: "#docs" },
      ],
      signInLabel: "Sign in",
      signInHref: "#sign-in",
      ctaLabel: "Start free trial",
      ctaHref: "#get-started",
    },
  },

  "hero-section": {
    title: "Hero",
    description: "Big headline, text and buttons beside a product sketch",
    component: "HeroSectionBlock",
    file: "hero-section",
    registryName: "block-hero-section",
    role: "section",
    headingLevel: "h1",
    fields: [
      { kind: "text", key: "eyebrow", label: "Badge", maxLength: 60 },
      { kind: "text", key: "title", label: "Headline", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      { kind: "text", key: "primaryLabel", label: "Main button", maxLength: 40 },
      { kind: "link", key: "primaryHref", label: "Main button link" },
      { kind: "optionalLink", key: "secondaryHref", label: "Second button link", toggleLabel: "Second button" },
      { kind: "text", key: "secondaryLabel", label: "Second button", maxLength: 40, showIf: secondaryShown },
      { kind: "text", key: "note", label: "Note under the buttons", hint: "Leave empty to hide it.", maxLength: 120 },
    ],
    defaults: {
      eyebrow: "Introducing Blox UI",
      title: "Build interfaces that feel like you.",
      description: "A thoughtful set of accessible components and ready-made blocks to help you ship polished products faster.",
      primaryLabel: "Get started",
      primaryHref: "#get-started",
      secondaryHref: "#components",
      secondaryLabel: "Explore components",
      note: "Free and open source · Built for React",
    },
  },

  "logo-cloud": {
    title: "Logo cloud",
    description: "A row of customer logos",
    component: "LogoCloudBlock",
    file: "logo-cloud",
    registryName: "block-logo-cloud",
    role: "section",
    fields: [
      { kind: "text", key: "title", label: "Line above the logos", maxLength: 120 },
      {
        kind: "list",
        key: "logos",
        label: "Companies",
        itemLabel: "Company",
        summaryKey: "name",
        hint: "Each name is shown as a simple wordmark. Swap in real logos in the code.",
        fields: [
          { kind: "text", key: "name", label: "Name", maxLength: 40 },
          { kind: "link", key: "href", label: "Link", optional: true, placeholder: "No link" },
        ],
        max: 12,
        min: 1,
        newItem: { name: "Company" },
      },
    ],
    defaults: {
      title: "Trusted by product teams at fast-growing companies",
      logos: [{ name: "Northwave" }, { name: "Kitefield" }, { name: "Halcyon" }, { name: "Bluefin" }, { name: "Quartzly" }, { name: "Emberline" }],
    },
  },

  features: {
    title: "Features",
    description: "A grid of features with icons",
    component: "FeaturesBlock",
    file: "features",
    registryName: "block-features",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "eyebrow", label: "Badge", maxLength: 60 },
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "features",
        label: "Features",
        itemLabel: "Feature",
        summaryKey: "title",
        fields: [
          { kind: "select", key: "icon", label: "Icon", options: options(FEATURE_ICONS), optional: true, noneLabel: "No icon" },
          { kind: "text", key: "title", label: "Title", maxLength: 80 },
          { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 300 },
        ],
        max: 12,
        min: 1,
        newItem: { icon: "sparkles", title: "New feature", description: "Say what it does for the people who use it." },
      },
    ],
    defaults: {
      id: "features",
      eyebrow: "Features",
      title: "Everything you need to understand your product",
      description: "From the first event to the board meeting, one tool answers the questions your team asks every day.",
      features: [
        { icon: "zap", title: "Live in minutes", description: "Add one script tag or the SDK and see your first events before your coffee cools." },
        { icon: "layers", title: "Every view you need", description: "Funnels, retention, paths and dashboards from the same events, without extra setup." },
        { icon: "users", title: "Built for the whole team", description: "Share boards, leave comments and set alerts so product, design and growth stay in step." },
        { icon: "shield", title: "Private by default", description: "No cookies, no personal data stored, and EU hosting. Compliant without a consent banner." },
        { icon: "code", title: "An API for everything", description: "Query any metric over REST or SQL, and stream raw events to your own warehouse." },
        { icon: "globe", title: "Fast everywhere", description: "Collected at the edge in 30 regions, so tracking never slows your pages down." },
      ],
    },
  },

  "bento-grid": {
    title: "Bento grid",
    description: "Highlights as tiles in two sizes",
    component: "BentoGridBlock",
    file: "bento-grid",
    registryName: "block-bento-grid",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "eyebrow", label: "Badge", maxLength: 60 },
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "items",
        label: "Tiles",
        itemLabel: "Tile",
        summaryKey: "title",
        fields: [
          { kind: "text", key: "title", label: "Title", maxLength: 80 },
          { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 300 },
          { kind: "select", key: "visual", label: "Picture", options: options(BENTO_VISUALS), optional: true, noneLabel: "None" },
          {
            kind: "select",
            key: "span",
            label: "Width",
            options: [
              { value: 1, label: "One column" },
              { value: 2, label: "Two columns" },
            ],
          },
        ],
        max: 9,
        min: 1,
        newItem: { title: "New tile", description: "One sentence about it.", visual: "chart", span: 1 },
      },
    ],
    defaults: {
      id: "product",
      eyebrow: "Product",
      title: "One place for every product question",
      description: "Dashboards, alerts and raw SQL share the same data, so everyone works from the same numbers.",
      items: [
        { title: "Real-time dashboards", description: "Watch launches land as they happen, with numbers that update every second.", visual: "chart", span: 2 },
        { title: "Made for teams", description: "Share any view with a link, and discuss it right where the data is.", visual: "team", span: 1 },
        { title: "Alerts that matter", description: "Get told about real changes, not noise, in Slack or by email.", visual: "alerts", span: 1 },
        { title: "SQL when you want it", description: "Every chart is a query you can open, change and save as your own.", visual: "sql", span: 2 },
        { title: "Privacy built in", description: "Measure everything without tracking anyone.", visual: "privacy", span: 2 },
        { title: "Loved by 4,000 teams", description: "From two-person startups to public companies, in 60 countries.", visual: "reach", span: 1 },
      ],
    },
  },

  stats: {
    title: "Stats",
    description: "A row of headline numbers",
    component: "StatsBlock",
    file: "stats",
    registryName: "block-stats",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "stats",
        label: "Numbers",
        itemLabel: "Number",
        summaryKey: "value",
        fields: [
          { kind: "text", key: "value", label: "Number", placeholder: "4,000+", maxLength: 20 },
          { kind: "text", key: "label", label: "Label", maxLength: 40 },
          { kind: "text", key: "description", label: "Note", optional: true, maxLength: 120 },
        ],
        max: 8,
        min: 1,
        newItem: { value: "100%", label: "Label", description: "a short note" },
      },
    ],
    defaults: {
      id: "stats",
      title: "Numbers that speak for themselves",
      description: "Built to handle the traffic of the biggest launches, and fast enough that nobody waits for a chart.",
      stats: [
        { value: "4,000+", label: "Teams", description: "from startups to public companies" },
        { value: "12B", label: "Events a month", description: "collected at the edge" },
        { value: "99.99%", label: "Uptime", description: "over the last twelve months" },
        { value: "< 1 s", label: "Query time", description: "for 95% of dashboards" },
      ],
    },
  },

  testimonials: {
    title: "Testimonials",
    description: "Customer quotes with ratings",
    component: "TestimonialsBlock",
    file: "testimonials",
    registryName: "block-testimonials",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "eyebrow", label: "Badge", maxLength: 60 },
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "testimonials",
        label: "Quotes",
        itemLabel: "Quote",
        summaryKey: "name",
        fields: [
          { kind: "text", key: "quote", label: "Quote", multiline: true, maxLength: 500 },
          { kind: "text", key: "name", label: "Name", maxLength: 60 },
          { kind: "text", key: "role", label: "Role and company", maxLength: 80 },
          { kind: "link", key: "avatar", label: "Photo URL", optional: true, placeholder: "Initials are shown without one" },
          {
            kind: "select",
            key: "rating",
            label: "Stars",
            options: [5, 4, 3, 2, 1].map((value) => ({ value, label: `${value} out of 5` })),
            optional: true,
            noneLabel: "No stars",
          },
        ],
        max: 12,
        min: 1,
        newItem: { quote: "What they said about you.", name: "Name", role: "Role, Company", rating: 5 },
      },
    ],
    defaults: {
      id: "customers",
      eyebrow: "Customers",
      title: "Teams that ship faster with Nimbus",
      description: "Product, growth and engineering teams use it every day to decide what to build next.",
      testimonials: [
        { quote: "We replaced three tools with this one. Our weekly product review went from an hour of exporting spreadsheets to ten minutes of actual decisions.", name: "Maya Chen", role: "Head of Product, Northwave", rating: 5 },
        { quote: "Setup took one afternoon. The funnels showed us where people dropped off in onboarding, and fixing it lifted activation by 18%.", name: "Leo Park", role: "Growth Lead, Kitefield", rating: 5 },
        { quote: "Finally analytics our legal team is happy with. No cookie banner, EU hosting, and nothing personal stored.", name: "Ines Duarte", role: "CTO, Halcyon", rating: 5 },
        { quote: "The SQL view is the killer feature. Analysts write the query once, and everyone else gets a chart they can trust.", name: "Tom Reyes", role: "Data Engineer, Bluefin", rating: 4 },
        { quote: "Alerts caught a broken checkout on a Friday night before any customer emailed us. That alone paid for the year.", name: "Sara Ali", role: "Engineering Manager, Quartzly", rating: 5 },
        { quote: "Our designers actually open the dashboards now. It is fast, clear and doesn't need a training session.", name: "Kai Moreau", role: "Design Director, Emberline", rating: 5 },
      ],
    },
  },

  pricing: {
    title: "Pricing",
    description: "Plans with a monthly and yearly switch",
    component: "PricingBlock",
    file: "pricing",
    registryName: "block-pricing",
    role: "section",
    headingLevel: "h1",
    hasId: true,
    callbacks: "To act on the chosen plan, render it in a client component and pass onSelectPlan.",
    fields: [
      idField,
      { kind: "text", key: "eyebrow", label: "Badge", maxLength: 60 },
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "plans",
        label: "Plans",
        itemLabel: "Plan",
        summaryKey: "name",
        hint: "The yearly saving shown on the switch is worked out from the prices.",
        fields: [
          { kind: "text", key: "name", label: "Name", maxLength: 40 },
          { kind: "text", key: "description", label: "Who it is for", maxLength: 120 },
          { kind: "number", key: "monthly", label: "Price a month, paid monthly", min: 0, max: 100000, prefix: "$" },
          { kind: "number", key: "yearly", label: "Price a month, paid yearly", min: 0, max: 100000, prefix: "$" },
          { kind: "strings", key: "features", label: "What it includes", itemLabel: "Feature", max: 12 },
          { kind: "toggle", key: "popular", label: "Most popular", hint: "Highlights this plan." },
        ],
        max: 4,
        min: 1,
        newItem: { name: "Plan", description: "Who it is for.", monthly: 10, yearly: 8, features: ["What it includes"], popular: false },
      },
    ],
    defaults: {
      id: "pricing",
      eyebrow: "Simple pricing",
      title: "Plans that grow with you",
      description: "Start for free, then choose the plan that fits your team.",
      plans: [
        { name: "Starter", description: "For personal projects and small experiments.", monthly: 0, yearly: 0, features: ["Up to 3 projects", "Core components", "Community support"], popular: false },
        { name: "Pro", description: "For growing teams building production apps.", monthly: 25, yearly: 20, features: ["Unlimited projects", "All components and blocks", "Priority support", "Team collaboration"], popular: true },
        { name: "Business", description: "For organizations that need more control.", monthly: 65, yearly: 52, features: ["Everything in Pro", "Advanced permissions", "Dedicated support", "Custom onboarding"], popular: false },
      ],
    },
  },

  faq: {
    title: "FAQ",
    description: "Questions and answers",
    component: "FaqBlock",
    file: "faq",
    registryName: "block-faq",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "items",
        label: "Questions",
        itemLabel: "Question",
        summaryKey: "question",
        fields: [
          { kind: "text", key: "question", label: "Question", maxLength: 160 },
          { kind: "text", key: "answer", label: "Answer", multiline: true, maxLength: 1000 },
        ],
        max: 15,
        min: 1,
        newItem: { question: "A question people ask?", answer: "A clear, short answer." },
      },
      { kind: "optionalLink", key: "contactHref", label: "Contact link", toggleLabel: "Show a contact link" },
      { kind: "text", key: "contactLabel", label: "Contact link text", maxLength: 60, showIf: (values) => values.contactHref !== null },
    ],
    defaults: {
      id: "faq",
      title: "Frequently asked questions",
      description: "Everything you need to know about the product and billing.",
      items: [
        { question: "How long does setup take?", answer: "Most teams send their first events within ten minutes: add the script tag or install the SDK, and data shows up right away. Importing history from another tool takes about an hour." },
        { question: "Do I need a cookie banner?", answer: "No. Nimbus sets no cookies and stores no personal data, so in most countries you can measure without asking for consent. We still give you a data processing agreement." },
        { question: "What happens when I go over my plan’s events?", answer: "Nothing breaks. We keep collecting, let you know, and suggest the plan that fits. You are never charged for overage without agreeing to it first." },
        { question: "Can I export my data?", answer: "Yes, any time. Download any chart as CSV, query everything over the API, or stream raw events to your own warehouse on the Business plan." },
        { question: "Is there a free trial?", answer: "Every paid plan starts with 14 days free, no card needed. The Starter plan is free for good, up to 10,000 events a month." },
        { question: "Can I cancel any time?", answer: "Yes. Cancel from your settings in two clicks. You keep access until the end of the period you paid for, and you can export everything first." },
      ],
      contactHref: "#contact",
      contactLabel: "Contact our team",
    },
  },

  cta: {
    title: "Call to action",
    description: "A closing message on a brand-coloured panel",
    component: "CtaBlock",
    file: "cta",
    registryName: "block-cta",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      { kind: "text", key: "primaryLabel", label: "Main button", maxLength: 40 },
      { kind: "link", key: "primaryHref", label: "Main button link" },
      { kind: "optionalLink", key: "secondaryHref", label: "Second button link", toggleLabel: "Second button" },
      { kind: "text", key: "secondaryLabel", label: "Second button", maxLength: 40, showIf: secondaryShown },
      { kind: "text", key: "note", label: "Note under the buttons", hint: "Leave empty to hide it.", maxLength: 120 },
    ],
    defaults: {
      id: "cta",
      title: "Start understanding your product today",
      description: "Set up in minutes and see your first insights before the end of the day. Free for 14 days, no card needed.",
      primaryLabel: "Start free trial",
      primaryHref: "#get-started",
      secondaryHref: "#contact",
      secondaryLabel: "Talk to sales",
      note: "Free for 14 days · No card needed · Cancel any time",
    },
  },

  contact: {
    title: "Contact",
    description: "Contact details and a message form",
    component: "ContactBlock",
    file: "contact",
    registryName: "block-contact",
    role: "section",
    headingLevel: "h1",
    hasId: true,
    callbacks: "To send messages, render it in a client component and pass onSubmit.",
    fields: [
      idField,
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      { kind: "strings", key: "topics", label: "Topics to choose from", itemLabel: "Topic", max: 8, min: 1 },
      { kind: "text", key: "email", label: "Email", maxLength: 80 },
      { kind: "text", key: "phone", label: "Phone", maxLength: 40 },
      { kind: "text", key: "address", label: "Address", maxLength: 120 },
    ],
    defaults: {
      id: "contact",
      title: "Get in touch",
      description: "Questions about plans, a demo for your team, or help with something tricky? We usually reply within one working day.",
      topics: ["Sales", "Support", "Partnerships", "Something else"],
      email: "hello@nimbus.dev",
      phone: "+1 (555) 014-2290",
      address: "200 Market Street, San Francisco, CA",
    },
  },

  "blog-posts": {
    title: "Blog posts",
    description: "Post cards with cover, date and author",
    component: "BlogPostsBlock",
    file: "blog-posts",
    registryName: "block-blog-posts",
    role: "section",
    headingLevel: "h2",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "posts",
        label: "Posts",
        itemLabel: "Post",
        summaryKey: "title",
        fields: [
          { kind: "text", key: "title", label: "Title", maxLength: 120 },
          { kind: "text", key: "excerpt", label: "Summary", multiline: true, maxLength: 300 },
          { kind: "link", key: "href", label: "Link" },
          { kind: "text", key: "category", label: "Category", maxLength: 30 },
          { kind: "date", key: "date", label: "Date" },
          { kind: "text", key: "readingTime", label: "Reading time", optional: true, placeholder: "5 min read", maxLength: 30 },
          { kind: "text", key: "author.name", label: "Author", maxLength: 60 },
          { kind: "link", key: "author.avatar", label: "Author photo URL", optional: true, placeholder: "Initials are shown without one" },
          { kind: "link", key: "image", label: "Cover image URL", optional: true, placeholder: "A pattern is shown without one" },
        ],
        max: 9,
        min: 1,
        newItem: { title: "Post title", excerpt: "What the post is about.", href: "#", category: "News", date: "2026-01-15", readingTime: "4 min read", author: { name: "Author" } },
      },
      { kind: "optionalLink", key: "viewAllHref", label: "All posts link", toggleLabel: "Link to all posts" },
    ],
    defaults: {
      id: "blog",
      title: "From the blog",
      description: "Ideas and lessons on building products people love, from our team and our customers.",
      posts: [
        { title: "How we cut onboarding drop-off by 18%", excerpt: "A funnel, three experiments and one surprising fix: what we learned rebuilding our own sign-up flow.", href: "#post-1", category: "Growth", date: "2026-03-14", readingTime: "6 min read", author: { name: "Leo Park" } },
        { title: "Analytics without cookies: a practical guide", excerpt: "What you can still measure without personal data, and why the numbers are often more honest.", href: "#post-2", category: "Privacy", date: "2026-02-27", readingTime: "8 min read", author: { name: "Ines Duarte" } },
        { title: "The five dashboards every product team needs", excerpt: "Activation, retention, feature use, revenue and health: what to put on each and who should own it.", href: "#post-3", category: "Guides", date: "2026-02-09", readingTime: "5 min read", author: { name: "Maya Chen" } },
      ],
      viewAllHref: "#blog",
    },
  },

  team: {
    title: "Team",
    description: "The people behind the product",
    component: "TeamBlock",
    file: "team",
    registryName: "block-team",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "eyebrow", label: "Label above the title", maxLength: 40 },
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "members",
        label: "People",
        itemLabel: "Person",
        summaryKey: "name",
        fields: [
          { kind: "text", key: "name", label: "Name", maxLength: 60 },
          { kind: "text", key: "role", label: "Role", maxLength: 60 },
          { kind: "text", key: "bio", label: "Bio", multiline: true, optional: true, maxLength: 200 },
          { kind: "link", key: "avatar", label: "Photo URL", optional: true, placeholder: "Initials are shown without one" },
          { kind: "link", key: "href", label: "Profile link", optional: true, placeholder: "No link" },
        ],
        max: 12,
        min: 1,
        newItem: { name: "Name", role: "Role", bio: "A line about them." },
      },
    ],
    defaults: {
      id: "team",
      eyebrow: "Our team",
      title: "The people building Nimbus",
      description: "A small team of engineers and designers who have spent years inside product analytics.",
      members: [
        { name: "Ana Ruiz", role: "Co-founder and CEO", bio: "Ran growth at two analytics startups before deciding the tools could be simpler." },
        { name: "Sam Okafor", role: "Co-founder and CTO", bio: "Built the event pipeline that now handles twelve billion events a month." },
        { name: "Priya Nair", role: "Head of Design", bio: "Makes dashboards that people open without being asked to." },
        { name: "Jonas Berg", role: "Lead Engineer", bio: "Keeps queries under a second, and the on-call rota quiet." },
      ],
    },
  },

  steps: {
    title: "How it works",
    description: "Numbered steps from start to result",
    component: "StepsBlock",
    file: "steps",
    registryName: "block-steps",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "eyebrow", label: "Label above the title", maxLength: 40 },
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "steps",
        label: "Steps",
        itemLabel: "Step",
        summaryKey: "title",
        fields: [
          { kind: "text", key: "title", label: "Title", maxLength: 80 },
          { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 240 },
        ],
        max: 6,
        min: 1,
        newItem: { title: "Next step", description: "What happens in this step." },
      },
    ],
    defaults: {
      id: "how-it-works",
      eyebrow: "How it works",
      title: "From first event to first insight in an afternoon",
      description: "No tracking plan, no data team, no week of setup.",
      steps: [
        { title: "Add one line of code", description: "Paste the script tag or install the SDK. Events start arriving within a minute." },
        { title: "Pick your key events", description: "Mark sign-ups, purchases and the actions that matter. Funnels and retention build themselves." },
        { title: "Share what you learn", description: "Put the charts on a dashboard, set alerts, and send the whole team one link." },
      ],
    },
  },

  comparison: {
    title: "Comparison table",
    description: "You next to the alternatives, feature by feature",
    component: "ComparisonBlock",
    file: "comparison",
    registryName: "block-comparison",
    role: "section",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      { kind: "strings", key: "columns", label: "Columns", itemLabel: "Column", max: 4, min: 2, hint: "Your product and what you compare it with." },
      {
        kind: "select",
        key: "highlight",
        label: "Highlighted column",
        options: [
          { value: 0, label: "Column 1" },
          { value: 1, label: "Column 2" },
          { value: 2, label: "Column 3" },
          { value: 3, label: "Column 4" },
          { value: -1, label: "None" },
        ],
      },
      {
        kind: "list",
        key: "rows",
        label: "Rows",
        itemLabel: "Row",
        summaryKey: "feature",
        fields: [
          { kind: "text", key: "feature", label: "Feature", maxLength: 80 },
          { kind: "strings", key: "values", label: "Values, one per column", itemLabel: "Value", max: 4, repeats: true, hint: 'Write "yes" for a tick and "no" for a dash; anything else is shown as it is.' },
        ],
        max: 16,
        min: 1,
        newItem: { feature: "Feature", values: ["yes", "no", "no"] },
      },
    ],
    defaults: {
      id: "compare",
      title: "How Nimbus compares",
      description: "What you get with Nimbus, next to the tools teams usually start with.",
      columns: ["Nimbus", "Spreadsheets", "Classic analytics"],
      highlight: 0,
      rows: [
        { feature: "Set up in minutes", values: ["yes", "no", "no"] },
        { feature: "Funnels and retention", values: ["yes", "no", "yes"] },
        { feature: "No cookie banner needed", values: ["yes", "yes", "no"] },
        { feature: "SQL on every chart", values: ["yes", "no", "no"] },
        { feature: "Price for 1M events", values: ["$49 a month", "Free", "$300+ a month"] },
      ],
    },
  },

  newsletter: {
    title: "Newsletter",
    description: "An email signup on a panel",
    component: "NewsletterBlock",
    file: "newsletter",
    registryName: "block-newsletter",
    role: "section",
    hasId: true,
    callbacks: "To sign people up, render it in a client component and pass onSubscribe.",
    fields: [
      idField,
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 300 },
      { kind: "text", key: "buttonLabel", label: "Button", maxLength: 30 },
      { kind: "text", key: "note", label: "Note under the form", maxLength: 120 },
      { kind: "text", key: "successMessage", label: "Thank-you message", maxLength: 120 },
    ],
    defaults: {
      id: "newsletter",
      title: "Product news, once a month",
      description: "New features, guides and what we learned building Nimbus. One short email, never more.",
      buttonLabel: "Subscribe",
      note: "No spam. Unsubscribe any time.",
      successMessage: "Thanks! Check your inbox to confirm.",
    },
  },

  changelog: {
    title: "Changelog",
    description: "Dated releases on a timeline",
    component: "ChangelogBlock",
    file: "changelog",
    registryName: "block-changelog",
    role: "section",
    headingLevel: "h2",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
      {
        kind: "list",
        key: "entries",
        label: "Releases",
        itemLabel: "Release",
        summaryKey: "title",
        fields: [
          { kind: "text", key: "version", label: "Version", optional: true, placeholder: "2.4", maxLength: 20 },
          { kind: "date", key: "date", label: "Date" },
          {
            kind: "select",
            key: "kind",
            label: "Label",
            optional: true,
            noneLabel: "No label",
            options: [
              { value: "new", label: "New" },
              { value: "improved", label: "Improved" },
              { value: "fixed", label: "Fixed" },
            ],
          },
          { kind: "text", key: "title", label: "Title", maxLength: 120 },
          { kind: "text", key: "description", label: "Text", multiline: true, maxLength: 400 },
        ],
        max: 20,
        min: 1,
        newItem: { date: "2026-04-01", kind: "new", title: "What shipped", description: "What changed, and why it helps." },
      },
    ],
    defaults: {
      id: "changelog",
      title: "Changelog",
      description: "New features, improvements and fixes, as they ship.",
      entries: [
        { version: "2.4", date: "2026-03-10", kind: "new", title: "SQL on every chart", description: "Open any chart as a query, change it, and save it back as a chart the whole team can use." },
        { version: "2.3", date: "2026-02-18", kind: "improved", title: "Dashboards load twice as fast", description: "A new cache in front of the query engine means most dashboards now open in under half a second." },
        { version: "2.2", date: "2026-01-29", kind: "fixed", title: "Time zones in weekly reports", description: "Weekly reports now start on the day and in the time zone set for your workspace." },
      ],
    },
  },

  content: {
    title: "Content",
    description: "Text such as a story or an about section, with an optional picture",
    component: "ContentBlock",
    file: "content",
    registryName: "block-content",
    role: "section",
    headingLevel: "h2",
    hasId: true,
    fields: [
      idField,
      { kind: "text", key: "eyebrow", label: "Label above the title", maxLength: 40 },
      { kind: "text", key: "title", label: "Title", multiline: true, maxLength: 120 },
      { kind: "text", key: "body", label: "Text", multiline: true, maxLength: 3000, hint: "Leave a blank line between paragraphs." },
      { kind: "link", key: "image", label: "Picture URL", optional: true, placeholder: "No picture: the text is centred" },
      { kind: "text", key: "imageAlt", label: "What the picture shows", optional: true, maxLength: 200, showIf: (values) => typeof values.image === "string" && values.image !== "" },
    ],
    defaults: {
      id: "about",
      eyebrow: "About us",
      title: "We started Nimbus to make analytics honest",
      body: "We started Nimbus in 2021 after years of exporting spreadsheets to answer simple questions about our own product. The tools we had were either too slow, too complicated or collected far more about people than we needed.\n\nSo we built the analytics we wanted: fast enough to explore, clear enough for the whole team, and private by design. No cookies, no personal data, nothing to apologise for.\n\nToday more than 4,000 teams use Nimbus to understand what their users do, and why.",
    },
  },

  footer: {
    title: "Footer",
    description: "Link columns, newsletter and copyright",
    component: "FooterBlock",
    file: "footer",
    registryName: "block-footer",
    role: "footer",
    callbacks: "To sign people up, render it in a client component and pass onSubscribe.",
    fields: [
      { kind: "text", key: "brand", label: "Product name", maxLength: 40 },
      { kind: "text", key: "tagline", label: "Tagline", maxLength: 120 },
      {
        kind: "list",
        key: "columns",
        label: "Link columns",
        itemLabel: "Column",
        summaryKey: "title",
        fields: footerColumnFields,
        max: 5,
        newItem: newFooterColumn,
      },
      { kind: "list", key: "socialLinks", label: "Social links", itemLabel: "Link", summaryKey: "label", fields: linkFields, max: 6, newItem: { label: "GitHub", href: "#" } },
      { kind: "toggle", key: "newsletter", label: "Newsletter signup" },
      { kind: "text", key: "copyright", label: "Copyright", hint: "Leave empty for this year and the product name.", maxLength: 80, optional: true },
    ],
    defaults: {
      brand: "Nimbus",
      tagline: "Product analytics that respects your users.",
      columns: [
        { title: "Product", links: [{ label: "Features", href: "#features" }, { label: "Pricing", href: "#pricing" }, { label: "Changelog", href: "#changelog" }, { label: "Integrations", href: "#integrations" }] },
        { title: "Company", links: [{ label: "About", href: "#about" }, { label: "Customers", href: "#customers" }, { label: "Careers", href: "#careers" }, { label: "Blog", href: "#blog" }] },
        { title: "Resources", links: [{ label: "Docs", href: "#docs" }, { label: "Guides", href: "#guides" }, { label: "API reference", href: "#api" }, { label: "Status", href: "#status" }] },
        { title: "Legal", links: [{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }, { label: "Security", href: "#security" }, { label: "DPA", href: "#dpa" }] },
      ],
      socialLinks: [
        { label: "GitHub", href: "#github" },
        { label: "LinkedIn", href: "#linkedin" },
        { label: "X", href: "#x" },
      ],
      newsletter: true,
    },
  },
} satisfies Record<string, PageBlockSpec>;

export type BlockType = keyof typeof PAGE_BLOCKS;

export const BLOCK_TYPES = Object.keys(PAGE_BLOCKS) as BlockType[];

export const blockSpec = (type: BlockType): PageBlockSpec => PAGE_BLOCKS[type];

export const isBlockType = (value: unknown): value is BlockType => typeof value === "string" && Object.hasOwn(PAGE_BLOCKS, value);

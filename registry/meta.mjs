/**
 * Hand-written facts about each registry item: what it is and where it belongs.
 * Everything else (files, npm dependencies, which other items it needs) is worked
 * out from the source by scripts/build-registry.mjs.
 *
 * Adding a component? Add one entry here. The build fails if an entry is missing.
 */

/** @typedef {{ title: string, description: string, category: string }} ItemMeta */

/** @type {Record<string, ItemMeta>} */
export const components = {
  form: { title: "Form", description: "Connects react-hook-form to Field: labels, errors and ARIA wired for every field.", category: "Forms" },
  "input-number": { title: "Input Number", description: "A number field with steppers, limits, precision and formatting.", category: "Forms" },
  "time-picker": { title: "Time Picker", description: "Picks a time from columns of hours and minutes, 12- or 24-hour.", category: "Forms" },
  mentions: { title: "Mentions", description: "A textarea that suggests people to @mention as you type.", category: "Forms" },
  cascader: { title: "Cascader", description: "Picks one option from nested levels, such as country, state and city.", category: "Forms" },
  transfer: { title: "Transfer", description: "Two lists side by side; tick items and move them across.", category: "Forms" },
  "tree-select": { title: "Tree Select", description: "A select whose options are a tree, such as teams or folders.", category: "Forms" },
  typography: { title: "Typography", description: "Headings, text styles, quotes, lists and a Prose wrapper for rich content.", category: "Display" },
  descriptions: { title: "Descriptions", description: "Label–value pairs such as order or profile details.", category: "Display" },
  list: { title: "List", description: "Rows of people, files or settings, with loading and empty states.", category: "Display" },
  statistic: { title: "Statistic", description: "A labelled number with formatting, a trend and an optional count-up.", category: "Display" },
  image: { title: "Image", description: "An image with a loading placeholder, error fallback and zoomable preview.", category: "Display" },
  "qr-code": { title: "QR Code", description: "Encodes text or a link as a crisp SVG QR code.", category: "Display" },
  result: { title: "Result", description: "A result screen for success, errors and any HTTP status code.", category: "Feedback" },
  watermark: { title: "Watermark", description: "Repeats text over content, such as Confidential or a user's email.", category: "Feedback" },
  popconfirm: { title: "Popconfirm", description: "A small confirmation next to the button that triggered it.", category: "Overlays" },
  tour: { title: "Tour", description: "Walks new users through the interface one highlighted element at a time.", category: "Overlays" },
  flex: { title: "Flex", description: "A flex container with typed direction, alignment and gap.", category: "Layout" },
  grid: { title: "Grid", description: "A responsive grid with columns per breakpoint.", category: "Layout" },
  space: { title: "Space", description: "Evenly spaced inline items with an optional separator.", category: "Layout" },
  affix: { title: "Affix", description: "Keeps content in view once you scroll past it.", category: "Layout" },
  anchor: { title: "Anchor", description: "On-this-page links that highlight the section in view.", category: "Navigation" },
  "float-button": { title: "Float Button", description: "Floating action buttons, a fan-out group and back to top.", category: "Navigation" },
  "theme-provider": { title: "Theme Provider", description: "Light, dark and system themes with token overrides and no flash.", category: "Layout" },
  chat: { title: "Chat", description: "Messages, typing indicator, suggestions and an input for AI chat interfaces.", category: "AI" },
  "color-picker": { title: "Color Picker", description: "Picks a colour with an area, a hue slider, a hex field and swatches.", category: "Forms" },
  "file-upload": { title: "File Upload", description: "A drop zone with type, size and count checks and a file list with progress.", category: "Forms" },
  kanban: { title: "Kanban", description: "A board whose cards move between columns by drag and drop or the keyboard.", category: "Data" },
  "multi-select": { title: "Multi Select", description: "Picks several options from a searchable list, shown as removable chips.", category: "Forms" },
  "phone-input": { title: "Phone Input", description: "A phone field with a country picker that outputs one E.164 number.", category: "Forms" },
  rating: { title: "Rating", description: "A star rating that works from the keyboard, with a read-only mode.", category: "Forms" },
  stepper: { title: "Stepper", description: "Shows progress through a multi-step flow.", category: "Navigation" },
  timeline: { title: "Timeline", description: "A vertical list of events, each with a marker on a connecting line.", category: "Display" },
  "tree-view": { title: "Tree View", description: "A hierarchical list such as a file tree, with full keyboard support.", category: "Navigation" },
  accordion: { title: "Accordion", description: "Stacked headings that expand to show their content.", category: "Disclosure" },
  alert: { title: "Alert", description: "An inline message with a tone, icon, actions and optional dismiss.", category: "Feedback" },
  "alert-dialog": { title: "Alert Dialog", description: "A dialog that interrupts the user and requires a decision.", category: "Overlays" },
  "aspect-ratio": { title: "Aspect Ratio", description: "Keeps content at a fixed width-to-height ratio.", category: "Layout" },
  avatar: { title: "Avatar", description: "A user image that falls back to initials, with status and grouping.", category: "Display" },
  badge: { title: "Badge", description: "A small label for status, counts or categories.", category: "Display" },
  breadcrumb: { title: "Breadcrumb", description: "Shows where the current page sits in the hierarchy.", category: "Navigation" },
  button: { title: "Button", description: "Triggers an action, in any tone and variant, with loading and icons.", category: "Forms" },
  "button-group": { title: "Button Group", description: "Joins related buttons into one segmented control.", category: "Forms" },
  calendar: { title: "Calendar", description: "A month grid for picking a day, several days or a range.", category: "Forms" },
  card: { title: "Card", description: "A container that groups related content and actions.", category: "Display" },
  carousel: { title: "Carousel", description: "Swipeable slides with arrows, dots and keyboard support.", category: "Display" },
  "area-chart": { title: "Area Chart", description: "Values over time as filled areas: single, stacked or as shares, with hover and a toggleable legend.", category: "Data" },
  "bar-chart": { title: "Bar Chart", description: "Columns or bars: grouped, stacked, as shares, or coloured by sign.", category: "Data" },
  "line-chart": { title: "Line Chart", description: "Trends over time with dashed comparison lines, targets and a toggleable legend.", category: "Data" },
  "donut-chart": { title: "Donut Chart", description: "Parts of a whole as a donut, pie or half ring, with a legend of values and shares.", category: "Data" },
  "combo-chart": { title: "Combo Chart", description: "Bars and lines on one chart, with an optional second axis for a different unit.", category: "Data" },
  "radial-chart": { title: "Radial Chart", description: "Progress towards goals as rings or a half-ring gauge.", category: "Data" },
  "radar-chart": { title: "Radar Chart", description: "Compares a few series across several measures on a spider web.", category: "Data" },
  "bar-list": { title: "Bar List", description: "A ranked list with a bar behind each row, such as top pages or countries.", category: "Data" },
  "segmented-bar": { title: "Segmented Bar", description: "One bar split into parts, such as storage by file type, with an optional marker.", category: "Data" },
  "uptime-tracker": { title: "Uptime Tracker", description: "A row of status blocks per day or hour, with uptime and incident counts.", category: "Data" },
  gauge: { title: "Gauge", description: "A half-circle meter for one value, with colour bands and an arc or needle.", category: "Data" },
  sparkline: { title: "Sparkline", description: "A small trend line, area or bar chart with hover values, for cards and tables.", category: "Data" },
  "kpi-card": { title: "KPI Card", description: "A key number with its change, a sparkline and progress towards a goal.", category: "Data" },
  chart: { title: "Chart", description: "Themed Recharts wrapper with tooltip, legend and a validated palette.", category: "Data" },
  checkbox: { title: "Checkbox", description: "A box the user can tick, with an indeterminate state.", category: "Forms" },
  collapsible: { title: "Collapsible", description: "A single region that shows and hides with an animation.", category: "Disclosure" },
  combobox: { title: "Combobox", description: "A searchable select driven by an options array.", category: "Forms" },
  command: { title: "Command", description: "A searchable list of actions and a Ctrl/Cmd+K palette.", category: "Overlays" },
  "context-menu": { title: "Context Menu", description: "A menu opened by right-click or long-press.", category: "Overlays" },
  "data-table": { title: "Data Table", description: "A table with sorting, search, pagination and row selection.", category: "Data" },
  "date-picker": { title: "Date Picker", description: "A field that opens a calendar to pick a date or a range.", category: "Forms" },
  dialog: { title: "Dialog", description: "A window over the page, in five sizes with a scrollable body.", category: "Overlays" },
  drawer: { title: "Drawer", description: "A bottom panel the user can drag down to dismiss.", category: "Overlays" },
  "dropdown-menu": { title: "Dropdown Menu", description: "A menu of actions opened from a button.", category: "Overlays" },
  empty: { title: "Empty", description: "An empty state with an icon, message and next steps.", category: "Feedback" },
  field: { title: "Field", description: "Wires a label, hint and error to the control inside it.", category: "Forms" },
  "hover-card": { title: "Hover Card", description: "A preview shown when hovering or focusing a link.", category: "Overlays" },
  input: { title: "Input", description: "A text field with leading and trailing slots.", category: "Forms" },
  "input-otp": { title: "Input OTP", description: "A one-time-code field with grouped boxes.", category: "Forms" },
  kbd: { title: "Kbd", description: "Displays a keyboard key or shortcut.", category: "Display" },
  label: { title: "Label", description: "An accessible label for a form control.", category: "Forms" },
  menubar: { title: "Menubar", description: "A desktop-style row of menus.", category: "Overlays" },
  "navigation-menu": { title: "Navigation Menu", description: "A site header menu whose items open panels of links.", category: "Navigation" },
  pagination: { title: "Pagination", description: "Page navigation that works out its own page list.", category: "Navigation" },
  popover: { title: "Popover", description: "Floating content anchored to a trigger.", category: "Overlays" },
  progress: { title: "Progress", description: "A progress bar, with an indeterminate mode.", category: "Feedback" },
  "radio-group": { title: "Radio Group", description: "A set of options where only one can be chosen.", category: "Forms" },
  resizable: { title: "Resizable", description: "Panels the user can resize by dragging a handle.", category: "Layout" },
  "scroll-area": { title: "Scroll Area", description: "A scroll container with thin, themed scrollbars.", category: "Layout" },
  select: { title: "Select", description: "A list of options opened from a trigger.", category: "Forms" },
  separator: { title: "Separator", description: "A dividing line, optionally with a label.", category: "Layout" },
  sheet: { title: "Sheet", description: "A panel that slides in from any screen edge.", category: "Overlays" },
  sidebar: { title: "Sidebar", description: "A collapsible app sidebar that becomes a sheet on mobile.", category: "Navigation" },
  skeleton: { title: "Skeleton", description: "A shimmering placeholder shown while content loads.", category: "Feedback" },
  slider: { title: "Slider", description: "Picks a value or a range by dragging a thumb.", category: "Forms" },
  spinner: { title: "Spinner", description: "An animated loading indicator.", category: "Feedback" },
  switch: { title: "Switch", description: "An on/off toggle.", category: "Forms" },
  table: { title: "Table", description: "A styled table with striped, dense and sticky-header modes.", category: "Data" },
  tabs: { title: "Tabs", description: "Switches between panels, as underline tabs or pills.", category: "Navigation" },
  textarea: { title: "Textarea", description: "A multi-line text field that can grow with its content.", category: "Forms" },
  toast: { title: "Toast", description: "Brief notifications raised from anywhere with toast().", category: "Feedback" },
  toggle: { title: "Toggle", description: "A two-state button, alone or in a group.", category: "Forms" },
  tooltip: { title: "Tooltip", description: "A short label shown on hover or focus.", category: "Overlays" },
};

/** Ready-made screens composed from the components. Published as "block-<name>". */
/** @type {Record<string, ItemMeta>} */
export const blocks = {
  login: { title: "Login", description: "A sign-in card with validation, a loading state and an error message.", category: "Blocks" },
  signup: { title: "Signup", description: "A sign-up card with a password strength meter and a terms checkbox.", category: "Blocks" },
  settings: { title: "Settings", description: "An account settings page with profile, notifications and delete account.", category: "Blocks" },
  "not-found": { title: "404 page", description: "A not-found page with a way back and a few useful links.", category: "Blocks" },
  "error-page": { title: "Error page", description: "An error page for any status code, with retry and a support reference.", category: "Blocks" },
  dashboard: { title: "Dashboard", description: "An app shell with a sidebar, stat cards, a chart and an orders table.", category: "Blocks" },
  "forgot-password": { title: "Forgot password", description: "A password reset form with email validation and a clear confirmation state.", category: "Blocks" },
  "otp-verify": { title: "OTP verification", description: "A six-digit email verification step with paste, autofill and resend affordances.", category: "Blocks" },
  pricing: { title: "Pricing", description: "Three responsive pricing tiers with monthly and yearly billing options.", category: "Blocks" },
  "hero-section": { title: "Hero section", description: "A responsive marketing hero with a prominent message and clear actions.", category: "Blocks" },
  "kanban-board": { title: "Kanban board", description: "A sprint board with keyboard-accessible cards you can move between columns.", category: "Blocks" },
  analytics: { title: "Analytics", description: "A web analytics overview: KPIs, traffic by source, devices and top pages for a chosen period.", category: "Blocks" },
  profile: { title: "Profile", description: "An editable profile page for personal details, bio and account identity.", category: "Blocks" },
  navbar: { title: "Navbar", description: "A sticky site header with links, sign in and a main action, with a menu sheet on phones.", category: "Blocks" },
  features: { title: "Features", description: "A grid of product features, each with an icon, a title and a short description.", category: "Blocks" },
  "bento-grid": { title: "Bento grid", description: "Product highlights as tiles in two sizes, each with a small visual.", category: "Blocks" },
  "logo-cloud": { title: "Logo cloud", description: "A row of customer logos under a short line of social proof.", category: "Blocks" },
  testimonials: { title: "Testimonials", description: "Customer quotes with names, roles and star ratings in a flowing column layout.", category: "Blocks" },
  stats: { title: "Stats", description: "A row of headline numbers, each with a label and a short note.", category: "Blocks" },
  faq: { title: "FAQ", description: "Common questions in an accordion, next to a heading and a way to get in touch.", category: "Blocks" },
  cta: { title: "Call to action", description: "A closing call to action on a brand-coloured panel, with one or two buttons.", category: "Blocks" },
  footer: { title: "Footer", description: "A site footer with link columns, a newsletter signup, social links and a copyright line.", category: "Blocks" },
  contact: { title: "Contact", description: "Ways to reach you next to a validated contact form with a sent state.", category: "Blocks" },
  "blog-posts": { title: "Blog posts", description: "Post cards with a cover, category, date, reading time and author.", category: "Blocks" },
  team: { title: "Team", description: "The people behind the product, each with a photo or initials, a role and a short bio.", category: "Blocks" },
  steps: { title: "How it works", description: "Numbered steps, each with a short title and a sentence or two.", category: "Blocks" },
  comparison: { title: "Comparison table", description: "Your product next to the alternatives, feature by feature, with ticks, dashes and prices.", category: "Blocks" },
  newsletter: { title: "Newsletter", description: "An email signup on a panel, with validation, a loading state and a thank-you.", category: "Blocks" },
  changelog: { title: "Changelog", description: "Dated releases on a timeline, each with a version, a title, a note and its kind.", category: "Blocks" },
  content: { title: "Content", description: "A block of text, such as a story or an about section, with an optional picture beside it.", category: "Blocks" },
};

/** Shared helpers that components import. Installed automatically when a component needs them. */
/** @type {Record<string, ItemMeta & { file: string }>} */
export const libs = {
  cn: { file: "cn.ts", title: "cn", description: "Merges class names, resolving Tailwind conflicts.", category: "Lib" },
  tone: { file: "tone.ts", title: "Tone", description: "Maps the five tones onto local CSS variables.", category: "Lib" },
  icons: { file: "icons.tsx", title: "Icons", description: "The small icon set the components use internally.", category: "Lib" },
  "field-context": { file: "field-context.tsx", title: "Field context", description: "Lets a control read its label, hint and error wiring from Field.", category: "Lib" },
  overlay: { file: "overlay.tsx", title: "Overlay styles", description: "Shared styles for dialogs, popovers and menus.", category: "Lib" },
  "chart-format": { file: "chart-format.ts", title: "Chart format", description: "Number formats, palette colours and percent change for the charts.", category: "Lib" },
  "theme-script": { file: "theme-script.ts", title: "Theme script", description: "Applies the saved theme before first paint; safe to call in a server layout.", category: "Lib" },
  control: { file: "control.ts", title: "Control styles", description: "Shared styles for button-like form triggers.", category: "Lib" },
};

/** The stylesheet with the design tokens. Installed by `init`. */
export const theme = {
  file: "blox.css",
  title: "Theme",
  description: "Design tokens for light and dark themes, exposed as Tailwind utilities.",
  category: "Style",
};

/** What `init` installs before any component. */
export const initItems = ["theme", "cn"];

/**
 * Whole starter apps in templates/<name>, installed with `blox create`. Their own files are
 * copied as they are; the components and helpers they import come from the registry.
 */
/** @type {Record<string, ItemMeta & { pages: string[] }>} */
export const templates = {
  dashboard: {
    title: "Admin dashboard",
    description: "A Next.js store admin with a collapsible sidebar, KPI cards and charts, an orders table with export and refunds, customers, analytics and settings.",
    category: "Templates",
    pages: [
      { title: "Overview", path: "/", description: "KPI cards with sparklines, revenue against last year, sales by channel, top products and recent orders." },
      { title: "Orders", path: "/orders", description: "Filter by status, search, sort, select rows, export CSV, open an order in a sheet and refund it with undo." },
      { title: "Customers", path: "/customers", description: "A searchable customer list with spend and status, and an invite dialog with validation." },
      { title: "Analytics", path: "/analytics", description: "Visitors and sign-ups on two scales, orders by weekday, a conversion gauge and top pages." },
      { title: "Settings", path: "/settings", description: "Profile form, notification switches, light or dark appearance and a confirmed delete." },
    ],
  },
  landing: {
    title: "SaaS landing site",
    description: "A Next.js marketing site for a software product: a home page with a live product preview, features, testimonials and FAQ, plus pricing, a blog and a contact page.",
    category: "Templates",
    pages: [
      { title: "Home", path: "/", description: "Hero with a live product preview, logo cloud, features, bento grid, stats, testimonials, FAQ and a call to action." },
      { title: "Pricing", path: "/pricing", description: "Three plans with a monthly or yearly switch, pricing questions and a call to action." },
      { title: "Blog", path: "/blog", description: "Post cards with a cover, category, date, reading time and author." },
      { title: "Blog post", path: "/blog/how-we-cut-onboarding-drop-off", description: "An article page with its author and date, and more posts to read after it." },
      { title: "Contact", path: "/contact", description: "Contact details next to a validated form, with the plan chosen on the pricing page filled in." },
    ],
  },
  // The base "blox create --page" builds on; not shown in the templates gallery.
  starter: {
    title: "Starter",
    description: "A minimal Next.js app with Blox UI set up: the theme, dark mode and a home page to replace.",
    category: "Templates",
    listed: false,
    pages: [{ title: "Home", path: "/", description: "A short welcome with where to go next." }],
  },
};

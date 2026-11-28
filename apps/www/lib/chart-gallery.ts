/** Every chart variant on /charts, grouped into sections. Each id is a file in chart-gallery/. */

export interface ChartVariant {
  id: string;
  title: string;
  description: string;
  /** Registry items the example uses, for its install command. */
  components: string[];
  /** Take the full row on wide screens. */
  wide?: boolean;
}

export interface ChartSection {
  id: string;
  title: string;
  description: string;
  variants: ChartVariant[];
}

export const chartSections: ChartSection[] = [
  {
    id: "area",
    title: "Area charts",
    description: "Values over time, filled to show volume.",
    variants: [
      { id: "area-simple", title: "Simple", description: "One series with a gradient fill.", components: ["area-chart"] },
      { id: "area-stacked", title: "Stacked", description: "Sources that add up to a total. Click the legend to hide one.", components: ["area-chart"] },
      { id: "area-percent", title: "Share of total", description: "Each series as a percentage of the whole.", components: ["area-chart"] },
      { id: "area-step", title: "Step with a goal", description: "Values that change in steps, against a target line.", components: ["area-chart"] },
    ],
  },
  {
    id: "bar",
    title: "Bar charts",
    description: "Compare values across categories.",
    variants: [
      { id: "bar-grouped", title: "Grouped", description: "Two series side by side per category.", components: ["bar-chart"] },
      { id: "bar-stacked", title: "Stacked", description: "Parts of each day's total, with a total in the tooltip.", components: ["bar-chart"] },
      { id: "bar-horizontal", title: "Horizontal", description: "Long category names read best down the side.", components: ["bar-chart"] },
      { id: "bar-sign", title: "Positive and negative", description: "Green above zero, red below.", components: ["bar-chart"] },
      { id: "bar-percent", title: "Progress by team", description: "Horizontal bars as shares of 100%.", components: ["bar-chart"], wide: true },
    ],
  },
  {
    id: "line",
    title: "Line charts",
    description: "Trends over time, one line per series.",
    variants: [
      { id: "line-multi", title: "Several series", description: "Hover the legend to focus one. Includes an SLO line.", components: ["line-chart"] },
      { id: "line-comparison", title: "This week against last", description: "A dashed line for the previous period.", components: ["line-chart"] },
      { id: "line-forecast", title: "Actual and forecast", description: "The forecast picks up where the actuals stop.", components: ["line-chart"] },
    ],
  },
  {
    id: "donut",
    title: "Donut and pie charts",
    description: "Parts of a whole, with values and shares listed.",
    variants: [
      { id: "donut-spending", title: "Donut", description: "Hover a slice to see it in the middle; click the list to leave it out.", components: ["donut-chart"], wide: true },
      { id: "donut-pie", title: "Pie", description: "The classic, with the same legend.", components: ["donut-chart"] },
      { id: "donut-semi", title: "Half ring", description: "Compact, for a split of a few statuses.", components: ["donut-chart"] },
    ],
  },
  {
    id: "combo",
    title: "Combo charts",
    description: "Bars and lines together.",
    variants: [
      { id: "combo-margin", title: "Revenue and margin", description: "Currency bars, with the margin on its own axis.", components: ["combo-chart"] },
      { id: "combo-stacked", title: "Stacked against a target", description: "Stacked bars and a dashed target line on one axis.", components: ["combo-chart"] },
    ],
  },
  {
    id: "radial",
    title: "Radial and radar charts",
    description: "Progress rings, gauges and spider webs.",
    variants: [
      { id: "radial-goals", title: "Goal rings", description: "Several goals, innermost first.", components: ["radial-chart"] },
      { id: "radial-storage", title: "Single ring", description: "One value against a maximum.", components: ["radial-chart"] },
      { id: "radar-compare", title: "Radar comparison", description: "Two products across six qualities.", components: ["radar-chart"] },
      { id: "radar-skills", title: "Radar with a circle grid", description: "Your skills against what a role needs.", components: ["radar-chart"], wide: true },
    ],
  },
  {
    id: "small",
    title: "Small charts",
    description: "Compact charts for cards, tables and status pages.",
    variants: [
      { id: "sparkline-table", title: "Sparklines in a table", description: "Green or red by how each price moved.", components: ["sparkline"] },
      { id: "bar-list-pages", title: "Bar list", description: "Top pages with shares and a show-all button.", components: ["bar-list"] },
      { id: "segmented-storage", title: "Segmented bar", description: "Storage by file type, with the free space.", components: ["segmented-bar"] },
      { id: "uptime-status", title: "Uptime tracker", description: "One block per day. Hover or use the arrow keys.", components: ["uptime-tracker"] },
      { id: "gauge-row", title: "Gauges", description: "Colour bands for healthy, busy and overloaded.", components: ["gauge"] },
      { id: "gauge-needle", title: "Needle gauge", description: "A credit score with named bands.", components: ["gauge"] },
    ],
  },
  {
    id: "kpi",
    title: "KPI cards",
    description: "Key numbers with their change, trend and goal.",
    variants: [
      { id: "kpi-grid", title: "KPI grid", description: "Four metrics, each with a sparkline that matches its change.", components: ["kpi-card"], wide: true },
      { id: "kpi-target", title: "Goal and custom format", description: "Progress to a target, and a time where lower is better.", components: ["kpi-card"], wide: true },
      { id: "kpi-loading", title: "Loading", description: "Placeholders while the numbers load.", components: ["kpi-card"], wide: true },
    ],
  },
];

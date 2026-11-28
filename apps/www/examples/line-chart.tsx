import { LineChart } from "@blox-ui/ui";

const signups = [
  { day: "Mon", thisWeek: 182, lastWeek: 154 },
  { day: "Tue", thisWeek: 214, lastWeek: 171 },
  { day: "Wed", thisWeek: 198, lastWeek: 189 },
  { day: "Thu", thisWeek: 251, lastWeek: 176 },
  { day: "Fri", thisWeek: 276, lastWeek: 203 },
  { day: "Sat", thisWeek: 162, lastWeek: 141 },
  { day: "Sun", thisWeek: 148, lastWeek: 130 },
];

const latency = [
  { hour: "00:00", api: 182, web: 241, search: 312 },
  { hour: "04:00", api: 171, web: 228, search: 296 },
  { hour: "08:00", api: 236, web: 305, search: 388 },
  { hour: "12:00", api: 268, web: 342, search: 421 },
  { hour: "16:00", api: 251, web: 318, search: 405 },
  { hour: "20:00", api: 204, web: 276, search: 351 },
];

export default function LineChartExample() {
  return (
    <div className="grid w-full max-w-2xl gap-10">
      <figure className="grid gap-3">
        <figcaption className="text-sm font-medium">Signups, this week against last week</figcaption>
        <LineChart
          data={signups}
          x="day"
          series={[
            { key: "thisWeek", label: "This week" },
            { key: "lastWeek", label: "Last week", color: "var(--bx-muted)", dashed: true },
          ]}
          showDots
          height={260}
          aria-label="Daily signups this week compared with last week"
        />
      </figure>
      <figure className="grid gap-3">
        <figcaption className="text-sm font-medium">Response time by service. Hover the legend to focus one.</figcaption>
        <LineChart
          data={latency}
          x="hour"
          series={[
            { key: "api", label: "API" },
            { key: "web", label: "Web" },
            { key: "search", label: "Search" },
          ]}
          format={(ms) => `${Math.round(ms)} ms`}
          referenceLines={[{ value: 400, label: "SLO 400 ms", color: "var(--bx-danger)" }]}
          height={260}
          aria-label="Response time by service through the day"
        />
      </figure>
    </div>
  );
}

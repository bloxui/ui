import { LineChart } from "@blox-ui/ui";

const data = [
  { hour: "00:00", api: 182, web: 241, search: 312 },
  { hour: "04:00", api: 171, web: 228, search: 296 },
  { hour: "08:00", api: 236, web: 305, search: 388 },
  { hour: "12:00", api: 268, web: 342, search: 421 },
  { hour: "16:00", api: 251, web: 318, search: 405 },
  { hour: "20:00", api: 204, web: 276, search: 351 },
];

export default function LineMulti() {
  return (
    <LineChart
      data={data}
      x="hour"
      series={[
        { key: "api", label: "API" },
        { key: "web", label: "Web" },
        { key: "search", label: "Search" },
      ]}
      format={(ms) => `${Math.round(ms)} ms`}
      referenceLines={[{ value: 400, label: "SLO 400 ms", color: "var(--bx-danger)" }]}
      height={240}
      aria-label="Response time by service through the day"
    />
  );
}

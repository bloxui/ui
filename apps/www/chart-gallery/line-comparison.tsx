import { LineChart } from "@blox-ui/ui";

const data = [
  { day: "Mon", thisWeek: 182, lastWeek: 154 },
  { day: "Tue", thisWeek: 214, lastWeek: 171 },
  { day: "Wed", thisWeek: 198, lastWeek: 189 },
  { day: "Thu", thisWeek: 251, lastWeek: 176 },
  { day: "Fri", thisWeek: 276, lastWeek: 203 },
  { day: "Sat", thisWeek: 162, lastWeek: 141 },
  { day: "Sun", thisWeek: 148, lastWeek: 130 },
];

export default function LineComparison() {
  return (
    <LineChart
      data={data}
      x="day"
      series={[
        { key: "thisWeek", label: "This week" },
        { key: "lastWeek", label: "Last week", color: "var(--bx-muted)", dashed: true },
      ]}
      showDots
      height={240}
      aria-label="Signups this week compared with last week"
    />
  );
}

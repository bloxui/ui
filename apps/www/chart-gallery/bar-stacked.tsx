import { BarChart } from "@blox-ui/ui";

const data = [
  { day: "Mon", new: 32, returning: 58, churned: 6 },
  { day: "Tue", new: 41, returning: 61, churned: 4 },
  { day: "Wed", new: 38, returning: 66, churned: 7 },
  { day: "Thu", new: 47, returning: 70, churned: 5 },
  { day: "Fri", new: 52, returning: 74, churned: 9 },
  { day: "Sat", new: 29, returning: 44, churned: 3 },
  { day: "Sun", new: 24, returning: 39, churned: 2 },
];

export default function BarStacked() {
  return (
    <BarChart
      data={data}
      x="day"
      series={[
        { key: "returning", label: "Returning" },
        { key: "new", label: "New" },
        { key: "churned", label: "Churned", color: "var(--bx-chart-8)" },
      ]}
      stack="stacked"
      height={240}
      aria-label="Customers per day by type, stacked"
    />
  );
}

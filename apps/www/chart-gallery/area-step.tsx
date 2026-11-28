import { AreaChart } from "@blox-ui/ui";

const data = [
  { week: "W1", seats: 120 },
  { week: "W2", seats: 120 },
  { week: "W3", seats: 145 },
  { week: "W4", seats: 145 },
  { week: "W5", seats: 180 },
  { week: "W6", seats: 210 },
  { week: "W7", seats: 210 },
  { week: "W8", seats: 240 },
];

export default function AreaStep() {
  return (
    <AreaChart
      data={data}
      x="week"
      series={[{ key: "seats", label: "Paid seats", color: "var(--bx-chart-7)" }]}
      curve="step"
      fill="solid"
      referenceLines={[{ value: 200, label: "Goal" }]}
      height={240}
      aria-label="Paid seats by week, against a goal of 200"
    />
  );
}

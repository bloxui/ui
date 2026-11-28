import { ComboChart } from "@blox-ui/ui";

const months = [
  { month: "Jan", revenue: 42000, costs: 31000, margin: 26.2 },
  { month: "Feb", revenue: 46500, costs: 32800, margin: 29.5 },
  { month: "Mar", revenue: 44100, costs: 33900, margin: 23.1 },
  { month: "Apr", revenue: 51800, costs: 35200, margin: 32.0 },
  { month: "May", revenue: 57300, costs: 37100, margin: 35.3 },
  { month: "Jun", revenue: 61900, costs: 38400, margin: 38.0 },
];

export default function ComboChartExample() {
  return (
    <figure className="grid w-full max-w-2xl gap-3">
      <figcaption className="text-sm font-medium">Revenue and costs, with profit margin on the right axis</figcaption>
      <ComboChart
        data={months}
        x="month"
        bars={[
          { key: "revenue", label: "Revenue" },
          { key: "costs", label: "Costs" },
        ]}
        lines={[{ key: "margin", label: "Margin", color: "var(--bx-chart-3)" }]}
        format="currency"
        lineFormat="percent"
        height={300}
        aria-label="Monthly revenue and costs, with profit margin"
      />
    </figure>
  );
}

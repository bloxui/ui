import { BarChart } from "@blox-ui/ui";

const data = [
  { quarter: "Q1", online: 48200, retail: 31400 },
  { quarter: "Q2", online: 53900, retail: 29800 },
  { quarter: "Q3", online: 61200, retail: 33100 },
  { quarter: "Q4", online: 72800, retail: 38600 },
];

export default function BarGrouped() {
  return (
    <BarChart
      data={data}
      x="quarter"
      series={[
        { key: "online", label: "Online" },
        { key: "retail", label: "Retail" },
      ]}
      format="currency"
      height={240}
      aria-label="Online and retail sales per quarter"
    />
  );
}

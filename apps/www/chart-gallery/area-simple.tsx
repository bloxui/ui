import { AreaChart } from "@blox-ui/ui";

const data = [
  { month: "Jan", revenue: 18400 },
  { month: "Feb", revenue: 21900 },
  { month: "Mar", revenue: 20300 },
  { month: "Apr", revenue: 26800 },
  { month: "May", revenue: 25100 },
  { month: "Jun", revenue: 31200 },
  { month: "Jul", revenue: 34600 },
  { month: "Aug", revenue: 38900 },
];

export default function AreaSimple() {
  return <AreaChart data={data} x="month" series={[{ key: "revenue", label: "Revenue" }]} format="currency" height={240} aria-label="Revenue by month" />;
}

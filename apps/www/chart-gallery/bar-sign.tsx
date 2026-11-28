import { BarChart } from "@blox-ui/ui";

const data = [
  { month: "Jan", profit: 12400 },
  { month: "Feb", profit: 8100 },
  { month: "Mar", profit: -3200 },
  { month: "Apr", profit: 5600 },
  { month: "May", profit: -1400 },
  { month: "Jun", profit: 14900 },
  { month: "Jul", profit: 9700 },
];

export default function BarSign() {
  return <BarChart data={data} x="month" series={[{ key: "profit", label: "Profit" }]} colorBySign format="currency" height={240} aria-label="Profit and loss by month" />;
}

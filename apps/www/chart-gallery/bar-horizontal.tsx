import { BarChart } from "@blox-ui/ui";

const data = [
  { browser: "Chrome", users: 18400 },
  { browser: "Safari", users: 9200 },
  { browser: "Edge", users: 3100 },
  { browser: "Firefox", users: 1900 },
  { browser: "Samsung Internet", users: 1400 },
];

export default function BarHorizontal() {
  return (
    <BarChart
      data={data}
      x="browser"
      series={[{ key: "users", label: "Users", color: "var(--bx-chart-3)" }]}
      orientation="horizontal"
      format="compact"
      showGrid={false}
      height={240}
      aria-label="Users by browser"
    />
  );
}

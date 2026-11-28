import { LineChart } from "@blox-ui/ui";

// Actuals stop in June; the forecast starts from the last actual value so the lines meet.
const data = [
  { month: "Jan", actual: 42000, forecast: null },
  { month: "Feb", actual: 47000, forecast: null },
  { month: "Mar", actual: 45000, forecast: null },
  { month: "Apr", actual: 53000, forecast: null },
  { month: "May", actual: 58000, forecast: null },
  { month: "Jun", actual: 61000, forecast: 61000 },
  { month: "Jul", actual: null, forecast: 66000 },
  { month: "Aug", actual: null, forecast: 70000 },
  { month: "Sep", actual: null, forecast: 75000 },
];

export default function LineForecast() {
  return (
    <LineChart
      data={data}
      x="month"
      series={[
        { key: "actual", label: "Actual" },
        { key: "forecast", label: "Forecast", color: "var(--bx-chart-7)", dashed: true },
      ]}
      format="compact-currency"
      height={240}
      aria-label="Monthly recurring revenue, actual and forecast"
    />
  );
}

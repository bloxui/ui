import { BarChart } from "@blox-ui/ui";

const sales = [
  { quarter: "Q1", online: 48200, retail: 31400 },
  { quarter: "Q2", online: 53900, retail: 29800 },
  { quarter: "Q3", online: 61200, retail: 33100 },
  { quarter: "Q4", online: 72800, retail: 38600 },
];

const countries = [
  { country: "United States", users: 18400 },
  { country: "India", users: 15200 },
  { country: "Germany", users: 8900 },
  { country: "Brazil", users: 6100 },
  { country: "Japan", users: 4300 },
];

const profit = [
  { month: "Jan", profit: 12400 },
  { month: "Feb", profit: 8100 },
  { month: "Mar", profit: -3200 },
  { month: "Apr", profit: 5600 },
  { month: "May", profit: -1400 },
  { month: "Jun", profit: 14900 },
];

export default function BarChartExample() {
  return (
    <div className="grid w-full max-w-2xl gap-10">
      <figure className="grid gap-3">
        <figcaption className="text-sm font-medium">Sales by channel, per quarter</figcaption>
        <BarChart
          data={sales}
          x="quarter"
          series={[
            { key: "online", label: "Online" },
            { key: "retail", label: "Retail" },
          ]}
          format="currency"
          height={260}
          aria-label="Online and retail sales per quarter"
        />
      </figure>
      <div className="grid gap-10 sm:grid-cols-2">
        <figure className="grid gap-3">
          <figcaption className="text-sm font-medium">Users by country</figcaption>
          <BarChart
            data={countries}
            x="country"
            series={[{ key: "users", label: "Users", color: "var(--bx-chart-3)" }]}
            orientation="horizontal"
            format="compact"
            showGrid={false}
            height={220}
            aria-label="Users by country"
          />
        </figure>
        <figure className="grid gap-3">
          <figcaption className="text-sm font-medium">Monthly profit and loss</figcaption>
          <BarChart
            data={profit}
            x="month"
            series={[{ key: "profit", label: "Profit" }]}
            colorBySign
            format="currency"
            height={220}
            aria-label="Profit and loss by month"
          />
        </figure>
      </div>
    </div>
  );
}

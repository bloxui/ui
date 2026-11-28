import { AreaChart } from "@blox-ui/ui";

const traffic = [
  { month: "Jan", organic: 4200, paid: 2400, referral: 1100 },
  { month: "Feb", organic: 4800, paid: 2100, referral: 1300 },
  { month: "Mar", organic: 5100, paid: 2900, referral: 1250 },
  { month: "Apr", organic: 5900, paid: 3200, referral: 1500 },
  { month: "May", organic: 6400, paid: 3000, referral: 1720 },
  { month: "Jun", organic: 7100, paid: 3600, referral: 1900 },
  { month: "Jul", organic: 7600, paid: 3400, referral: 2150 },
  { month: "Aug", organic: 8300, paid: 3900, referral: 2300 },
];

const revenue = [
  { month: "Jan", revenue: 18400 },
  { month: "Feb", revenue: 21900 },
  { month: "Mar", revenue: 20300 },
  { month: "Apr", revenue: 26800 },
  { month: "May", revenue: 25100 },
  { month: "Jun", revenue: 31200 },
  { month: "Jul", revenue: 34600 },
  { month: "Aug", revenue: 38900 },
];

const series = [
  { key: "organic", label: "Organic" },
  { key: "paid", label: "Paid" },
  { key: "referral", label: "Referral" },
];

export default function AreaChartExample() {
  return (
    <div className="grid w-full max-w-2xl gap-10">
      <figure className="grid gap-3">
        <figcaption className="text-sm font-medium">Revenue, with a $30K target</figcaption>
        <AreaChart
          data={revenue}
          x="month"
          series={[{ key: "revenue", label: "Revenue" }]}
          format="currency"
          referenceLines={[{ value: 30000, label: "Target" }]}
          height={240}
          aria-label="Revenue by month, January to August"
        />
      </figure>
      <figure className="grid gap-3">
        <figcaption className="text-sm font-medium">Visitors by source, stacked. Click the legend to hide a source.</figcaption>
        <AreaChart data={traffic} x="month" series={series} stack="stacked" format="compact" height={260} aria-label="Visitors by source" />
      </figure>
      <figure className="grid gap-3">
        <figcaption className="text-sm font-medium">Share of visitors by source</figcaption>
        <AreaChart data={traffic} x="month" series={series} stack="percent" curve="linear" height={220} aria-label="Share of visitors by source" />
      </figure>
    </div>
  );
}

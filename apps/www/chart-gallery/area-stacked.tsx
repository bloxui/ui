import { AreaChart } from "@blox-ui/ui";

const data = [
  { month: "Jan", organic: 4200, paid: 2400, referral: 1100 },
  { month: "Feb", organic: 4800, paid: 2100, referral: 1300 },
  { month: "Mar", organic: 5100, paid: 2900, referral: 1250 },
  { month: "Apr", organic: 5900, paid: 3200, referral: 1500 },
  { month: "May", organic: 6400, paid: 3000, referral: 1720 },
  { month: "Jun", organic: 7100, paid: 3600, referral: 1900 },
];

export default function AreaStacked() {
  return (
    <AreaChart
      data={data}
      x="month"
      series={[
        { key: "organic", label: "Organic" },
        { key: "paid", label: "Paid" },
        { key: "referral", label: "Referral" },
      ]}
      stack="stacked"
      format="compact"
      height={240}
      aria-label="Visitors by source, stacked"
    />
  );
}

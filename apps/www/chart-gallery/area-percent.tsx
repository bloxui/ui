import { AreaChart } from "@blox-ui/ui";

const data = [
  { year: "2020", mobile: 52, desktop: 44, tablet: 4 },
  { year: "2021", mobile: 55, desktop: 41, tablet: 4 },
  { year: "2022", mobile: 58, desktop: 39, tablet: 3 },
  { year: "2023", mobile: 61, desktop: 36, tablet: 3 },
  { year: "2024", mobile: 63, desktop: 35, tablet: 2 },
  { year: "2025", mobile: 66, desktop: 32, tablet: 2 },
];

export default function AreaPercent() {
  return (
    <AreaChart
      data={data}
      x="year"
      series={[
        { key: "mobile", label: "Mobile" },
        { key: "desktop", label: "Desktop" },
        { key: "tablet", label: "Tablet" },
      ]}
      stack="percent"
      curve="linear"
      format="percent"
      height={240}
      aria-label="Share of traffic by device"
    />
  );
}

import { RadialChart } from "@blox-ui/ui";

export default function RadialStorage() {
  return (
    <RadialChart
      data={[{ name: "Used", gb: 412 }]}
      category="name"
      value="gb"
      max={500}
      format={(gb) => `${gb} GB`}
      centerCaption="of 500 GB"
      colors={["var(--bx-chart-5)"]}
      aria-label="Storage used: 412 of 500 GB"
    />
  );
}

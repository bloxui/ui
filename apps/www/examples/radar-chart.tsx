import { RadarChart } from "@blox-ui/ui";

const phones = [
  { quality: "Camera", nova: 92, pulse: 78 },
  { quality: "Battery", nova: 71, pulse: 94 },
  { quality: "Display", nova: 88, pulse: 82 },
  { quality: "Speed", nova: 90, pulse: 76 },
  { quality: "Price", nova: 58, pulse: 86 },
  { quality: "Build", nova: 84, pulse: 72 },
];

export default function RadarChartExample() {
  return (
    <figure className="grid w-full max-w-lg gap-3">
      <figcaption className="text-sm font-medium">Two phones compared, scored out of 100</figcaption>
      <RadarChart
        data={phones}
        axis="quality"
        series={[
          { key: "nova", label: "Nova X" },
          { key: "pulse", label: "Pulse 5" },
        ]}
        max={100}
        aria-label="Nova X and Pulse 5 scored on six qualities"
      />
    </figure>
  );
}

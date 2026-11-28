import { RadarChart } from "@blox-ui/ui";

const data = [
  { quality: "Camera", nova: 92, pulse: 78 },
  { quality: "Battery", nova: 71, pulse: 94 },
  { quality: "Display", nova: 88, pulse: 82 },
  { quality: "Speed", nova: 90, pulse: 76 },
  { quality: "Price", nova: 58, pulse: 86 },
  { quality: "Build", nova: 84, pulse: 72 },
];

export default function RadarCompare() {
  return (
    <RadarChart
      data={data}
      axis="quality"
      series={[
        { key: "nova", label: "Nova X" },
        { key: "pulse", label: "Pulse 5" },
      ]}
      max={100}
      height={280}
      aria-label="Two phones scored on six qualities"
    />
  );
}

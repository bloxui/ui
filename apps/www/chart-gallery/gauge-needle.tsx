import { Gauge } from "@blox-ui/ui";

const bands = [
  { upTo: 580, color: "var(--bx-danger)", label: "Poor" },
  { upTo: 670, color: "var(--bx-warning)", label: "Fair" },
  { upTo: 740, color: "var(--bx-chart-1)", label: "Good" },
  { upTo: 850, color: "var(--bx-success)", label: "Excellent" },
];

export default function GaugeNeedle() {
  return (
    <div className="grid justify-items-center">
      <Gauge label="Credit score" value={712} min={300} max={850} thresholds={bands} showBands variant="needle" />
    </div>
  );
}

import { Gauge } from "@blox-ui/ui";

const load = [
  { upTo: 60, color: "var(--bx-success)", label: "Healthy" },
  { upTo: 85, color: "var(--bx-warning)", label: "Busy" },
  { upTo: 100, color: "var(--bx-danger)", label: "Overloaded" },
];

const credit = [
  { upTo: 580, color: "var(--bx-danger)", label: "Poor" },
  { upTo: 670, color: "var(--bx-warning)", label: "Fair" },
  { upTo: 740, color: "var(--bx-chart-1)", label: "Good" },
  { upTo: 850, color: "var(--bx-success)", label: "Excellent" },
];

export default function GaugeExample() {
  return (
    <div className="grid w-full max-w-2xl justify-items-center gap-10 sm:grid-cols-3">
      <Gauge label="CPU" value={47} format="percent" thresholds={load} />
      <Gauge label="Memory" value={78} format="percent" thresholds={load} showBands />
      <Gauge label="Credit score" value={712} min={300} max={850} thresholds={credit} showBands variant="needle" />
    </div>
  );
}

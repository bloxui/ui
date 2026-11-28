import { Gauge } from "@blox-ui/ui";

const load = [
  { upTo: 60, color: "var(--bx-success)", label: "Healthy" },
  { upTo: 85, color: "var(--bx-warning)", label: "Busy" },
  { upTo: 100, color: "var(--bx-danger)", label: "Overloaded" },
];

export default function GaugeRow() {
  return (
    <div className="grid justify-items-center gap-6 sm:grid-cols-2">
      <Gauge label="CPU" value={47} format="percent" thresholds={load} />
      <Gauge label="Memory" value={78} format="percent" thresholds={load} showBands />
    </div>
  );
}

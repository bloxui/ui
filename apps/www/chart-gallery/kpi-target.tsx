import { Target, Timer } from "lucide-react";
import { KpiCard } from "@blox-ui/ui";

export default function KpiTarget() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <KpiCard
        title="Quarterly revenue"
        icon={<Target />}
        value={145200}
        target={180000}
        targetLabel="Q3 goal"
        format="compact-currency"
        change={12.4}
        changeLabel="vs Q2"
      />
      <KpiCard
        title="Median response time"
        icon={<Timer />}
        tone="warning"
        value={1.8}
        previousValue={2.4}
        format={(minutes) => `${minutes.toFixed(1)} min`}
        riseIsGood={false}
        changeLabel="vs last week"
        footer="Support team, business hours only"
      />
    </div>
  );
}

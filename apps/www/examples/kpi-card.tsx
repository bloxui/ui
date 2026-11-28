import { Clock, CreditCard, RotateCcw, Users } from "lucide-react";
import { KpiCard } from "@blox-ui/ui";

const weeks = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6", "Week 7", "Week 8"];

export default function KpiCardExample() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <KpiCard
        title="Revenue"
        icon={<CreditCard />}
        value={48290}
        previousValue={42950}
        format="currency"
        changeLabel="vs last month"
        trend={[31200, 34800, 33100, 38900, 41200, 39800, 44600, 48290]}
        trendLabels={weeks}
        target={60000}
        targetLabel="Quarterly goal"
      />
      <KpiCard
        title="Active users"
        icon={<Users />}
        tone="success"
        value={12840}
        change={8.2}
        format="compact"
        changeLabel="vs last month"
        trend={[9800, 10200, 10900, 11100, 11600, 12100, 12400, 12840]}
        trendLabels={weeks}
        trendType="line"
      />
      <KpiCard
        title="Refunds"
        icon={<RotateCcw />}
        tone="danger"
        value={1120}
        previousValue={1060}
        format="currency"
        riseIsGood={false}
        changeLabel="vs last month"
        trend={[880, 920, 990, 960, 1010, 1040, 1090, 1120]}
        trendLabels={weeks}
        trendType="bar"
        variant="compact"
      />
      <KpiCard
        title="Median response time"
        icon={<Clock />}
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

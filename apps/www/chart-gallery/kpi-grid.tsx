import { CreditCard, RotateCcw, ShoppingCart, Users } from "lucide-react";
import { KpiCard } from "@blox-ui/ui";

const weeks = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6", "Week 7", "Week 8"];

export default function KpiGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <KpiCard
        title="Revenue"
        icon={<CreditCard />}
        value={48290}
        previousValue={42950}
        format="currency"
        changeLabel="vs last month"
        trend={[31200, 34800, 33100, 38900, 41200, 39800, 44600, 48290]}
        trendLabels={weeks}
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
        title="Orders"
        icon={<ShoppingCart />}
        tone="neutral"
        value={1284}
        previousValue={1302}
        changeLabel="vs last month"
        trend={[1180, 1240, 1210, 1290, 1330, 1270, 1302, 1284]}
        trendLabels={weeks}
        trendType="bar"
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
      />
    </div>
  );
}

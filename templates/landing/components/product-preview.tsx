import { AreaChart } from "@/components/ui/area-chart";
import { BarList } from "@/components/ui/bar-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KpiCard } from "@/components/ui/kpi-card";

const weeks = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const visitors = [8200, 9100, 8800, 10400, 11900, 11300, 13600, 15200];
const traffic = weeks.map((week, index) => ({ week, visitors: visitors[index]!, signups: Math.round(visitors[index]! * (0.045 + index * 0.002)) }));
const sources = [
  { name: "Search", value: 6420 },
  { name: "Direct", value: 4180 },
  { name: "Newsletter", value: 2650 },
  { name: "Social", value: 1950 },
];

/** A small, real dashboard built from Blox UI components, shown in the hero as the product. */
export function ProductPreview() {
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-brand-soft/60 blur-3xl" />
      <div className="rounded-2xl border border-border bg-surface p-2 shadow-raised">
        <div aria-hidden="true" className="flex items-center gap-1.5 px-3 py-2">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="ml-3 rounded-md bg-sunken px-3 py-0.5 text-xs text-muted">app.nimbus.dev/overview</span>
        </div>
        <div className="grid gap-3 rounded-xl bg-sunken p-3 sm:grid-cols-2">
          <KpiCard title="Visitors" value={15200} previousValue={13600} changeLabel="vs last week" trend={visitors} trendLabels={weeks} />
          <KpiCard title="Sign-ups" value={821} previousValue={707} changeLabel="vs last week" trend={traffic.map((row) => row.signups)} trendLabels={weeks} trendType="bar" />
          <Card className="min-w-0 sm:col-span-2">
            <CardHeader className="pb-0">
              <CardTitle className="text-sm">Visitors per week</CardTitle>
            </CardHeader>
            <CardContent>
              <AreaChart
                data={traffic}
                x="week"
                series={[{ key: "visitors", label: "Visitors" }]}
                format="compact"
                height={150}
                aria-label="Visitors per week"
              />
            </CardContent>
          </Card>
          <Card className="min-w-0 sm:col-span-2">
            <CardHeader className="pb-0">
              <CardTitle className="text-sm">Top sources</CardTitle>
            </CardHeader>
            <CardContent>
              <BarList data={sources} format="compact" nameLabel="Source" valueLabel="Visitors" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { KpiCard } from "@blox-ui/ui";

export default function KpiLoading() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <KpiCard title="Revenue" value={0} trend={[]} loading />
      <KpiCard title="Active users" value={0} loading />
    </div>
  );
}

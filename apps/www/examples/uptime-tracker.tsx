import { UptimeTracker, type UptimeDay } from "@blox-ui/ui";

// 60 days of history, oldest first, with a few incidents.
const incidents: Record<number, Pick<UptimeDay, "status" | "note">> = {
  9: { status: "degraded", note: "Slow responses for 42 min" },
  23: { status: "down", note: "Outage in eu-west, 18 min" },
  24: { status: "degraded", note: "Elevated error rate" },
  47: { status: "down", note: "Database failover, 9 min" },
};

const days: UptimeDay[] = Array.from({ length: 60 }, (_, index) => {
  const date = new Date(Date.UTC(2025, 2, 1 + index));
  const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return { label, status: index < 4 ? "none" : "up", ...incidents[index] };
});

export default function UptimeTrackerExample() {
  return (
    <div className="grid w-full max-w-2xl gap-8">
      <UptimeTracker label="API" data={days} />
      <UptimeTracker label="Dashboard" data={days.map((day) => ({ label: day.label, status: day.status === "none" ? "none" : "up" }))} />
    </div>
  );
}

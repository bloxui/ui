import { UptimeTracker, type UptimeDay } from "@blox-ui/ui";

// 45 days of history, oldest first, with a few incidents.
const incidents: Record<number, Pick<UptimeDay, "status" | "note">> = {
  8: { status: "degraded", note: "Slow responses for 42 min" },
  21: { status: "down", note: "Outage in eu-west, 18 min" },
  22: { status: "degraded", note: "Elevated error rate" },
  37: { status: "down", note: "Database failover, 9 min" },
};

const days: UptimeDay[] = Array.from({ length: 45 }, (_, index) => {
  const date = new Date(Date.UTC(2025, 2, 1 + index));
  const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return { label, status: "up", ...incidents[index] };
});

export default function UptimeStatus() {
  return <UptimeTracker label="API" data={days} />;
}

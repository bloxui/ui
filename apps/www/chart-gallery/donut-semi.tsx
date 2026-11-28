import { DonutChart } from "@blox-ui/ui";

const data = [
  { status: "Resolved", count: 412 },
  { status: "Open", count: 86 },
  { status: "Escalated", count: 14 },
];

export default function DonutSemi() {
  return (
    <DonutChart
      data={data}
      category="status"
      value="count"
      variant="semi"
      colors={["var(--bx-success)", "var(--bx-chart-4)", "var(--bx-danger)"]}
      centerCaption="Tickets"
      aria-label="Support tickets by status"
    />
  );
}

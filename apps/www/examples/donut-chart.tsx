import { DonutChart } from "@blox-ui/ui";

const spending = [
  { category: "Rent", amount: 1850 },
  { category: "Groceries", amount: 640 },
  { category: "Transport", amount: 310 },
  { category: "Dining out", amount: 285 },
  { category: "Subscriptions", amount: 96 },
];

const browsers = [
  { browser: "Chrome", share: 64.2 },
  { browser: "Safari", share: 19.1 },
  { browser: "Edge", share: 5.3 },
  { browser: "Firefox", share: 2.7 },
  { browser: "Other", share: 8.7 },
];

const tickets = [
  { status: "Resolved", count: 412 },
  { status: "Open", count: 86 },
  { status: "Escalated", count: 14 },
];

export default function DonutChartExample() {
  return (
    <div className="grid w-full max-w-2xl gap-10">
      <figure className="grid gap-3">
        <figcaption className="text-sm font-medium">Spending this month. Hover a slice, or click the list to leave one out.</figcaption>
        <DonutChart data={spending} category="category" value="amount" format="currency" aria-label="Spending by category" />
      </figure>
      <div className="grid gap-10 sm:grid-cols-2">
        <figure className="grid gap-3">
          <figcaption className="text-sm font-medium">Browser share</figcaption>
          <DonutChart data={browsers} category="browser" value="share" variant="pie" format="percent" showLegend={false} height={200} aria-label="Browser share" />
        </figure>
        <figure className="grid gap-3">
          <figcaption className="text-sm font-medium">Support tickets</figcaption>
          <DonutChart
            data={tickets}
            category="status"
            value="count"
            variant="semi"
            colors={["var(--bx-success)", "var(--bx-chart-4)", "var(--bx-danger)"]}
            centerCaption="Tickets"
            showLegend={false}
            aria-label="Support tickets by status"
          />
        </figure>
      </div>
    </div>
  );
}

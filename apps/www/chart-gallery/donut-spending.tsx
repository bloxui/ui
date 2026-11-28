import { DonutChart } from "@blox-ui/ui";

const data = [
  { category: "Rent", amount: 1850 },
  { category: "Groceries", amount: 640 },
  { category: "Transport", amount: 310 },
  { category: "Dining out", amount: 285 },
  { category: "Subscriptions", amount: 96 },
];

export default function DonutSpending() {
  return <DonutChart data={data} category="category" value="amount" format="currency" aria-label="Spending by category" />;
}

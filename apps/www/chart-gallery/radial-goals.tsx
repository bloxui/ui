import { RadialChart } from "@blox-ui/ui";

const data = [
  { goal: "Revenue", reached: 82 },
  { goal: "New customers", reached: 64 },
  { goal: "Retention", reached: 91 },
];

export default function RadialGoals() {
  return <RadialChart data={data} category="goal" value="reached" format="percent" centerCaption="Revenue" aria-label="Progress towards quarterly goals" />;
}

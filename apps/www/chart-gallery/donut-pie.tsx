import { DonutChart } from "@blox-ui/ui";

const data = [
  { plan: "Free", users: 8420 },
  { plan: "Pro", users: 2310 },
  { plan: "Team", users: 960 },
  { plan: "Enterprise", users: 140 },
];

export default function DonutPie() {
  return <DonutChart data={data} category="plan" value="users" variant="pie" format="compact" aria-label="Users by plan" />;
}

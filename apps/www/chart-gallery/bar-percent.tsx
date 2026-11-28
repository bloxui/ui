import { BarChart } from "@blox-ui/ui";

const data = [
  { team: "Design", done: 34, review: 8, todo: 6 },
  { team: "Web", done: 52, review: 14, todo: 21 },
  { team: "Mobile", done: 27, review: 9, todo: 18 },
  { team: "Platform", done: 41, review: 5, todo: 9 },
];

export default function BarPercent() {
  return (
    <BarChart
      data={data}
      x="team"
      series={[
        { key: "done", label: "Done", color: "var(--bx-success)" },
        { key: "review", label: "In review", color: "var(--bx-chart-4)" },
        { key: "todo", label: "To do", color: "var(--bx-border-strong)" },
      ]}
      orientation="horizontal"
      stack="percent"
      height={220}
      aria-label="Share of tasks by status for each team"
    />
  );
}

import { RadarChart } from "@blox-ui/ui";

const data = [
  { skill: "React", you: 8, role: 9 },
  { skill: "TypeScript", you: 7, role: 8 },
  { skill: "Testing", you: 5, role: 7 },
  { skill: "Design", you: 6, role: 5 },
  { skill: "Accessibility", you: 4, role: 7 },
];

export default function RadarSkills() {
  return (
    <RadarChart
      data={data}
      axis="skill"
      series={[
        { key: "role", label: "Role needs", color: "var(--bx-muted)", dashed: true },
        { key: "you", label: "You", color: "var(--bx-chart-7)" },
      ]}
      max={10}
      grid="circle"
      showDots={false}
      height={280}
      aria-label="Your skills against what the role needs, out of 10"
    />
  );
}

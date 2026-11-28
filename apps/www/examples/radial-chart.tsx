import { RadialChart } from "@blox-ui/ui";

const goals = [
  { goal: "Revenue", reached: 82 },
  { goal: "New customers", reached: 64 },
  { goal: "Retention", reached: 91 },
];

export default function RadialChartExample() {
  return (
    <div className="grid w-full max-w-2xl gap-10">
      <figure className="grid gap-3">
        <figcaption className="text-sm font-medium">Quarterly goals</figcaption>
        <RadialChart data={goals} category="goal" value="reached" format="percent" centerCaption="Revenue" aria-label="Progress towards quarterly goals" />
      </figure>
      <div className="grid gap-10 sm:grid-cols-2">
        <figure className="grid gap-3">
          <figcaption className="text-sm font-medium">Storage used</figcaption>
          <RadialChart
            data={[{ name: "Used", gb: 412 }]}
            category="name"
            value="gb"
            max={500}
            format={(gb) => `${gb} GB`}
            centerCaption="of 500 GB"
            colors={["var(--bx-chart-5)"]}
            height={200}
            aria-label="Storage used: 412 of 500 GB"
          />
        </figure>
        <figure className="grid gap-3">
          <figcaption className="text-sm font-medium">Customer satisfaction</figcaption>
          <RadialChart
            data={[{ name: "CSAT", score: 4.6 }]}
            category="name"
            value="score"
            max={5}
            shape="semi"
            centerLabel="4.6 / 5"
            centerCaption="CSAT"
            colors={["var(--bx-success)"]}
            height={200}
            aria-label="Customer satisfaction 4.6 out of 5"
          />
        </figure>
      </div>
    </div>
  );
}

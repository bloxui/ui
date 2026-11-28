import { SegmentedBar } from "@blox-ui/ui";

const gb = (value: number) => `${value} GB`;

export default function SegmentedBarExample() {
  return (
    <div className="grid w-full max-w-xl gap-10">
      <section className="grid gap-3">
        <div className="flex items-baseline justify-between text-sm">
          <h3 className="font-medium">Storage</h3>
          <span className="text-muted">
            <span className="font-medium text-fg">412 GB</span> of 500 GB used
          </span>
        </div>
        <SegmentedBar
          label="Storage"
          segments={[
            { label: "Photos", value: 186 },
            { label: "Videos", value: 132 },
            { label: "Documents", value: 58 },
            { label: "Apps", value: 36 },
          ]}
          max={500}
          format={gb}
        />
      </section>
      <section className="grid gap-3">
        <h3 className="text-sm font-medium">Monthly budget, against the team average</h3>
        <SegmentedBar
          label="Monthly budget"
          size="lg"
          segments={[
            { label: "Salaries", value: 42000 },
            { label: "Cloud", value: 9800 },
            { label: "Marketing", value: 7400 },
            { label: "Tools", value: 2100 },
          ]}
          marker={{ value: 55000, label: "Team average" }}
          format="compact-currency"
        />
      </section>
    </div>
  );
}

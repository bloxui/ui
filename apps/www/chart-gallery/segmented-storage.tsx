import { SegmentedBar } from "@blox-ui/ui";

export default function SegmentedStorage() {
  return (
    <div className="grid gap-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">Storage</span>
        <span className="text-muted">
          <span className="font-medium text-fg">412 GB</span> of 500 GB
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
        format={(gb) => `${gb} GB`}
      />
    </div>
  );
}

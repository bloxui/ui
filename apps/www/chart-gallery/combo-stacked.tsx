import { ComboChart } from "@blox-ui/ui";

const data = [
  { week: "W1", web: 320, ios: 210, android: 180, target: 650 },
  { week: "W2", web: 340, ios: 230, android: 190, target: 680 },
  { week: "W3", web: 310, ios: 260, android: 220, target: 710 },
  { week: "W4", web: 380, ios: 270, android: 240, target: 740 },
  { week: "W5", web: 410, ios: 300, android: 250, target: 770 },
];

export default function ComboStacked() {
  return (
    <ComboChart
      data={data}
      x="week"
      bars={[
        { key: "web", label: "Web" },
        { key: "ios", label: "iOS" },
        { key: "android", label: "Android" },
      ]}
      lines={[{ key: "target", label: "Target", color: "var(--bx-fg)", dashed: true }]}
      lineAxis="shared"
      stackBars
      height={260}
      aria-label="Weekly signups by platform against a rising target"
    />
  );
}

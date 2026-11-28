import { BarList } from "@blox-ui/ui";

const data = [
  { name: "/", value: 12940, href: "#" },
  { name: "/docs/installation", value: 6210, href: "#" },
  { name: "/pricing", value: 4820, href: "#" },
  { name: "/blog/launch-week", value: 3390, href: "#" },
  { name: "/docs/components/button", value: 2875, href: "#" },
  { name: "/changelog", value: 1460, href: "#" },
];

export default function BarListPages() {
  return <BarList data={data} nameLabel="Page" valueLabel="Visitors" format="compact" showShare limit={5} />;
}

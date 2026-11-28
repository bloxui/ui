import { BarList } from "@blox-ui/ui";

const pages = [
  { name: "/pricing", value: 4820, href: "#" },
  { name: "/", value: 12940, href: "#" },
  { name: "/docs/installation", value: 6210, href: "#" },
  { name: "/blog/launch-week", value: 3390, href: "#" },
  { name: "/docs/components/button", value: 2875, href: "#" },
  { name: "/changelog", value: 1460, href: "#" },
  { name: "/about", value: 820, href: "#" },
];

const countries = [
  { name: "United States", value: 18400 },
  { name: "India", value: 15200 },
  { name: "Germany", value: 8900 },
  { name: "Brazil", value: 6100 },
  { name: "Japan", value: 4300 },
];

export default function BarListExample() {
  return (
    <div className="grid w-full max-w-2xl gap-10 sm:grid-cols-2">
      <section className="grid gap-3">
        <h3 className="text-sm font-medium">Top pages</h3>
        <BarList data={pages} nameLabel="Page" valueLabel="Visitors" format="compact" limit={5} />
      </section>
      <section className="grid gap-3">
        <h3 className="text-sm font-medium">Revenue by country</h3>
        <BarList data={countries} format="compact-currency" showShare color="var(--bx-chart-3)" />
      </section>
    </div>
  );
}

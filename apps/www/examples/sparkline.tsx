import { Sparkline } from "@blox-ui/ui";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const visitors = [3200, 4100, 3800, 5200, 4900, 6100, 5800, 7200, 6900, 8100, 7800, 9400];
const errors = [42, 38, 51, 47, 36, 33, 29, 31, 24, 22, 19, 17];
const signups = [120, 180, 150, 210, 260, 230, 310, 290, 340, 380, 360, 420];

const stocks = [
  { symbol: "ACME", price: 182.4, history: [168, 171, 169, 174, 178, 176, 181, 182.4] },
  { symbol: "GLBX", price: 64.1, history: [72, 70, 71, 68, 66, 67, 65, 64.1] },
  { symbol: "INIT", price: 311.9, history: [290, 296, 301, 298, 305, 309, 307, 311.9] },
];

export default function SparklineExample() {
  return (
    <div className="grid w-full max-w-xl gap-8">
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="grid gap-2">
          <p className="text-sm text-muted">Visitors · line</p>
          <Sparkline data={visitors} labels={months} format="compact" label="Visitors per month" />
        </div>
        <div className="grid gap-2">
          <p className="text-sm text-muted">Signups · area</p>
          <Sparkline type="area" data={signups} labels={months} color="var(--bx-chart-3)" label="Signups per month" />
        </div>
        <div className="grid gap-2">
          <p className="text-sm text-muted">Errors · bar</p>
          <Sparkline type="bar" data={errors} labels={months} color="var(--bx-chart-2)" label="Errors per month" />
        </div>
      </div>

      <table className="w-full text-sm">
        <caption className="pb-2 text-left text-sm font-medium">Watchlist, last 8 days</caption>
        <tbody>
          {stocks.map((stock) => (
            <tr key={stock.symbol} className="border-t border-border">
              <th scope="row" className="py-2.5 text-left font-medium">{stock.symbol}</th>
              <td className="w-40 px-4 py-2.5">
                <Sparkline data={stock.history} color="trend" format="currency" className="h-8" label={`${stock.symbol} price`} />
              </td>
              <td className="py-2.5 text-right tabular-nums">${stock.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

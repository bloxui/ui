import { Sparkline } from "@blox-ui/ui";

const stocks = [
  { symbol: "ACME", price: 182.4, history: [168, 171, 169, 174, 178, 176, 181, 182.4] },
  { symbol: "GLBX", price: 64.1, history: [72, 70, 71, 68, 66, 67, 65, 64.1] },
  { symbol: "INIT", price: 311.9, history: [290, 296, 301, 298, 305, 309, 307, 311.9] },
  { symbol: "VNTR", price: 18.7, history: [17.9, 18.4, 18.1, 18.9, 18.2, 18.5, 18.8, 18.7] },
];

export default function SparklineTable() {
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">Watchlist, last 8 days</caption>
      <thead>
        <tr className="text-left text-xs text-muted">
          <th scope="col" className="pb-2 font-medium">Symbol</th>
          <th scope="col" className="pb-2 font-medium">8 days</th>
          <th scope="col" className="pb-2 text-right font-medium">Price</th>
        </tr>
      </thead>
      <tbody>
        {stocks.map((stock) => (
          <tr key={stock.symbol} className="border-t border-border">
            <th scope="row" className="py-2.5 text-left font-medium">{stock.symbol}</th>
            <td className="w-36 px-4 py-2.5">
              <Sparkline data={stock.history} color="trend" format="currency" className="h-8" label={`${stock.symbol} price`} />
            </td>
            <td className="py-2.5 text-right tabular-nums">${stock.price.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

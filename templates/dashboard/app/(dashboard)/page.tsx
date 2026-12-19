import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard, RotateCcw, ShoppingCart, Users } from "lucide-react";
import { AreaChart } from "@/components/ui/area-chart";
import { Badge } from "@/components/ui/badge";
import { BarList } from "@/components/ui/bar-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DonutChart } from "@/components/ui/donut-chart";
import { KpiCard } from "@/components/ui/kpi-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { currency, kpis, months, orders, revenueByMonth, salesByChannel, shortDate, statusTone, store, topProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  const recent = orders.slice(0, 6);
  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${store.owner.name.split(" ")[0]}`}
        description="Here is how the store did over the last six months."
        actions={
          <Button asChild>
            <Link href="/orders">View orders</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Revenue"
          icon={<CreditCard />}
          value={kpis.revenue.value}
          previousValue={kpis.revenue.previous}
          format="currency"
          changeLabel="vs last month"
          trend={kpis.revenue.trend}
          trendLabels={months}
        />
        <KpiCard
          title="Orders"
          icon={<ShoppingCart />}
          value={kpis.orders.value}
          previousValue={kpis.orders.previous}
          changeLabel="vs last month"
          trend={kpis.orders.trend}
          trendLabels={months}
          trendType="bar"
        />
        <KpiCard
          title="New customers"
          icon={<Users />}
          value={kpis.customers.value}
          previousValue={kpis.customers.previous}
          changeLabel="vs last month"
          trend={kpis.customers.trend}
          trendLabels={months}
          trendType="line"
        />
        <KpiCard
          title="Refunds"
          icon={<RotateCcw />}
          tone="danger"
          value={kpis.refunds.value}
          previousValue={kpis.refunds.previous}
          format="currency"
          riseIsGood={false}
          changeLabel="vs last month"
          trend={kpis.refunds.trend}
          trendLabels={months}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>This year against the same months last year.</CardDescription>
          </CardHeader>
          <CardContent>
            <AreaChart
              data={revenueByMonth}
              x="month"
              series={[
                { key: "thisYear", label: "This year" },
                { key: "lastYear", label: "Last year" },
              ]}
              format="compact-currency"
              height={280}
              aria-label="Monthly revenue, this year and last year"
            />
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Sales by channel</CardTitle>
            <CardDescription>Where this month&apos;s orders came from.</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart data={salesByChannel} category="channel" value="sales" format="compact-currency" height={220} aria-label="Sales by channel" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Top products</CardTitle>
            <CardDescription>By revenue this month.</CardDescription>
          </CardHeader>
          <CardContent>
            <BarList data={topProducts} format="compact-currency" nameLabel="Product" valueLabel="Revenue" />
          </CardContent>
        </Card>
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div className="space-y-1.5">
              <CardTitle>Recent orders</CardTitle>
              <CardDescription>The latest six orders.</CardDescription>
            </div>
            <Button asChild variant="outline" tone="neutral" size="sm">
              <Link href="/orders">See all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead numeric>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recent.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">
                        {order.id}
                        <span className="block text-xs font-normal text-muted">{shortDate.format(new Date(order.date))}</span>
                      </TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>
                        <Badge tone={statusTone[order.status]} dot>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell numeric>{currency.format(order.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { OrdersTable } from "@/components/orders-table";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Orders" description="Search, sort and filter orders, open one for details, or export them as CSV." />
      <OrdersTable />
    </div>
  );
}

import type { Metadata } from "next";
import { CustomersTable } from "@/components/customers-table";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Customers" description="Everyone with an account, their plan and what they have spent." />
      <CustomersTable />
    </div>
  );
}

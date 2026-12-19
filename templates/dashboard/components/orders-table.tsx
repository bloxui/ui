"use client";

import * as React from "react";
import { Download, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Descriptions } from "@/components/ui/descriptions";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { currency, orders as initialOrders, shortDate, statusTone, type Order, type OrderStatus } from "@/lib/data";

const filters = ["All", "Paid", "Pending", "Refunded", "Failed"] as const;
type Filter = (typeof filters)[number];

/** Downloads rows as a CSV file the user can open in a spreadsheet. */
function downloadCsv(rows: Order[]) {
  const header = ["Order", "Date", "Customer", "Email", "Product", "Status", "Total"];
  const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const lines = [header, ...rows.map((order) => [order.id, order.date, order.customer, order.email, order.product, order.status, order.total])];
  const blob = new Blob([lines.map((line) => line.map(escape).join(",")).join("\n")], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "orders.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function OrdersTable() {
  const [orders, setOrders] = React.useState(initialOrders);
  const [filter, setFilter] = React.useState<Filter>("All");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [viewing, setViewing] = React.useState<Order | null>(null);

  const visible = filter === "All" ? orders : orders.filter((order) => order.status === filter);
  const count = (status: Filter) => (status === "All" ? orders.length : orders.filter((order) => order.status === status).length);

  const setStatus = (ids: string[], status: OrderStatus) => {
    setOrders((current) => current.map((order) => (ids.includes(order.id) ? { ...order, status } : order)));
    setViewing((current) => (current && ids.includes(current.id) ? { ...current, status } : current));
  };

  const refund = (order: Order) => {
    // Replace with a call to your payment provider; this only changes the row.
    setStatus([order.id], "Refunded");
    toast.success(`${order.id} refunded`, {
      description: `${currency.format(order.total)} goes back to ${order.customer}.`,
      action: { label: "Undo", onClick: () => setStatus([order.id], order.status) },
    });
  };

  const columns: DataTableColumn<Order>[] = [
    {
      id: "id",
      header: "Order",
      accessor: (order) => order.id,
      sortable: true,
      searchable: true,
      cell: (order) => (
        <button
          type="button"
          onClick={() => setViewing(order)}
          className="rounded-sm font-medium text-brand-text underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {order.id}
        </button>
      ),
    },
    { id: "date", header: "Date", accessor: (order) => order.date, sortable: true, cell: (order) => shortDate.format(new Date(order.date)) },
    {
      id: "customer",
      header: "Customer",
      accessor: (order) => order.customer,
      sortable: true,
      searchable: true,
      cell: (order) => (
        <span className="block min-w-0">
          {order.customer}
          <span className="block truncate text-xs text-muted">{order.email}</span>
        </span>
      ),
    },
    { id: "product", header: "Product", accessor: (order) => order.product, searchable: true, className: "text-muted" },
    {
      id: "status",
      header: "Status",
      accessor: (order) => order.status,
      sortable: true,
      cell: (order) => (
        <Badge tone={statusTone[order.status]} dot>
          {order.status}
        </Badge>
      ),
    },
    { id: "total", header: "Total", accessor: (order) => order.total, sortable: true, numeric: true, cell: (order) => currency.format(order.total) },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      cell: (order) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" tone="neutral" size="sm" iconOnly aria-label={`Actions for ${order.id}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setViewing(order)}>View details</DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                void navigator.clipboard?.writeText(order.id);
                toast(`Copied ${order.id}`);
              }}
            >
              Copy order ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" disabled={order.status !== "Paid"} onSelect={() => refund(order)}>
              Refund
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const selected = orders.filter((order) => selectedIds.includes(order.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)} variant="pills" size="sm">
          <TabsList aria-label="Filter by status" className="max-w-full overflow-x-auto">
            {filters.map((status) => (
              <TabsTrigger key={status} value={status}>
                {status}
                <span className="ml-1.5 text-xs text-muted tabular-nums">{count(status)}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Button variant="outline" tone="neutral" size="sm" onClick={() => downloadCsv(selected.length ? selected : visible)}>
          <Download />
          {selected.length ? `Export ${selected.length} selected` : "Export CSV"}
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={visible}
        getRowId={(order) => order.id}
        searchable
        searchPlaceholder="Search orders, customers or products"
        pageSize={10}
        defaultSort={{ id: "date", direction: "desc" }}
        selectable
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        emptyText="No orders match."
      />

      <Sheet open={viewing !== null} onOpenChange={(open) => !open && setViewing(null)}>
        <SheetContent side="right" size="md">
          {viewing ? (
            <>
              <SheetHeader>
                <SheetTitle>{viewing.id}</SheetTitle>
                <SheetDescription>Placed {shortDate.format(new Date(viewing.date))} by {viewing.customer}.</SheetDescription>
              </SheetHeader>
              <SheetBody>
                <Descriptions
                  columns={1}
                  layout="horizontal"
                  items={[
                    {
                      label: "Status",
                      value: (
                        <Badge tone={statusTone[viewing.status]} dot>
                          {viewing.status}
                        </Badge>
                      ),
                    },
                    { label: "Customer", value: viewing.customer },
                    { label: "Email", value: viewing.email },
                    { label: "Product", value: viewing.product },
                    { label: "Total", value: currency.format(viewing.total) },
                  ]}
                />
              </SheetBody>
              <SheetFooter>
                <Button variant="ghost" tone="neutral" onClick={() => setViewing(null)}>
                  Close
                </Button>
                <Button tone="danger" variant="soft" disabled={viewing.status !== "Paid"} onClick={() => refund(viewing)}>
                  Refund order
                </Button>
              </SheetFooter>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

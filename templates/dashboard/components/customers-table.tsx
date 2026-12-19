"use client";

import * as React from "react";
import { UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { currency, customers as initialCustomers, type Customer } from "@/lib/data";

const statusTone = { Active: "success", Invited: "brand", Paused: "neutral" } as const;

type Errors = Partial<Record<"name" | "email" | "company", string>>;

function validate(values: { name: string; email: string; company: string }, existing: Customer[]): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter a name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Enter an email address like name@company.com.";
  else if (existing.some((customer) => customer.email.toLowerCase() === values.email.trim().toLowerCase())) {
    errors.email = "A customer with this email already exists.";
  }
  if (!values.company.trim()) errors.company = "Enter a company.";
  return errors;
}

function AddCustomerDialog({ customers, onAdd }: { customers: Customer[]; onAdd: (customer: Customer) => void }) {
  const [open, setOpen] = React.useState(false);
  const [plan, setPlan] = React.useState<Customer["plan"]>("Pro");
  const [errors, setErrors] = React.useState<Errors>({});

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = { name: String(data.get("name") ?? ""), email: String(data.get("email") ?? ""), company: String(data.get("company") ?? "") };
    const found = validate(values, customers);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const next = Math.max(...customers.map((customer) => Number(customer.id.slice(4)))) + 1;
    onAdd({
      id: `CUS-${next}`,
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      plan,
      orders: 0,
      spent: 0,
      status: "Invited",
    });
    // Replace with a request to your API that sends the invitation.
    toast.success(`Invited ${values.name.trim()}`, { description: `An invitation is on its way to ${values.email.trim()}.` });
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setErrors({});
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <UserPlus />
          Add customer
        </Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <form onSubmit={submit} noValidate>
          <DialogHeader>
            <DialogTitle>Add a customer</DialogTitle>
            <DialogDescription>They get an email invitation to set up their account.</DialogDescription>
          </DialogHeader>
          <DialogBody className="grid gap-4">
            <Field label="Name" error={errors.name} required>
              <Input name="name" autoComplete="off" autoFocus />
            </Field>
            <Field label="Email" error={errors.email} required>
              <Input name="email" type="email" autoComplete="off" />
            </Field>
            <Field label="Company" error={errors.company} required>
              <Input name="company" autoComplete="off" />
            </Field>
            <Field label="Plan">
              <Select value={plan} onValueChange={(value) => setPlan(value as Customer["plan"])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Free">Free</SelectItem>
                  <SelectItem value="Pro">Pro</SelectItem>
                  <SelectItem value="Team">Team</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="ghost" tone="neutral" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send invitation</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const columns: DataTableColumn<Customer>[] = [
  {
    id: "name",
    header: "Customer",
    // Name first so sorting goes by name; the email is there so search finds it too.
    accessor: (customer) => `${customer.name} ${customer.email}`,
    sortable: true,
    searchable: true,
    cell: (customer) => (
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={customer.name} size="sm" />
        <div className="min-w-0">
          <p className="font-medium">{customer.name}</p>
          <p className="truncate text-xs text-muted">{customer.email}</p>
        </div>
      </div>
    ),
  },
  { id: "company", header: "Company", accessor: (customer) => customer.company, sortable: true, searchable: true },
  {
    id: "plan",
    header: "Plan",
    accessor: (customer) => customer.plan,
    sortable: true,
    cell: (customer) => <Badge variant={customer.plan === "Free" ? "outline" : "soft"} tone={customer.plan === "Team" ? "brand" : "neutral"}>{customer.plan}</Badge>,
  },
  {
    id: "status",
    header: "Status",
    accessor: (customer) => customer.status,
    sortable: true,
    cell: (customer) => (
      <Badge tone={statusTone[customer.status]} dot>
        {customer.status}
      </Badge>
    ),
  },
  { id: "orders", header: "Orders", accessor: (customer) => customer.orders, sortable: true, numeric: true },
  { id: "spent", header: "Spent", accessor: (customer) => customer.spent, sortable: true, numeric: true, cell: (customer) => currency.format(customer.spent) },
];

export function CustomersTable() {
  const [customers, setCustomers] = React.useState(initialCustomers);
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <AddCustomerDialog customers={customers} onAdd={(customer) => setCustomers((current) => [customer, ...current])} />
      </div>
      <DataTable
        columns={columns}
        data={customers}
        getRowId={(customer) => customer.id}
        searchable
        searchPlaceholder="Search by name, email or company"
        pageSize={8}
        defaultSort={{ id: "spent", direction: "desc" }}
        emptyText="No customers match."
      />
    </div>
  );
}

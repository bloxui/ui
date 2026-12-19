/**
 * Sample data for the dashboard. Replace these with calls to your own API or database:
 * every page reads from here, so this is the one file to change.
 */

export type OrderStatus = "Paid" | "Pending" | "Refunded" | "Failed";

export interface Order {
  id: string;
  customer: string;
  email: string;
  product: string;
  status: OrderStatus;
  total: number;
  /** ISO date. */
  date: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  plan: "Free" | "Pro" | "Team";
  orders: number;
  spent: number;
  status: "Active" | "Invited" | "Paused";
}

export const store = { name: "Blox Store", owner: { name: "Ada Lovelace", email: "ada@example.com" } };

export const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const kpis = {
  revenue: { value: 48290, previous: 42950, trend: [31200, 34800, 33100, 38900, 44600, 48290] },
  orders: { value: 1284, previous: 1188, trend: [890, 960, 1010, 1104, 1188, 1284] },
  customers: { value: 312, previous: 322, trend: [280, 296, 341, 330, 322, 312] },
  refunds: { value: 1120, previous: 1060, trend: [880, 920, 990, 1010, 1060, 1120] },
};

export const revenueByMonth = [
  { month: "Jul", thisYear: 31200, lastYear: 27400 },
  { month: "Aug", thisYear: 34800, lastYear: 29100 },
  { month: "Sep", thisYear: 33100, lastYear: 30800 },
  { month: "Oct", thisYear: 38900, lastYear: 32500 },
  { month: "Nov", thisYear: 44600, lastYear: 36900 },
  { month: "Dec", thisYear: 48290, lastYear: 41300 },
];

export const topProducts = [
  { name: "Pro plan (yearly)", value: 18420 },
  { name: "Team plan (yearly)", value: 12960 },
  { name: "Pro plan (monthly)", value: 8340 },
  { name: "Add-on: extra seats", value: 5130 },
  { name: "Add-on: priority support", value: 3440 },
];

export const salesByChannel = [
  { channel: "Direct", sales: 21400 },
  { channel: "Search", sales: 13200 },
  { channel: "Referral", sales: 7900 },
  { channel: "Social", sales: 5790 },
];

const customersSeed: Omit<Customer, "id">[] = [
  { name: "Maya Chen", email: "maya@acme.dev", company: "Acme Inc.", plan: "Team", orders: 24, spent: 12840, status: "Active" },
  { name: "Arjun Rao", email: "arjun@globex.io", company: "Globex", plan: "Pro", orders: 11, spent: 3920, status: "Active" },
  { name: "Lena Ortiz", email: "lena@initech.com", company: "Initech", plan: "Team", orders: 18, spent: 9310, status: "Active" },
  { name: "Tom Becker", email: "tom@umbrella.co", company: "Umbrella", plan: "Free", orders: 2, spent: 180, status: "Paused" },
  { name: "Priya Shah", email: "priya@hooli.com", company: "Hooli", plan: "Pro", orders: 9, spent: 2870, status: "Active" },
  { name: "Noah Kim", email: "noah@stark.dev", company: "Stark Industries", plan: "Team", orders: 31, spent: 18450, status: "Active" },
  { name: "Sara Lind", email: "sara@wayne.co", company: "Wayne Corp", plan: "Pro", orders: 7, spent: 2140, status: "Active" },
  { name: "Diego Alves", email: "diego@soylent.io", company: "Soylent", plan: "Free", orders: 1, spent: 49, status: "Invited" },
  { name: "Hana Sato", email: "hana@cyberdyne.ai", company: "Cyberdyne", plan: "Pro", orders: 14, spent: 4760, status: "Active" },
  { name: "Omar Haddad", email: "omar@tyrell.com", company: "Tyrell", plan: "Team", orders: 22, spent: 11280, status: "Active" },
  { name: "Elena Popa", email: "elena@massive.dynamic", company: "Massive Dynamic", plan: "Pro", orders: 5, spent: 1490, status: "Paused" },
  { name: "Liam Walsh", email: "liam@vandelay.com", company: "Vandelay", plan: "Free", orders: 0, spent: 0, status: "Invited" },
];

export const customers: Customer[] = customersSeed.map((customer, index) => ({ id: `CUS-${String(201 + index)}`, ...customer }));

const products = ["Pro plan (yearly)", "Team plan (yearly)", "Pro plan (monthly)", "Extra seats", "Priority support"];
const prices = [290, 960, 29, 120, 199];
const statuses: OrderStatus[] = ["Paid", "Paid", "Paid", "Pending", "Paid", "Refunded", "Paid", "Failed", "Paid", "Pending"];

/** 36 orders over the last few weeks, newest first. Deterministic, so server and client render the same. */
export const orders: Order[] = Array.from({ length: 36 }, (_, index) => {
  const customer = customers[(index * 5) % customers.length]!;
  const productIndex = (index * 3) % products.length;
  const quantity = (index % 3) + 1;
  const day = new Date(Date.UTC(2026, 11, 18 - Math.floor(index * 0.8)));
  return {
    id: `ORD-${1060 - index}`,
    customer: customer.company,
    email: customer.email,
    product: products[productIndex]!,
    status: statuses[index % statuses.length]!,
    total: prices[productIndex]! * quantity,
    date: day.toISOString().slice(0, 10),
  };
});

export const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export const statusTone = { Paid: "success", Pending: "warning", Refunded: "neutral", Failed: "danger" } as const;

export const trafficByWeek = [
  { week: "Nov 3", visitors: 18400, signups: 1210 },
  { week: "Nov 10", visitors: 19900, signups: 1330 },
  { week: "Nov 17", visitors: 19100, signups: 1280 },
  { week: "Nov 24", visitors: 22800, signups: 1590 },
  { week: "Dec 1", visitors: 24300, signups: 1720 },
  { week: "Dec 8", visitors: 23600, signups: 1650 },
  { week: "Dec 15", visitors: 26900, signups: 1910 },
];

export const ordersByWeekday = [
  { day: "Mon", newCustomers: 42, returning: 118 },
  { day: "Tue", newCustomers: 51, returning: 131 },
  { day: "Wed", newCustomers: 47, returning: 126 },
  { day: "Thu", newCustomers: 58, returning: 142 },
  { day: "Fri", newCustomers: 64, returning: 155 },
  { day: "Sat", newCustomers: 36, returning: 88 },
  { day: "Sun", newCustomers: 29, returning: 71 },
];

export const topPages = [
  { name: "/pricing", value: 12940 },
  { name: "/", value: 31800 },
  { name: "/features", value: 8420 },
  { name: "/blog/launch-week", value: 5390 },
  { name: "/docs/getting-started", value: 4210 },
];

/** Share of visitors who bought something this month, and the goal for it. */
export const conversion = { value: 3.6, target: 4 };

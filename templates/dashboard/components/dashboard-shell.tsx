"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, LayoutDashboard, LogOut, Moon, Settings, ShoppingCart, Sun, User, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useTheme } from "@/components/ui/theme-provider";
import { toast } from "@/components/ui/toast";
import { orders, store } from "@/lib/data";

const navigation = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
] as const;

const titles: Record<string, string> = {
  "/": "Overview",
  "/orders": "Orders",
  "/customers": "Customers",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

const pendingOrders = orders.filter((order) => order.status === "Pending").length;

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <Button
      variant="ghost"
      tone="neutral"
      size="sm"
      iconOnly
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

/** The app frame: a collapsible sidebar, a header with breadcrumbs and the account menu. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const title = titles[pathname] ?? "Page not found";

  return (
    <SidebarProvider>
      <Sidebar label="Main navigation">
        <SidebarHeader>
          <Link href="/" className="flex h-9 items-center gap-2 rounded-md px-2.5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-brand text-xs text-brand-fg">B</span>
            <span className="group-data-[collapsed]/sidebar:sr-only">{store.name}</span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Store">
            <SidebarMenu>
              {navigation.map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem
                  key={href}
                  as={Link}
                  href={href}
                  icon={<Icon />}
                  active={isActive(href)}
                  badge={href === "/orders" && pendingOrders > 0 ? <Badge size="sm" tone="warning">{pendingOrders}</Badge> : undefined}
                >
                  {label}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem as={Link} href="/settings" icon={<Settings />} active={isActive("/settings")}>
              Settings
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-bg/85 px-4 backdrop-blur sm:px-6">
          <SidebarTrigger />
          <div className="min-w-0 flex-1">
            <Breadcrumb className="hidden sm:flex">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">{store.name}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </Breadcrumb>
            <p className="truncate text-sm font-medium text-fg sm:hidden">{title}</p>
          </div>
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Account menu"
              className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <Avatar name={store.owner.name} size="sm" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <span className="block text-sm font-medium text-fg">{store.owner.name}</span>
                <span className="block truncate text-xs font-normal text-muted">{store.owner.email}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<User />} onSelect={() => router.push("/settings")}>
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Settings />} onSelect={() => router.push("/settings?tab=notifications")}>
                Notifications
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {/* Replace with your auth provider's sign-out. */}
              <DropdownMenuItem
                icon={<LogOut />}
                onSelect={() => toast("Signed out", { description: "Connect your auth provider to make this real." })}
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

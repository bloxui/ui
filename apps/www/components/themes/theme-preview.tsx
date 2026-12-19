"use client";

import { ArrowUpRight, Plus } from "lucide-react";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  Input,
  Progress,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@blox-ui/ui";

const stats = [
  { label: "Revenue", value: "$48,210", change: "+12.4%" },
  { label: "Active users", value: "2,914", change: "+4.1%" },
  { label: "Conversion", value: "3.6%", change: "+0.8%" },
];

const members = [
  { name: "Maya Chen", email: "maya@atlas.dev", role: "Owner", status: "Active" },
  { name: "Arjun Rao", email: "arjun@atlas.dev", role: "Editor", status: "Active" },
  { name: "Lena Ortiz", email: "lena@atlas.dev", role: "Viewer", status: "Invited" },
] as const;

/** Real components in the page, so they take the theme the builder writes to :root. */
export function ThemePreview() {
  return (
    <div className="grid gap-4 rounded-xl border border-border bg-sunken p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="space-y-1">
              <p className="text-sm text-muted">{stat.label}</p>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</p>
              <Badge tone="success" size="sm">
                <ArrowUpRight />
                {stat.change}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Create project</CardTitle>
            <CardDescription>Name it and choose who can see it.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Field label="Name">
              <Input defaultValue="Atlas" />
            </Field>
            <Field label="Public" hint="Anyone with the link can view." orientation="horizontal">
              <Switch defaultChecked />
            </Field>
            <Field label="Email me about changes" orientation="horizontal">
              <Checkbox defaultChecked />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button>Create</Button>
                </DialogTrigger>
                <DialogContent size="sm">
                  <DialogHeader>
                    <DialogTitle>Create “Atlas”?</DialogTitle>
                    <DialogDescription>You can change its name and visibility later.</DialogDescription>
                  </DialogHeader>
                  <DialogBody>
                    <Progress value={64} aria-label="Storage used" />
                    <p className="mt-2 text-sm text-muted">64% of your storage is used.</p>
                  </DialogBody>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="ghost" tone="neutral">
                        Cancel
                      </Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button>Create project</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button variant="soft">Save draft</Button>
              <Button variant="ghost" tone="neutral">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div className="space-y-1.5">
              <CardTitle>Team</CardTitle>
              <CardDescription>3 people have access.</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Plus />
              Invite
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="all" variant="pills" size="sm">
              <TabsList aria-label="Filter members">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="invited">Invited</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((member) => (
                    <TableRow key={member.email}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={member.name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium">{member.name}</p>
                            <p className="truncate text-xs text-muted">{member.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted">{member.role}</TableCell>
                      <TableCell>
                        <Badge tone={member.status === "Active" ? "brand" : "neutral"} dot>
                          {member.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Alert tone="brand" title="Theme applied">
          Brand colours, grays, corners and shadows update together, in light and dark mode.
        </Alert>
        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Onboarding</span>
              <span className="text-muted tabular-nums">3 of 5</span>
            </div>
            <Progress value={60} aria-label="Onboarding progress" />
            <div className="flex flex-wrap gap-2">
              <Badge tone="brand" variant="solid">
                New
              </Badge>
              <Badge tone="brand">Beta</Badge>
              <Badge tone="warning">Pending</Badge>
              <Badge tone="danger">Overdue</Badge>
              <Badge>Draft</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

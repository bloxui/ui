"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useTheme, type Theme } from "@/components/ui/theme-provider";
import { toast } from "@/components/ui/toast";
import { store } from "@/lib/data";

const tabs = ["profile", "notifications", "appearance"] as const;
type Tab = (typeof tabs)[number];

function ProfileSettings() {
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string>();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter an email address like name@company.com.");
      return;
    }
    setError(undefined);
    setSaving(true);
    // Replace with a request to your API.
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSaving(false);
    toast.success("Profile saved");
  }

  return (
    <Card>
      <form onSubmit={submit} noValidate>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>How you appear to your team and customers.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <Input name="name" defaultValue={store.owner.name} autoComplete="name" />
          </Field>
          <Field label="Email" error={error}>
            <Input name="email" type="email" defaultValue={store.owner.email} autoComplete="email" />
          </Field>
          <Field label="Store name" className="sm:col-span-2">
            <Input name="store" defaultValue={store.name} />
          </Field>
          <Field label="About the store" hint="Shown on receipts. Up to 200 characters." className="sm:col-span-2">
            <Textarea name="about" maxLength={200} rows={3} defaultValue="Software plans and add-ons for growing teams." />
          </Field>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" loading={saving}>
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

const notificationOptions = [
  { id: "orders", label: "New orders", hint: "An email for every order.", defaultOn: true },
  { id: "refunds", label: "Refund requests", hint: "When a customer asks for their money back.", defaultOn: true },
  { id: "digest", label: "Weekly summary", hint: "Revenue and orders every Monday morning.", defaultOn: false },
  { id: "product", label: "Product news", hint: "New features, at most once a month.", defaultOn: false },
] as const;

function NotificationSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what we email you about. Changes save straight away.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        {notificationOptions.map((option) => (
          <Field key={option.id} label={option.label} hint={option.hint} orientation="horizontal">
            {/* Save the choice with a request to your API. */}
            <Switch
              defaultChecked={option.defaultOn}
              onCheckedChange={(on) => toast(`${option.label} ${on ? "on" : "off"}`)}
            />
          </Field>
        ))}
      </CardContent>
    </Card>
  );
}

function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const choices: { value: Theme; label: string; hint: string }[] = [
    { value: "light", label: "Light", hint: "Always light." },
    { value: "dark", label: "Dark", hint: "Always dark." },
    { value: "system", label: "System", hint: "Follows your device." },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>Applies on this device only.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup value={theme} onValueChange={(value) => setTheme(value as Theme)} aria-label="Theme" className="grid gap-3 sm:grid-cols-3">
          {choices.map((choice) => (
            <Label
              key={choice.value}
              htmlFor={`theme-${choice.value}`}
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 has-[[data-state=checked]]:border-brand has-[[data-state=checked]]:bg-brand-soft"
            >
              <RadioGroupItem value={choice.value} id={`theme-${choice.value}`} className="mt-0.5" />
              <span className="grid gap-0.5">
                <span className="font-medium">{choice.label}</span>
                <span className="text-xs font-normal text-muted">{choice.hint}</span>
              </span>
            </Label>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  );
}

function DangerZone() {
  return (
    <Card className="border-danger/40">
      <CardHeader>
        <CardTitle>Delete store</CardTitle>
        <CardDescription>Removes the store, its orders and its customers. This cannot be undone.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button tone="danger" variant="soft">
              Delete store
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {store.name}?</AlertDialogTitle>
              <AlertDialogDescription>Every order and customer goes with it, and it cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              {/* Replace with a request to your API that deletes the store. */}
              <AlertDialogAction tone="danger" onClick={() => toast("Nothing was deleted", { description: "This template has no backend." })}>
                Delete store
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}

/** Settings in tabs. The open tab is kept in the address (?tab=…), so it can be linked to. */
export function SettingsTabs() {
  const router = useRouter();
  const params = useSearchParams();
  const requested = params.get("tab");
  const tab: Tab = tabs.includes(requested as Tab) ? (requested as Tab) : "profile";

  return (
    <Tabs value={tab} onValueChange={(value) => router.replace(value === "profile" ? "/settings" : `/settings?tab=${value}`, { scroll: false })}>
      <TabsList aria-label="Settings sections" className="max-w-full overflow-x-auto">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="appearance">Appearance</TabsTrigger>
      </TabsList>
      <TabsContent value="profile" className="grid gap-6">
        <ProfileSettings />
        <DangerZone />
      </TabsContent>
      <TabsContent value="notifications">
        <NotificationSettings />
      </TabsContent>
      <TabsContent value="appearance">
        <AppearanceSettings />
      </TabsContent>
    </Tabs>
  );
}

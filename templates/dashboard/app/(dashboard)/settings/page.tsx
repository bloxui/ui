import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { SettingsTabs } from "@/components/settings-tabs";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Your profile, notifications and how the dashboard looks." />
      {/* The tabs read ?tab= from the address, which needs a Suspense boundary in a static page. */}
      <Suspense>
        <SettingsTabs />
      </Suspense>
    </div>
  );
}

import type { Metadata } from "next";
import { BarChart } from "@/components/ui/bar-chart";
import { BarList } from "@/components/ui/bar-list";
import { ComboChart } from "@/components/ui/combo-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gauge } from "@/components/ui/gauge";
import { PageHeader } from "@/components/page-header";
import { conversion, ordersByWeekday, topPages, trafficByWeek } from "@/lib/data";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="Traffic, sign-ups and when people buy, over the last seven weeks." />

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Visitors and sign-ups</CardTitle>
          <CardDescription>Weekly. Sign-ups are on their own scale on the right.</CardDescription>
        </CardHeader>
        <CardContent>
          <ComboChart
            data={trafficByWeek}
            x="week"
            bars={[{ key: "visitors", label: "Visitors" }]}
            lines={[{ key: "signups", label: "Sign-ups", color: "var(--bx-chart-3)" }]}
            lineAxis="right"
            format="compact"
            height={300}
            aria-label="Weekly visitors and sign-ups"
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader>
            <CardTitle>Orders by weekday</CardTitle>
            <CardDescription>New and returning customers, last 30 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart
              data={ordersByWeekday}
              x="day"
              series={[
                { key: "returning", label: "Returning" },
                { key: "newCustomers", label: "New" },
              ]}
              stack="stacked"
              height={260}
              aria-label="Orders by weekday, new and returning customers"
            />
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Conversion</CardTitle>
            <CardDescription>Visitors who bought something this month.</CardDescription>
          </CardHeader>
          <CardContent className="grid place-items-center">
            <Gauge
              value={conversion.value}
              max={conversion.target * 1.5}
              format="percent"
              label={`Goal ${conversion.target}%`}
              thresholds={[
                { upTo: conversion.target * 0.75, color: "var(--bx-danger)", label: "Below plan" },
                { upTo: conversion.target, color: "var(--bx-warning)", label: "Close to goal" },
                { upTo: conversion.target * 1.5, color: "var(--bx-success)", label: "On target" },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Top pages</CardTitle>
          <CardDescription>By visitors this month.</CardDescription>
        </CardHeader>
        <CardContent>
          <BarList data={topPages} format="compact" nameLabel="Page" valueLabel="Visitors" />
        </CardContent>
      </Card>
    </div>
  );
}

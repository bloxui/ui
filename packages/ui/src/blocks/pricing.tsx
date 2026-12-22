"use client";

import * as React from "react";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/card";
import { ToggleGroup, ToggleGroupItem } from "../components/toggle";
import { CheckIcon } from "../lib/icons";

export interface PricingPlan {
  name: string;
  description: string;
  /** Price per month when paid monthly. 0 shows "Free forever". */
  monthly: number;
  /** Price per month when paid yearly. */
  yearly: number;
  features: string[];
  /** Highlights the plan as the one most people choose. */
  popular?: boolean;
}

export interface PricingBlockProps {
  /** The section's id, so links like "#pricing" scroll to it. */
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  plans?: PricingPlan[];
  onSelectPlan?: (plan: string, interval: "monthly" | "yearly") => void;
  /** The title's heading level: h1 when this is the page's main heading, h2 further down a page. */
  headingLevel?: "h1" | "h2";
}

const defaultPlans: PricingPlan[] = [
  { name: "Starter", description: "For personal projects and small experiments.", monthly: 0, yearly: 0, features: ["Up to 3 projects", "Core components", "Community support"] },
  { name: "Pro", description: "For growing teams building production apps.", monthly: 25, yearly: 20, popular: true, features: ["Unlimited projects", "All components and blocks", "Priority support", "Team collaboration"] },
  { name: "Business", description: "For organizations that need more control.", monthly: 65, yearly: 52, features: ["Everything in Pro", "Advanced permissions", "Dedicated support", "Custom onboarding"] },
];

/** Three clear pricing tiers with a monthly and yearly billing switch. */
export function PricingBlock({
  id = "pricing",
  eyebrow = "Simple pricing",
  title = "Plans that grow with you",
  description = "Start for free, then choose the plan that fits your team.",
  plans = defaultPlans,
  onSelectPlan,
  headingLevel: Heading = "h1",
}: PricingBlockProps) {
  // Only offer the yearly discount when some plan has one.
  const saving = Math.max(0, ...plans.filter((plan) => plan.monthly > 0).map((plan) => Math.round((1 - plan.yearly / plan.monthly) * 100)));
  const [yearly, setYearly] = React.useState(true);

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="bg-sunken px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="mx-auto max-w-2xl space-y-4 text-center">
          {eyebrow ? <Badge tone="brand" className="rounded-full">{eyebrow}</Badge> : null}
          <Heading id={`${id}-heading`} className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">{title}</Heading>
          {description ? <p className="text-lg text-muted">{description}</p> : null}
          <ToggleGroup
            type="single"
            variant="outline"
            tone="brand"
            value={yearly ? "yearly" : "monthly"}
            // Clicking the selected option again would clear it; keep one interval chosen.
            onValueChange={(value) => value && setYearly(value === "yearly")}
            aria-label="Billing interval"
            className="mx-auto"
          >
            <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
            <ToggleGroupItem value="yearly">Yearly {saving > 0 ? <span className="text-xs text-success-text">save {saving}%</span> : null}</ToggleGroupItem>
          </ToggleGroup>
        </header>
        <div className="grid items-stretch gap-5 lg:grid-cols-3">
          {plans.map((plan, index) => {
            const price = yearly ? plan.yearly : plan.monthly;
            return (
              <Card key={`${index}-${plan.name}`} variant={plan.popular ? "raised" : "outline"} className={`relative flex h-full flex-col ${plan.popular ? "border-brand ring-1 ring-brand" : ""}`}>
                {plan.popular ? <Badge tone="brand" className="absolute -top-3 left-1/2 -translate-x-1/2">Most popular</Badge> : null}
                <CardHeader>
                  <CardTitle as="h2" className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <p className="pt-3 text-4xl font-bold tracking-tight">${price}<span className="text-base font-normal text-muted"> / month</span></p>
                  <p className="text-sm text-muted">{price === 0 ? "Free forever" : yearly ? `$${(price * 12).toLocaleString("en-US")} billed yearly` : "Billed monthly"}</p>
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="grid gap-3 text-sm">
                    {plan.features.map((feature, featureIndex) => <li key={`${featureIndex}-${feature}`} className="flex items-center gap-2"><CheckIcon className="size-4 text-success-text" aria-hidden="true" />{feature}</li>)}
                  </ul>
                </CardContent>
                <CardFooter><Button fullWidth variant={plan.popular ? "solid" : "outline"} tone={plan.popular ? "brand" : "neutral"} onClick={() => onSelectPlan?.(plan.name, yearly ? "yearly" : "monthly")}>{price === 0 ? "Get started" : `Choose ${plan.name}`}</Button></CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

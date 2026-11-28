import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ComboChart, DonutChart, RadarChart, RadialChart } from "../index";

// jsdom has no layout, so give every chart a fixed size instead of measuring its box.
vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactElement<{ width?: number; height?: number }> }) =>
      React.cloneElement(children, { width: 600, height: 300 }),
  };
});

const spending = [
  { category: "Rent", amount: 1850 },
  { category: "Groceries", amount: 640 },
  { category: "Transport", amount: 310 },
  { category: "Dining out", amount: 285 },
  { category: "Subscriptions", amount: 96 },
];

describe("DonutChart", () => {
  it("lists every slice with its value and share, and shows the total in the middle", () => {
    render(<DonutChart data={spending} category="category" value="amount" format="currency" animate={false} />);
    const rent = screen.getByRole("button", { name: /Rent/ });
    expect(rent).toHaveTextContent("$1,850");
    expect(rent).toHaveTextContent("58.2%");
    expect(screen.getByText("$3,181")).toBeInTheDocument();
    expect(screen.getByText("Total")).toBeInTheDocument();
  });

  it("leaves a slice out when its legend entry is clicked, and recomputes the total and shares", async () => {
    const user = userEvent.setup();
    const { container } = render(<DonutChart data={spending} category="category" value="amount" format="currency" animate={false} />);
    expect(container.querySelectorAll(".recharts-pie-sector")).toHaveLength(5);

    await user.click(screen.getByRole("button", { name: /Rent/ }));
    expect(screen.getByRole("button", { name: /Rent/ })).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelectorAll(".recharts-pie-sector")).toHaveLength(4);
    expect(screen.getByText("$1,331")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Groceries/ })).toHaveTextContent("48.1%");
  });

  it("shows the hovered legend entry in the middle", async () => {
    const user = userEvent.setup();
    render(<DonutChart data={spending} category="category" value="amount" format="currency" animate={false} />);
    await user.hover(screen.getByRole("button", { name: /Groceries/ }));
    const middle = screen.getByText("$640", { selector: "span.text-2xl" });
    expect(within(middle.parentElement!).getByText("Groceries")).toBeInTheDocument();
  });
});

describe("ComboChart", () => {
  it("draws bars and a line, with the line on its own axis", async () => {
    const data = [
      { month: "Jan", revenue: 42000, margin: 26 },
      { month: "Feb", revenue: 46500, margin: 30 },
    ];
    const { container } = render(
      <ComboChart data={data} x="month" bars={["revenue"]} lines={["margin"]} format="currency" lineFormat="percent" animate={false} />,
    );
    expect(container.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(2);
    expect(container.querySelectorAll(".recharts-line-curve")).toHaveLength(1);
    expect(container.querySelectorAll(".recharts-yAxis")).toHaveLength(2);
    // The right axis is written as percentages, the left as currency.
    expect((await screen.findAllByText(/^\d+%$/)).length).toBeGreaterThan(0);
    expect((await screen.findAllByText(/^\$\d/)).length).toBeGreaterThan(0);
  });
});

describe("RadialChart", () => {
  const goals = [
    { goal: "Revenue", reached: 82 },
    { goal: "Retention", reached: 120 },
  ];

  it("shows the first ring's share in the middle and lists every ring", () => {
    render(<RadialChart data={goals} category="goal" value="reached" animate={false} />);
    expect(screen.getByText("82%", { selector: "span.text-2xl" })).toBeInTheDocument();
    const list = screen.getByRole("list");
    expect(within(list).getByText("Retention").parentElement).toHaveTextContent("120120%");
  });

  it("describes a single ring for screen readers", () => {
    render(<RadialChart data={[{ name: "Storage", gb: 412 }]} category="name" value="gb" max={500} animate={false} />);
    expect(screen.getByText("Storage: 412 of 500")).toHaveClass("sr-only");
  });
});

describe("RadarChart", () => {
  it("draws one shape per series and hides one from the legend", async () => {
    const user = userEvent.setup();
    const data = [
      { quality: "Camera", nova: 92, pulse: 78 },
      { quality: "Battery", nova: 71, pulse: 94 },
      { quality: "Speed", nova: 90, pulse: 76 },
    ];
    const { container } = render(
      <RadarChart data={data} axis="quality" series={[{ key: "nova", label: "Nova" }, { key: "pulse", label: "Pulse" }]} animate={false} />,
    );
    expect(container.querySelectorAll(".recharts-radar-polygon")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Pulse" }));
    expect(container.querySelectorAll(".recharts-radar-polygon")).toHaveLength(1);
  });
});

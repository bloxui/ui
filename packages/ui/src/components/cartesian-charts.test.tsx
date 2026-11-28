import * as React from "react";
import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AreaChart, BarChart, LineChart, axisFormatter, normalizeSeries, seriesConfig, useChartLegend } from "../index";

// jsdom has no layout, so give every chart a fixed size instead of measuring its box.
vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactElement<{ width?: number; height?: number }> }) =>
      React.cloneElement(children, { width: 600, height: 300 }),
  };
});

const data = [
  { month: "Jan", online: 120, retail: 80 },
  { month: "Feb", online: 150, retail: -40 },
  { month: "Mar", online: 170, retail: 60 },
];
const series = [
  { key: "online", label: "Online" },
  { key: "retail", label: "Retail" },
];

describe("chart helpers", () => {
  it("normalises series and builds the config", () => {
    expect(normalizeSeries(["a", { key: "b", label: "B" }])).toEqual([{ key: "a" }, { key: "b", label: "B" }]);
    expect(seriesConfig([{ key: "b", label: "B", color: "red" }])).toEqual({ b: { label: "B", color: "red" } });
  });

  it("shortens axis numbers", () => {
    expect(axisFormatter("currency")(48000)).toBe("$48K");
    expect(axisFormatter()(1500)).toBe("1.5K");
    expect(axisFormatter("percent")(12)).toBe("12%");
  });

  it("tracks hidden and highlighted series", () => {
    const { result } = renderHook(() => useChartLegend());
    act(() => result.current.toggle("retail"));
    expect(result.current.hidden).toEqual(["retail"]);
    act(() => result.current.setHighlight("online"));
    expect(result.current.opacity("online")).toBe(1);
    expect(result.current.opacity("retail")).toBe(0.2);
    act(() => result.current.toggle("retail"));
    expect(result.current.hidden).toEqual([]);
  });
});

describe("ready-made charts", () => {
  it("show a placeholder while loading and a message when empty", () => {
    const { rerender } = render(<AreaChart data={data} x="month" series={series} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading chart");
    rerender(<LineChart data={[]} x="month" series={series} emptyMessage="Nothing yet" />);
    expect(screen.getByText("Nothing yet")).toBeInTheDocument();
  });

  it("draws one bar per value, and the legend hides a series", async () => {
    const user = userEvent.setup();
    const { container } = render(<BarChart data={data} x="month" series={series} aria-label="Sales" animate={false} />);
    expect(screen.getByRole("figure", { name: "Sales" })).toBeInTheDocument();
    expect(container.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(6);

    await user.click(screen.getByRole("button", { name: "Retail" }));
    expect(screen.getByRole("button", { name: "Retail" })).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(3);
  });

  it("colours bars by sign", () => {
    const { container } = render(<BarChart data={data} x="month" series={["retail"]} colorBySign animate={false} />);
    const fills = [...container.querySelectorAll(".recharts-bar-rectangle path")].map((bar) => bar.getAttribute("fill"));
    expect(fills).toEqual(["var(--bx-success)", "var(--bx-danger)", "var(--bx-success)"]);
  });

  it("hides the legend for a single series, and draws dashed comparison lines", () => {
    const { container, rerender } = render(<LineChart data={data} x="month" series={["online"]} />);
    expect(screen.queryByRole("button", { name: "online" })).not.toBeInTheDocument();
    rerender(<LineChart data={data} x="month" series={[{ key: "online" }, { key: "retail", dashed: true }]} animate={false} />);
    const lines = container.querySelectorAll(".recharts-line-curve");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toHaveAttribute("stroke-dasharray", "5 4");
  });

  it("formats the value axis and draws reference lines", async () => {
    render(<AreaChart data={data} x="month" series={["online"]} format="currency" referenceLines={[{ value: 160, label: "Target" }]} />);
    expect(screen.getByText("Target")).toBeInTheDocument();
    // Axis ticks are placed after the first layout pass.
    expect((await screen.findAllByText("$0")).length).toBeGreaterThan(0);
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChartLegendContent, ChartTooltipContent, KpiCard, Sparkline, chartColor, formatValue, percentChange } from "../index";

describe("formatValue", () => {
  it("writes each preset", () => {
    expect(formatValue(12480)).toBe("12,480");
    expect(formatValue(12480, "compact")).toBe("12.5K");
    expect(formatValue(12.46, "percent")).toBe("12.5%");
    expect(formatValue(1240.5, "currency")).toBe("$1,240.5");
    expect(formatValue(2_400_000, "compact-currency")).toBe("$2.4M");
    expect(formatValue(1500, "currency", { currency: "INR", locale: "en-IN" })).toBe("₹1,500");
  });

  it("accepts Intl options and functions, and guards against bad numbers", () => {
    expect(formatValue(0.5, { style: "percent" })).toBe("50%");
    expect(formatValue(3, (value) => `${value} days`)).toBe("3 days");
    expect(formatValue(Number.NaN)).toBe("–");
  });
});

describe("chart helpers", () => {
  it("picks palette colours without cycling", () => {
    expect(chartColor(0)).toBe("var(--bx-chart-1)");
    expect(chartColor(7)).toBe("var(--bx-chart-8)");
    expect(chartColor(12)).toBe("var(--bx-chart-8)");
  });

  it("works out percent change, and refuses to divide by zero", () => {
    expect(percentChange(110, 100)).toBeCloseTo(10);
    expect(percentChange(-50, -100)).toBeCloseTo(50);
    expect(percentChange(5, 0)).toBeUndefined();
  });
});

describe("Sparkline", () => {
  it("describes the series for screen readers", () => {
    render(<Sparkline data={[10, 40, 25, 30]} format="currency" label="Revenue" />);
    expect(screen.getByRole("group", { name: "Revenue. From $10 to $30, low $10, high $40." })).toBeInTheDocument();
  });

  it("shows each value with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Sparkline data={[5, 8, 13]} labels={["Mon", "Tue", "Wed"]} label="Orders" />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Mon")).toBeInTheDocument();
    await user.keyboard("{End}");
    expect(screen.getByText("Wed")).toBeInTheDocument();
    expect(screen.getByText("Wed: 13", { selector: "[aria-live]" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("Wed")).not.toBeInTheDocument();
  });

  it("colours a trend by whether it went the good way", () => {
    const { container, rerender } = render(<Sparkline data={[3, 9]} color="trend" interactive={false} />);
    expect(container.querySelector("path")).toHaveAttribute("stroke", "var(--bx-success)");
    rerender(<Sparkline data={[3, 9]} color="trend" riseIsGood={false} interactive={false} />);
    expect(container.querySelector("path")).toHaveAttribute("stroke", "var(--bx-danger)");
  });

  it("draws one bar per value and copes with no data", () => {
    const { container, rerender } = render(<Sparkline type="bar" data={[4, -2, 6]} interactive={false} />);
    expect(container.querySelectorAll("rect")).toHaveLength(3);
    rerender(<Sparkline data={[]} />);
    expect(screen.getByRole("group", { name: "No data." })).toBeInTheDocument();
  });
});

describe("KpiCard", () => {
  it("shows the value and the change worked out from the previous period", () => {
    render(<KpiCard title="Revenue" value={48290} previousValue={42950} format="currency" changeLabel="vs last month" />);
    expect(screen.getByText("$48,290")).toBeInTheDocument();
    const change = screen.getByText("increase").parentElement!;
    expect(change).toHaveTextContent("12.4%");
    expect(change).toHaveClass("text-success-text");
    expect(screen.getByText("vs last month")).toBeInTheDocument();
  });

  it("treats a rise as bad news when riseIsGood is false", () => {
    render(<KpiCard title="Refunds" value={110} previousValue={100} riseIsGood={false} />);
    expect(screen.getByText("increase").parentElement).toHaveClass("text-danger-text");
  });

  it("shows progress towards a target", () => {
    render(<KpiCard title="Revenue" value={45000} target={60000} format="compact-currency" targetLabel="Goal" />);
    expect(screen.getByRole("progressbar", { name: "Goal: 75% of $60K" })).toBeInTheDocument();
  });

  it("shows placeholders while loading", () => {
    render(<KpiCard title="Revenue" value={0} loading />);
    expect(screen.getByText("Loading Revenue")).toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });
});

describe("Chart tooltip and legend", () => {
  const payload = [
    { dataKey: "desktop", value: 1200 },
    { dataKey: "mobile", value: 800 },
  ];

  it("formats values and adds a total", () => {
    render(<ChartTooltipContent active payload={payload} label="Jan" format="compact-currency" showTotal />);
    expect(screen.getByText("$1.2K")).toBeInTheDocument();
    expect(screen.getByText("Total").nextSibling).toHaveTextContent("$2K");
  });

  it("can colour a swatch by its value", () => {
    const { container } = render(
      <ChartTooltipContent active payload={[{ dataKey: "profit", value: -300 }]} colorFor={(value) => (Number(value) < 0 ? "red" : "green")} />,
    );
    expect(container.querySelector("[aria-hidden]")).toHaveStyle({ backgroundColor: "rgb(255, 0, 0)" });
  });

  it("lets the legend show and hide series", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<ChartLegendContent payload={payload} hidden={["mobile"]} onToggle={onToggle} />);
    expect(screen.getByRole("button", { name: "desktop" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "mobile" })).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("button", { name: "mobile" }));
    expect(onToggle).toHaveBeenCalledWith("mobile");
  });
});

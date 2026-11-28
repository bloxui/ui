import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BarList, Gauge, SegmentedBar, UptimeTracker, uptimePercent, type UptimeDay } from "../index";

describe("BarList", () => {
  const data = [
    { name: "Docs", value: 300 },
    { name: "Home", value: 900 },
    { name: "Blog", value: 600 },
    { name: "About", value: 200 },
  ];

  it("sorts the largest first and sizes each bar against the largest", () => {
    const { container } = render(<BarList data={data} />);
    const rows = screen.getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual(["Home900", "Blog600", "Docs300", "About200"]);
    const bars = container.querySelectorAll<HTMLElement>("li [aria-hidden]");
    expect(bars[0]!.style.width).toBe("100%");
    expect(parseFloat(bars[2]!.style.width)).toBeCloseTo(33.33, 1);
  });

  it("shows shares, limits rows, and expands on request", async () => {
    const user = userEvent.setup();
    render(<BarList data={data} showShare limit={2} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("45%")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show all 4" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("makes rows links or buttons", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { rerender } = render(<BarList data={[{ name: "Home", value: 1, href: "/home" }]} />);
    expect(screen.getByRole("link", { name: /Home/ })).toHaveAttribute("href", "/home");
    rerender(<BarList data={data} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: /Blog/ }));
    expect(onSelect).toHaveBeenCalledWith({ name: "Blog", value: 600 });
  });
});

describe("SegmentedBar", () => {
  it("describes every part and the free space", () => {
    render(
      <SegmentedBar
        label="Storage"
        segments={[
          { label: "Photos", value: 200 },
          { label: "Videos", value: 100 },
        ]}
        max={500}
        format={(gb) => `${gb} GB`}
      />,
    );
    expect(screen.getByRole("img", { name: "Storage: Photos 200 GB (40%), Videos 100 GB (20%), Free 200 GB" })).toBeInTheDocument();
    expect(within(screen.getByRole("list")).getByText("Free").nextSibling).toHaveTextContent("200 GB");
  });

  it("shows a tooltip for the hovered part and a marker label", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SegmentedBar segments={[{ label: "Cloud", value: 30 }, { label: "Tools", value: 70 }]} marker={{ value: 50, label: "Average" }} />,
    );
    await user.hover(container.querySelector('[role="img"] span')!);
    expect(screen.getByText("· 30%")).toBeInTheDocument();
    expect(screen.getByText(/Average/)).toHaveTextContent("Average: 50");
  });
});

describe("UptimeTracker", () => {
  const days: UptimeDay[] = [
    { label: "Mar 1", status: "none" },
    { label: "Mar 2", status: "up" },
    { label: "Mar 3", status: "degraded", note: "Slow" },
    { label: "Mar 4", status: "down", note: "Outage, 18 min" },
    { label: "Mar 5", status: "up" },
  ];

  it("counts uptime over tracked days only, with degraded days as up", () => {
    expect(uptimePercent(days)).toBe(75);
    expect(uptimePercent([{ label: "x", status: "none" }])).toBeUndefined();
    render(<UptimeTracker label="API" data={days} />);
    expect(screen.getByText("75% uptime")).toBeInTheDocument();
    expect(screen.getByText(/2 incidents/)).toBeInTheDocument();
  });

  it("reads each day with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<UptimeTracker label="API" data={days} />);
    await user.tab();
    await user.keyboard("{End}");
    expect(screen.getByText("Mar 5: Operational", { selector: "[aria-live]" })).toBeInTheDocument();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByText("Mar 4: Outage. Outage, 18 min", { selector: "[aria-live]" })).toBeInTheDocument();
  });
});

describe("Gauge", () => {
  const bands = [
    { upTo: 60, color: "green", label: "Healthy" },
    { upTo: 85, color: "orange", label: "Busy" },
    { upTo: 100, color: "red", label: "Overloaded" },
  ];

  it("is a meter with its value, range and band", () => {
    render(<Gauge label="CPU" value={78} format="percent" thresholds={bands} />);
    const meter = screen.getByRole("meter", { name: "CPU" });
    expect(meter).toHaveAttribute("aria-valuenow", "78");
    expect(meter).toHaveAttribute("aria-valuetext", "78%, Busy");
    expect(screen.getByText("Busy")).toBeInTheDocument();
  });

  it("fills the arc to the value, clamped to the range, in the band colour", () => {
    const { container, rerender } = render(<Gauge value={78} thresholds={bands} />);
    const fill = container.querySelectorAll("path")[1]!;
    expect(fill).toHaveAttribute("stroke-dasharray", "78 100");
    expect(fill).toHaveAttribute("stroke", "orange");
    rerender(<Gauge value={140} thresholds={bands} />);
    expect(container.querySelectorAll("path")[1]).toHaveAttribute("stroke-dasharray", "100 100");
  });
});

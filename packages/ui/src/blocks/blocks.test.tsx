import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AnalyticsBlock } from "./analytics";
import { DashboardBlock } from "./dashboard";
import { ForgotPasswordBlock } from "./forgot-password";
import { HeroSectionBlock } from "./hero-section";
import { KanbanBoardBlock } from "./kanban-board";
import { ErrorPageBlock } from "./error-page";
import { NotFoundBlock } from "./not-found";
import { OTPVerifyBlock } from "./otp-verify";
import { PricingBlock } from "./pricing";
import { ProfileBlock } from "./profile";
import { LoginBlock } from "./login";
import { SettingsBlock } from "./settings";
import { passwordStrength, SignupBlock } from "./signup";

describe("LoginBlock", () => {
  it("shows errors for an empty form and does not submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginBlock onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByLabelText(/Email/)).toHaveAccessibleDescription("Enter a valid email address.");
    expect(screen.getByLabelText(/Password/)).toHaveAccessibleDescription("Enter your password.");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits trimmed values, including the remember choice", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginBlock onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Email/), "  ada@example.com ");
    await user.type(screen.getByLabelText(/Password/), "secret");
    await user.click(screen.getByRole("checkbox", { name: "Remember me" }));
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(onSubmit).toHaveBeenCalledWith({ email: "ada@example.com", password: "secret", remember: true });
  });

  it("shows the error message when sign-in is rejected, and clears it on the next try", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValueOnce(new Error("Wrong email or password.")).mockResolvedValueOnce(undefined);
    render(<LoginBlock onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Email/), "ada@example.com");
    await user.type(screen.getByLabelText(/Password/), "nope");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password.");

    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("SignupBlock", () => {
  it("scores password strength", () => {
    expect(passwordStrength("")).toBe(0);
    expect(passwordStrength("abcdefgh")).toBe(1);
    expect(passwordStrength("Abcdefgh")).toBe(2);
    expect(passwordStrength("Abcdefg1")).toBe(3);
    expect(passwordStrength("Abcdef1!")).toBe(4);
    // Short and without a lowercase letter: only the digit and the symbol count.
    expect(passwordStrength("A1!")).toBe(2);
  });

  it("requires every field and the terms", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignupBlock onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(screen.getByText("Enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(screen.getByText("Accept the terms to continue.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows the strength as the user types and submits a valid form", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignupBlock onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Name/), "Ada Lovelace");
    await user.type(screen.getByLabelText(/Email/), "ada@example.com");
    await user.type(screen.getByLabelText(/Password/), "Abcdef1!");
    expect(screen.getByText("Strength: Strong")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Password strength" })).toHaveAttribute("aria-valuenow", "4");

    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(onSubmit).toHaveBeenCalledWith({ name: "Ada Lovelace", email: "ada@example.com", password: "Abcdef1!" });
  });
});

describe("SettingsBlock", () => {
  it("saves the profile and confirms it", async () => {
    const user = userEvent.setup();
    const onSaveProfile = vi.fn();
    render(<SettingsBlock onSaveProfile={onSaveProfile} />);

    const name = screen.getByLabelText(/Name/);
    await user.clear(name);
    await user.type(name, "Grace Hopper");
    await user.type(screen.getByLabelText("Bio"), "Compiler pioneer.");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onSaveProfile).toHaveBeenCalledWith({
      name: "Grace Hopper",
      email: "ada@example.com",
      bio: "Compiler pioneer.",
    });
    expect(screen.getByRole("status")).toHaveTextContent("Saved.");
  });

  it("does not save an empty name", async () => {
    const user = userEvent.setup();
    const onSaveProfile = vi.fn();
    render(<SettingsBlock onSaveProfile={onSaveProfile} />);

    await user.clear(screen.getByLabelText(/Name/));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByText("Enter your name.")).toBeInTheDocument();
    expect(onSaveProfile).not.toHaveBeenCalled();
  });

  it("deletes the account only after confirmation", async () => {
    const user = userEvent.setup();
    const onDeleteAccount = vi.fn();
    render(<SettingsBlock onDeleteAccount={onDeleteAccount} />);

    await user.click(screen.getByRole("tab", { name: "Account" }));
    await user.click(screen.getByRole("button", { name: "Delete account" }));
    await user.click(screen.getByRole("button", { name: "Keep account" }));
    expect(onDeleteAccount).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Delete account" }));
    await user.click(screen.getByRole("button", { name: "Yes, delete it" }));
    expect(onDeleteAccount).toHaveBeenCalledOnce();
  });
});

describe("DashboardBlock", () => {
  it("renders the navigation, stats and orders table", () => {
    render(<DashboardBlock />);
    const nav = screen.getByRole("complementary", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");

    expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByText("$48,290")).toBeInTheDocument();
    // A fall in new customers is bad news; a rise in refunds is bad news too.
    expect(screen.getAllByText(/down from last month/)).toHaveLength(1);

    const table = screen.getByRole("table", { name: "Recent orders" });
    expect(within(table).getAllByRole("row")).toHaveLength(6);
  });

  it("signs out from the account menu", async () => {
    const user = userEvent.setup();
    const onSignOut = vi.fn();
    render(<DashboardBlock onSignOut={onSignOut} />);

    await user.click(screen.getByRole("button", { name: "Account menu" }));
    await user.click(screen.getByRole("menuitem", { name: "Sign out" }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });
});

describe("NotFoundBlock", () => {
  it("explains the 404 and offers a way back and other pages", () => {
    render(<NotFoundBlock links={[{ href: "/docs", label: "Docs" }]} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
    expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/");
    expect(within(screen.getByRole("navigation", { name: "Popular pages" })).getByRole("link", { name: "Docs" })).toBeInTheDocument();
  });
});

describe("ErrorPageBlock", () => {
  it("offers a retry for server errors and shows the support reference, not the message", async () => {
    const user = userEvent.setup();
    const reset = vi.fn();
    const error = Object.assign(new Error("db password is hunter2"), { digest: "abc123" });
    render(<ErrorPageBlock status={503} error={error} reset={reset} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Down for maintenance");
    expect(screen.getByText("abc123")).toBeInTheDocument();
    expect(screen.queryByText(/hunter2/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledOnce();
  });

  it("does not offer a retry for a forbidden page", () => {
    render(<ErrorPageBlock status={403} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Access denied");
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });
});

describe("ForgotPasswordBlock", () => {
  it("rejects an invalid email without sending", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ForgotPasswordBlock onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Email address/), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(screen.getByLabelText(/Email address/)).toHaveAccessibleDescription("Enter a valid email address.");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends the trimmed email and confirms, or explains a failure", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce(undefined);
    render(<ForgotPasswordBlock onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Email address/), "  ada@example.com ");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(onSubmit).toHaveBeenCalledWith("ada@example.com");
    expect(await screen.findByText(/couldn’t send the reset link/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByText("Check your inbox")).toBeInTheDocument();
    expect(screen.queryByText(/couldn’t send the reset link/)).not.toBeInTheDocument();
  });
});

describe("OTPVerifyBlock", () => {
  it("asks for all six digits, then verifies the code", async () => {
    const user = userEvent.setup();
    const onVerify = vi.fn();
    render(<OTPVerifyBlock onVerify={onVerify} />);

    await user.click(screen.getByRole("button", { name: "Verify email" }));
    expect(screen.getByText("Enter all six digits to continue.")).toBeInTheDocument();
    expect(onVerify).not.toHaveBeenCalled();

    await user.click(screen.getByRole("textbox"));
    await user.keyboard("123456");
    await user.click(screen.getByRole("button", { name: "Verify email" }));
    expect(onVerify).toHaveBeenCalledWith("123456");
    expect(await screen.findByText(/Code verified/)).toBeInTheDocument();
  });

  it("resends a code", async () => {
    const user = userEvent.setup();
    const onResend = vi.fn();
    render(<OTPVerifyBlock onResend={onResend} />);
    await user.click(screen.getByRole("button", { name: "Resend code" }));
    expect(onResend).toHaveBeenCalledOnce();
    expect(await screen.findByText("A new code has been sent.")).toBeInTheDocument();
  });
});

describe("PricingBlock", () => {
  it("shows yearly prices first and switches to monthly", async () => {
    const user = userEvent.setup();
    const onSelectPlan = vi.fn();
    render(<PricingBlock onSelectPlan={onSelectPlan} />);

    expect(screen.getByText("$240 billed yearly")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Choose Pro" }));
    expect(onSelectPlan).toHaveBeenLastCalledWith("Pro", "yearly");

    await user.click(screen.getByRole("radio", { name: "Monthly" }));
    expect(screen.getByText("$25")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Choose Pro" }));
    expect(onSelectPlan).toHaveBeenLastCalledWith("Pro", "monthly");
  });
});

describe("HeroSectionBlock", () => {
  it("shows the message and both actions", () => {
    render(<HeroSectionBlock title="Ship faster" primaryHref="/start" secondaryHref="/docs" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ship faster");
    expect(screen.getByRole("link", { name: /Get started/ })).toHaveAttribute("href", "/start");
    expect(screen.getByRole("link", { name: "Explore components" })).toHaveAttribute("href", "/docs");
  });
});

describe("KanbanBoardBlock", () => {
  it("adds a task to the backlog", async () => {
    const user = userEvent.setup();
    render(<KanbanBoardBlock />);
    expect(screen.getByText(/5 tasks/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByText(/6 tasks/)).toBeInTheDocument();
    expect(screen.getByText("New task 6")).toBeInTheDocument();
  });
});

describe("ProfileBlock", () => {
  it("saves every field the form shows", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<ProfileBlock onSave={onSave} />);

    const name = screen.getByLabelText(/Full name/);
    await user.clear(name);
    await user.type(name, "Grace Hopper");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalledWith({
      name: "Grace Hopper",
      email: "ada@example.com",
      role: "Product designer",
      location: "London, United Kingdom",
      bio: "Building thoughtful tools for creative teams.",
    });
  });
});

describe("AnalyticsBlock", () => {
  it("shows the KPIs and switches period", async () => {
    const user = userEvent.setup();
    const onRangeChange = vi.fn();
    render(<AnalyticsBlock onRangeChange={onRangeChange} />);
    expect(screen.getByRole("heading", { level: 1, name: "Analytics" })).toBeInTheDocument();
    expect(screen.getByText("Last 30 days")).toBeInTheDocument();
    const metrics = screen.getByRole("region", { name: "Key metrics" });
    expect(within(metrics).getByText("Visitors")).toBeInTheDocument();
    expect(within(metrics).getByText("Conversion rate")).toBeInTheDocument();

    const visitors = within(metrics).getByText("Visitors").closest('[data-slot="kpi-card"]')!;
    const before = visitors.textContent;
    await user.click(screen.getByRole("radio", { name: "7 days" }));
    expect(onRangeChange).toHaveBeenCalledWith("7d");
    expect(screen.getByText("Last 7 days")).toBeInTheDocument();
    expect(visitors.textContent).not.toBe(before);
  });

  it("keeps a period selected when the current one is clicked again", async () => {
    const user = userEvent.setup();
    render(<AnalyticsBlock defaultRange="7d" />);
    await user.click(screen.getByRole("radio", { name: "7 days" }));
    expect(screen.getByRole("radio", { name: "7 days" })).toHaveAttribute("aria-checked", "true");
  });
});

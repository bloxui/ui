import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BentoGridBlock } from "./bento-grid";
import { BlogPostsBlock } from "./blog-posts";
import { ContactBlock, validateContact } from "./contact";
import { CtaBlock } from "./cta";
import { FaqBlock } from "./faq";
import { FeaturesBlock } from "./features";
import { FooterBlock } from "./footer";
import { HeroSectionBlock } from "./hero-section";
import { LogoCloudBlock } from "./logo-cloud";
import { NavbarBlock } from "./navbar";
import { PricingBlock } from "./pricing";
import { StatsBlock } from "./stats";
import { TestimonialsBlock } from "./testimonials";

const links = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
];

describe("NavbarBlock", () => {
  it("marks the current page and links the brand home", () => {
    render(<NavbarBlock brand="Orbit" links={links} currentHref="/pricing" />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Features" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Orbit" })).toHaveAttribute("href", "/");
  });

  it("opens the links in a sheet from the menu button, and closes it when one is chosen", async () => {
    const user = userEvent.setup();
    render(<NavbarBlock brand="Orbit" links={links} ctaLabel="Try it" />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const sheet = screen.getByRole("dialog", { name: "Orbit" });
    expect(within(sheet).getByRole("link", { name: "Try it" })).toBeInTheDocument();
    await user.click(within(sheet).getByRole("link", { name: "Features" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Section blocks", () => {
  it("label each section with its heading", () => {
    render(
      <>
        <FeaturesBlock features={[{ title: "Fast", description: "Very fast." }]} />
        <BentoGridBlock items={[{ title: "Tile", description: "A tile.", span: 2 }]} />
        <TestimonialsBlock testimonials={[{ quote: "Great.", name: "Ada Byron", role: "CTO", rating: 4 }]} />
        <StatsBlock stats={[{ value: "99%", label: "Uptime" }]} />
        <CtaBlock title="Ready?" secondaryHref={null} />
      </>,
    );
    for (const name of ["Everything you need to understand your product", "One place for every product question", "Teams that ship faster with Nimbus", "Numbers that speak for themselves", "Ready?"]) {
      expect(screen.getByRole("region", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 3, name: "Fast" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "4 out of 5 stars" })).toBeInTheDocument();
    expect(screen.getByText("Ada Byron")).toBeInTheDocument();
  });

  it("stats pair each figure with its label", () => {
    render(<StatsBlock stats={[{ value: "12B", label: "Events a month" }]} />);
    const term = screen.getByRole("term");
    expect(term).toHaveTextContent("Events a month");
    expect(screen.getByRole("definition")).toHaveTextContent("12B");
  });

  it("the CTA shows one button when there is no second link", () => {
    render(<CtaBlock primaryLabel="Start" primaryHref="/start" secondaryHref={null} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Start" })).toHaveAttribute("href", "/start");
  });

  it("logo cloud names every customer, linked or not", () => {
    render(<LogoCloudBlock logos={[{ name: "Acme" }, { name: "Globex", href: "https://globex.example" }]} />);
    expect(screen.getByText("Acme")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Globex" })).toHaveAttribute("href", "https://globex.example");
  });
});

describe("FaqBlock", () => {
  it("opens one answer at a time", async () => {
    const user = userEvent.setup();
    render(
      <FaqBlock
        items={[
          { question: "First?", answer: "One." },
          { question: "Second?", answer: "Two." },
        ]}
      />,
    );
    const first = screen.getByRole("button", { name: "First?" });
    const second = screen.getByRole("button", { name: "Second?" });
    expect(first).toHaveAttribute("aria-expanded", "true");
    await user.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("heading", { level: 3, name: "Second?" })).toBeInTheDocument();
  });

  it("hides the contact link without an href", () => {
    render(<FaqBlock contactHref={null} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("FooterBlock", () => {
  it("checks the email and subscribes", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn();
    render(<FooterBlock onSubscribe={onSubscribe} />);
    const email = screen.getByLabelText("Get product news once a month");

    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email address.");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(onSubscribe).not.toHaveBeenCalled();

    await user.type(email, " ada@example.com ");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(onSubscribe).toHaveBeenCalledWith("ada@example.com");
    expect(await screen.findByText("Thanks! Check your inbox to confirm.")).toBeInTheDocument();
    expect(email).toHaveValue("");
  });

  it("shows an error when subscribing fails", async () => {
    const user = userEvent.setup();
    render(<FooterBlock onSubscribe={() => Promise.reject(new Error("down"))} />);
    await user.type(screen.getByLabelText("Get product news once a month"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn’t subscribe you.");
  });

  it("can leave the newsletter out and uses the given copyright", () => {
    render(<FooterBlock newsletter={false} copyright="2026 Orbit Ltd" columns={[{ title: "Company", links: [{ label: "About", href: "/about" }] }]} />);
    expect(screen.queryByRole("button", { name: "Subscribe" })).not.toBeInTheDocument();
    expect(screen.getByText(/© 2026 Orbit Ltd\. All rights reserved\./)).toBeInTheDocument();
    expect(within(screen.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
  });
});

describe("ContactBlock", () => {
  it("validates name, email and message length", () => {
    expect(validateContact({ name: "", email: "nope", message: "short" })).toEqual({
      name: "Enter your name.",
      email: "Enter a valid email address.",
      message: "Tell us a little more, at least 20 characters.",
    });
    expect(validateContact({ name: "Ada", email: "ada@example.com", message: "A message that is long enough." })).toEqual({});
  });

  it("shows the errors on the fields and does not send", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ContactBlock onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(screen.getByLabelText(/^Name/)).toHaveAccessibleDescription("Enter your name.");
    expect(screen.getByLabelText(/^Work email/)).toHaveAccessibleDescription("Enter a valid email address.");
    expect(screen.getByLabelText(/^Name/)).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("moves focus to the first field still wrong", async () => {
    const user = userEvent.setup();
    render(<ContactBlock />);
    await user.type(screen.getByLabelText(/^Name/), "Ada");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(screen.getByLabelText(/^Work email/)).toHaveFocus();
  });

  it("sends trimmed values with the chosen topic, then confirms", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ContactBlock onSubmit={onSubmit} topics={["Sales", "Support"]} />);
    await user.type(screen.getByLabelText(/^Name/), " Ada ");
    await user.type(screen.getByLabelText(/^Work email/), "ada@example.com");
    await user.click(screen.getByRole("combobox", { name: "Topic" }));
    await user.click(screen.getByRole("option", { name: "Support" }));
    await user.type(screen.getByLabelText(/^Message/), "We would like a demo for our team of twelve.");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: "Ada",
      email: "ada@example.com",
      company: "",
      topic: "Support",
      message: "We would like a demo for our team of twelve.",
    });
    expect(await screen.findByRole("status")).toHaveTextContent("We’ll reply to ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send another message" }));
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
  });

  it("keeps the message and explains when sending fails", async () => {
    const user = userEvent.setup();
    render(<ContactBlock onSubmit={() => Promise.reject(new Error("down"))} />);
    await user.type(screen.getByLabelText(/^Name/), "Ada");
    await user.type(screen.getByLabelText(/^Work email/), "ada@example.com");
    await user.type(screen.getByLabelText(/^Message/), "We would like a demo for our team.");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your message wasn’t sent.");
    expect(screen.getByLabelText(/^Message/)).toHaveValue("We would like a demo for our team.");
  });
});

describe("BlogPostsBlock", () => {
  const post = {
    title: "Hello world",
    excerpt: "The first post.",
    href: "/blog/hello",
    category: "News",
    date: "2026-03-14",
    readingTime: "3 min read",
    author: { name: "Ada Byron" },
  };

  it("links each post and shows its date in a machine-readable form", () => {
    render(<BlogPostsBlock posts={[post]} viewAllHref="/blog" />);
    expect(screen.getByRole("link", { name: "Hello world" })).toHaveAttribute("href", "/blog/hello");
    const time = screen.getByText("Mar 14, 2026");
    expect(time.tagName).toBe("TIME");
    expect(time).toHaveAttribute("datetime", "2026-03-14");
    expect(screen.getByRole("link", { name: "View all posts" })).toHaveAttribute("href", "/blog");
    expect(screen.getByRole("heading", { level: 3, name: "Hello world" })).toBeInTheDocument();
  });

  it("can be the page's main heading on a blog index", () => {
    render(<BlogPostsBlock posts={[post]} title="Blog" headingLevel="h1" viewAllHref={null} />);
    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Hello world" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "View all posts" })).not.toBeInTheDocument();
  });
});

describe("HeroSectionBlock", () => {
  it("takes its own labels, one button and a custom visual", () => {
    render(<HeroSectionBlock title="Ship it" primaryLabel="Try it" primaryHref="/try" secondaryHref={null} note="" visual={<p>Product shot</p>} />);
    expect(screen.getByRole("heading", { level: 1, name: "Ship it" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Try it/ })).toHaveAttribute("href", "/try");
    expect(screen.getByText("Product shot")).toBeInTheDocument();
    expect(screen.queryByText(/Free and open source/)).not.toBeInTheDocument();
  });
});

describe("PricingBlock", () => {
  const plans = [
    { name: "Free", description: "To try it.", monthly: 0, yearly: 0, features: ["One project"] },
    { name: "Team", description: "For teams.", monthly: 40, yearly: 30, popular: true, features: ["Everything"] },
  ];

  it("shows the given plans and works out the yearly saving", async () => {
    const user = userEvent.setup();
    const onSelectPlan = vi.fn();
    render(<PricingBlock title="Our plans" plans={plans} onSelectPlan={onSelectPlan} />);
    expect(screen.getByRole("heading", { level: 1, name: "Our plans" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Yearly save 25%/ })).toBeInTheDocument();
    expect(screen.getByText("$30")).toBeInTheDocument();
    expect(screen.getByText("$360 billed yearly")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Monthly" }));
    expect(screen.getByText("$40")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Choose Team" }));
    expect(onSelectPlan).toHaveBeenCalledWith("Team", "monthly");
  });

  it("offers no saving when yearly costs the same", () => {
    render(<PricingBlock plans={[{ ...plans[1]!, yearly: 40 }]} />);
    expect(screen.getByRole("radio", { name: "Yearly" })).toBeInTheDocument();
  });
});

describe("ContactBlock defaults", () => {
  it("starts with the given topic and message", () => {
    render(<ContactBlock topics={["Sales", "Support"]} defaultValues={{ topic: "Support", message: "About the Growth plan." }} />);
    expect(screen.getByRole("combobox", { name: "Topic" })).toHaveTextContent("Support");
    expect(screen.getByLabelText(/^Message/)).toHaveValue("About the Growth plan.");
  });
});

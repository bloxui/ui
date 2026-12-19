import { Avatar } from "../components/avatar";
import { Badge } from "../components/badge";
import { QuoteIcon, StarIcon } from "../lib/icons";

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  /** A photo of the person. Without one, their initials are shown. */
  avatar?: string;
  /** Out of 5. Leave it out to show no stars. */
  rating?: number;
}

export interface TestimonialsBlockProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  testimonials?: Testimonial[];
}

const defaultTestimonials: Testimonial[] = [
  { quote: "We replaced three tools with this one. Our weekly product review went from an hour of exporting spreadsheets to ten minutes of actual decisions.", name: "Maya Chen", role: "Head of Product, Northwave", rating: 5 },
  { quote: "Setup took one afternoon. The funnels showed us where people dropped off in onboarding, and fixing it lifted activation by 18%.", name: "Leo Park", role: "Growth Lead, Kitefield", rating: 5 },
  { quote: "Finally analytics our legal team is happy with. No cookie banner, EU hosting, and nothing personal stored.", name: "Ines Duarte", role: "CTO, Halcyon", rating: 5 },
  { quote: "The SQL view is the killer feature. Analysts write the query once, and everyone else gets a chart they can trust.", name: "Tom Reyes", role: "Data Engineer, Bluefin", rating: 4 },
  { quote: "Alerts caught a broken checkout on a Friday night before any customer emailed us. That alone paid for the year.", name: "Sara Ali", role: "Engineering Manager, Quartzly", rating: 5 },
  { quote: "Our designers actually open the dashboards now. It is fast, clear and doesn't need a training session.", name: "Kai Moreau", role: "Design Director, Emberline", rating: 5 },
];

function Stars({ rating }: { rating: number }) {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div role="img" aria-label={`${rounded} out of 5 stars`} className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon
          key={index}
          className={index < rounded ? "size-4 fill-warning text-warning" : "size-4 text-border-strong"}
        />
      ))}
    </div>
  );
}

/** Customer quotes with names, roles and optional star ratings, in a flowing multi-column layout. */
export function TestimonialsBlock({
  id = "customers",
  eyebrow = "Customers",
  title = "Teams that ship faster with Nimbus",
  description = "Product, growth and engineering teams use it every day to decide what to build next.",
  testimonials = defaultTestimonials,
}: TestimonialsBlockProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="mx-auto max-w-2xl space-y-4 text-center">
          {eyebrow ? <Badge tone="brand" className="rounded-full">{eyebrow}</Badge> : null}
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
        </header>
        <ul className="gap-5 sm:columns-2 lg:columns-3">
          {testimonials.map((item) => (
            <li key={`${item.name}-${item.quote.slice(0, 16)}`} className="mb-5 break-inside-avoid">
              <figure className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  {item.rating != null ? <Stars rating={item.rating} /> : <span />}
                  <QuoteIcon aria-hidden="true" className="size-6 text-brand/30" />
                </div>
                <blockquote className="text-sm leading-6 text-fg">
                  <p>“{item.quote}”</p>
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <Avatar name={item.name} src={item.avatar} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="truncate text-sm text-muted">{item.role}</p>
                  </div>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

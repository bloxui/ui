import { Avatar } from "../components/avatar";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { ArrowRightIcon } from "../lib/icons";

export interface BlogPost {
  title: string;
  excerpt: string;
  href: string;
  category: string;
  /** ISO date, e.g. "2026-03-14". */
  date: string;
  readingTime?: string;
  author: { name: string; avatar?: string };
  /** A cover image. Without one, a pattern in the theme's colours is shown. */
  image?: string;
}

export interface BlogPostsBlockProps {
  id?: string;
  title?: string;
  description?: string;
  posts?: BlogPost[];
  /** Where "View all posts" goes. Pass null to hide it. */
  viewAllHref?: string | null;
  /** Heading level of the section title: h1 on a blog index page, h2 inside another page. */
  headingLevel?: "h1" | "h2";
}

const defaultPosts: BlogPost[] = [
  { title: "How we cut onboarding drop-off by 18%", excerpt: "A funnel, three experiments and one surprising fix: what we learned rebuilding our own sign-up flow.", href: "#post-1", category: "Growth", date: "2026-03-14", readingTime: "6 min read", author: { name: "Leo Park" } },
  { title: "Analytics without cookies: a practical guide", excerpt: "What you can still measure without personal data, and why the numbers are often more honest.", href: "#post-2", category: "Privacy", date: "2026-02-27", readingTime: "8 min read", author: { name: "Ines Duarte" } },
  { title: "The five dashboards every product team needs", excerpt: "Activation, retention, feature use, revenue and health: what to put on each and who should own it.", href: "#post-3", category: "Guides", date: "2026-02-09", readingTime: "5 min read", author: { name: "Maya Chen" } },
];

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Shapes drawn on covers without an image, so each post looks different. */
const patterns = [
  "bg-[radial-gradient(circle_at_20%_30%,var(--color-brand)_0,transparent_45%),radial-gradient(circle_at_80%_70%,var(--color-brand-soft)_0,transparent_50%)]",
  "bg-[linear-gradient(135deg,var(--color-brand-soft)_25%,transparent_25%,transparent_50%,var(--color-brand-soft)_50%,var(--color-brand-soft)_75%,transparent_75%)] bg-[size:28px_28px]",
  "bg-[radial-gradient(var(--color-brand)_1.5px,transparent_1.5px)] bg-[size:18px_18px]",
];

/** Blog post cards with a cover, category, date, reading time and author. */
export function BlogPostsBlock({
  id = "blog",
  title = "From the blog",
  description = "Ideas and lessons on building products people love, from our team and our customers.",
  posts = defaultPosts,
  viewAllHref = "#blog",
  headingLevel: Heading = "h2",
}: BlogPostsBlockProps) {
  const headingId = `${id}-heading`;
  const PostHeading = Heading === "h1" ? "h2" : "h3";
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <Heading id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</Heading>
            {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
          </div>
          {viewAllHref ? (
            <Button asChild variant="outline" tone="neutral" rightIcon={<ArrowRightIcon />}>
              <a href={viewAllHref}>View all posts</a>
            </Button>
          ) : null}
        </header>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <li key={`${index}-${post.href}`}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-raised">
                <div aria-hidden="true" className="relative aspect-[16/9] overflow-hidden border-b border-border bg-sunken">
                  {post.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- blocks work in any React app
                    <img src={post.image} alt="" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                  ) : (
                    <div className={`size-full opacity-60 transition-transform duration-300 group-hover:scale-[1.03] ${patterns[index % patterns.length]}`} />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <Badge size="sm" tone="brand">{post.category}</Badge>
                    <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
                    {post.readingTime ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{post.readingTime}</span>
                      </>
                    ) : null}
                  </div>
                  <PostHeading className="text-lg leading-snug font-semibold text-pretty">
                    {/* The link covers the whole card, so anywhere on it opens the post. */}
                    <a href={post.href} className="outline-none after:absolute after:inset-0 group-hover:text-brand-text">
                      {post.title}
                    </a>
                  </PostHeading>
                  <p className="text-sm leading-6 text-muted">{post.excerpt}</p>
                  <div className="mt-auto flex items-center gap-2.5 pt-2">
                    <Avatar name={post.author.name} src={post.author.avatar} size="sm" />
                    <span className="text-sm font-medium">{post.author.name}</span>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

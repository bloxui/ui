export interface ContentBlockProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  /** The text. A blank line starts a new paragraph. */
  body?: string;
  /** A picture beside the text. Without one, the text is centred on its own. */
  image?: string;
  /** What the picture shows, for people who can't see it. Leave empty for a decorative one. */
  imageAlt?: string;
  /** Heading level of the title: h1 when it opens a page, such as an About page; h2 inside one. */
  headingLevel?: "h1" | "h2";
}

const defaultBody = `We started Nimbus in 2021 after years of exporting spreadsheets to answer simple questions about our own product. The tools we had were either too slow, too complicated or collected far more about people than we needed.

So we built the analytics we wanted: fast enough to explore, clear enough for the whole team, and private by design. No cookies, no personal data, nothing to apologise for.

Today more than 4,000 teams use Nimbus to understand what their users do, and why.`;

/** A block of text, such as a story or an about section, with an optional picture beside it. */
export function ContentBlock({
  id = "about",
  eyebrow = "About us",
  title = "We started Nimbus to make analytics honest",
  body = defaultBody,
  image,
  imageAlt = "",
  headingLevel: Heading = "h2",
}: ContentBlockProps) {
  const headingId = `${id}-heading`;
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const text = (
    <div className="space-y-6">
      <header className="space-y-3">
        {eyebrow ? <p className="text-sm font-semibold text-brand-text">{eyebrow}</p> : null}
        <Heading id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</Heading>
      </header>
      <div className="space-y-4 text-lg leading-8 text-pretty text-muted">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      {image ? (
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {text}
          <div className="overflow-hidden rounded-3xl border border-border bg-sunken">
            {/* eslint-disable-next-line @next/next/no-img-element -- blocks work in any React app */}
            <img src={image} alt={imageAlt} className="aspect-[4/3] size-full object-cover" />
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl">{text}</div>
      )}
    </section>
  );
}

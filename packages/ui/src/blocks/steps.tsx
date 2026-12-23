export interface Step {
  title: string;
  description: string;
}

export interface StepsBlockProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  steps?: Step[];
}

const defaultSteps: Step[] = [
  { title: "Add one line of code", description: "Paste the script tag or install the SDK. Events start arriving within a minute." },
  { title: "Pick your key events", description: "Mark sign-ups, purchases and the actions that matter. Funnels and retention build themselves." },
  { title: "Share what you learn", description: "Put the charts on a dashboard, set alerts, and send the whole team one link." },
];

/** How it works: numbered steps, each with a short title and a sentence or two. */
export function StepsBlock({
  id = "how-it-works",
  eyebrow = "How it works",
  title = "From first event to first insight in an afternoon",
  description = "No tracking plan, no data team, no week of setup.",
  steps = defaultSteps,
}: StepsBlockProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="mx-auto max-w-2xl space-y-3 text-center">
          {eyebrow ? <p className="text-sm font-semibold text-brand-text">{eyebrow}</p> : null}
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
        </header>
        <ol className="grid gap-6 md:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
          {steps.map((step, index) => (
            <li key={`${index}-${step.title}`} className="relative flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6">
              <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-brand text-sm font-bold text-brand-fg">
                {index + 1}
              </span>
              <h3 className="text-lg font-semibold text-pretty">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="text-sm text-pretty text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

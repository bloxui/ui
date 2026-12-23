import { Avatar } from "../components/avatar";

export interface TeamMember {
  name: string;
  role: string;
  /** One or two lines about them. */
  bio?: string;
  /** A photo. Without one, their initials are shown. */
  avatar?: string;
  /** A profile to link their name to, e.g. LinkedIn. */
  href?: string;
}

export interface TeamBlockProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  members?: TeamMember[];
}

const defaultMembers: TeamMember[] = [
  { name: "Ana Ruiz", role: "Co-founder and CEO", bio: "Ran growth at two analytics startups before deciding the tools could be simpler." },
  { name: "Sam Okafor", role: "Co-founder and CTO", bio: "Built the event pipeline that now handles twelve billion events a month." },
  { name: "Priya Nair", role: "Head of Design", bio: "Makes dashboards that people open without being asked to." },
  { name: "Jonas Berg", role: "Lead Engineer", bio: "Keeps queries under a second, and the on-call rota quiet." },
];

/** The people behind the product: a photo or initials, a name, a role and a short bio for each. */
export function TeamBlock({
  id = "team",
  eyebrow = "Our team",
  title = "The people building Nimbus",
  description = "A small team of engineers and designers who have spent years inside product analytics.",
  members = defaultMembers,
}: TeamBlockProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="max-w-2xl space-y-3">
          {eyebrow ? <p className="text-sm font-semibold text-brand-text">{eyebrow}</p> : null}
          <h2 id={headingId} className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
        </header>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((member, index) => (
            <li key={`${index}-${member.name}`} className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
              <Avatar name={member.name} src={member.avatar} size="xl" />
              <div className="space-y-1">
                <h3 className="font-semibold">
                  {member.href ? (
                    <a href={member.href} className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                      {member.name}
                    </a>
                  ) : (
                    member.name
                  )}
                </h3>
                <p className="text-sm font-medium text-brand-text">{member.role}</p>
              </div>
              {member.bio ? <p className="text-sm text-pretty text-muted">{member.bio}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

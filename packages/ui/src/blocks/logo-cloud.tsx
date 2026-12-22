import * as React from "react";

export interface LogoCloudItem {
  name: string;
  /** Your own logo. Without one, the name is shown as a simple wordmark. */
  logo?: React.ReactNode;
  href?: string;
}

export interface LogoCloudBlockProps {
  title?: string;
  logos?: LogoCloudItem[];
}

const defaultLogos: LogoCloudItem[] = [
  { name: "Northwave" },
  { name: "Kitefield" },
  { name: "Halcyon" },
  { name: "Bluefin" },
  { name: "Quartzly" },
  { name: "Emberline" },
];

/** Simple marks for the placeholder wordmarks, so the row reads like real logos. */
const marks = [
  <circle key="c" cx="12" cy="12" r="8" />,
  <rect key="r" x="4" y="4" width="16" height="16" rx="4" />,
  <path key="t" d="M12 3l9 17H3z" />,
  <path key="h" d="M12 2l8.7 5v10L12 22l-8.7-5V7z" />,
  <path key="d" d="M12 2l10 10-10 10L2 12z" />,
  <path key="o" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8" fillRule="evenodd" />,
];

function Wordmark({ name, index }: { name: string; index: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-current">
        {marks[index % marks.length]}
      </svg>
      {name}
    </span>
  );
}

/** A row of customer logos under a short line of social proof. */
export function LogoCloudBlock({ title = "Trusted by product teams at fast-growing companies", logos = defaultLogos }: LogoCloudBlockProps) {
  return (
    <section aria-label="Customers" className="bg-bg px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        <p className="text-center text-sm font-medium text-muted">{title}</p>
        <ul className="grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-8 text-muted sm:grid-cols-3 lg:grid-cols-6">
          {logos.map((item, index) => {
            const content = item.logo ?? <Wordmark name={item.name} index={index} />;
            return (
              <li key={`${index}-${item.name}`} className="opacity-80 transition-opacity hover:opacity-100">
                {item.href ? (
                  <a href={item.href} aria-label={item.name} className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {content}
                  </a>
                ) : item.logo ? (
                  <span role="img" aria-label={item.name}>{content}</span>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

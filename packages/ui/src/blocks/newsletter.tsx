"use client";

import * as React from "react";
import { Button } from "../components/button";
import { Input } from "../components/input";

export interface NewsletterBlockProps {
  id?: string;
  title?: string;
  description?: string;
  buttonLabel?: string;
  /** A short line under the form, e.g. "No spam. Unsubscribe any time." */
  note?: string;
  /** Shown once someone has subscribed. */
  successMessage?: string;
  /** Called with the email when someone subscribes. A rejected promise shows an error. */
  onSubscribe?: (email: string) => void | Promise<void>;
}

/** An email signup on a panel: a heading and a line of text beside an email field and a button. */
export function NewsletterBlock({
  id = "newsletter",
  title = "Product news, once a month",
  description = "New features, guides and what we learned building Nimbus. One short email, never more.",
  buttonLabel = "Subscribe",
  note = "No spam. Unsubscribe any time.",
  successMessage = "Thanks! Check your inbox to confirm.",
  onSubscribe,
}: NewsletterBlockProps) {
  const headingId = `${id}-heading`;
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setError("");
    setPending(true);
    try {
      await onSubscribe?.(email);
      setDone(true);
      form.reset();
    } catch {
      setError("We couldn’t subscribe you. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section id={id} aria-labelledby={headingId} className="bg-bg px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-8 rounded-3xl border border-border bg-surface p-8 sm:p-12 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-3">
          <h2 id={headingId} className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{title}</h2>
          {description ? <p className="text-pretty text-muted">{description}</p> : null}
        </div>
        <form onSubmit={submit} noValidate className="space-y-2">
          <label htmlFor={`${id}-email`} className="sr-only">
            Email address
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              invalid={Boolean(error)}
              aria-describedby={`${id}-message`}
              wrapperClassName="min-w-0 flex-1"
            />
            <Button type="submit" loading={pending}>
              {buttonLabel}
            </Button>
          </div>
          <p id={`${id}-message`} role={error ? "alert" : "status"} className={error ? "text-sm text-danger-text" : "text-sm text-muted"}>
            {error || (done ? successMessage : note)}
          </p>
        </form>
      </div>
    </section>
  );
}

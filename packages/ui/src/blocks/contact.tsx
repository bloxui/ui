"use client";

import * as React from "react";
import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { Card, CardContent } from "../components/card";
import { Field } from "../components/field";
import { Input } from "../components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/select";
import { Textarea } from "../components/textarea";
import { MailIcon, MapPinIcon, PhoneIcon } from "../lib/icons";

export interface ContactValues {
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
}

export interface ContactBlockProps {
  /** The section's id, so links like "#contact" scroll to it. */
  id?: string;
  title?: string;
  description?: string;
  /** What people can choose to write about. The first is selected. */
  topics?: string[];
  email?: string;
  phone?: string;
  address?: string;
  /** Values to start the form with, e.g. a topic and message from the page that linked here. */
  defaultValues?: Partial<ContactValues>;
  /** Called with the trimmed values. A rejected promise shows an error and keeps the message. */
  onSubmit?: (values: ContactValues) => void | Promise<void>;
  /** The title's heading level: h1 when this is the page's main heading, h2 further down a page. */
  headingLevel?: "h1" | "h2";
}

type Errors = Partial<Record<"name" | "email" | "message", string>>;

/** Checks a contact message; returns an error per field that needs fixing. */
export function validateContact(values: Pick<ContactValues, "name" | "email" | "message">): Errors {
  const errors: Errors = {};
  if (!values.name) errors.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email address.";
  if (values.message.length < 20) errors.message = "Tell us a little more, at least 20 characters.";
  return errors;
}

/** A contact page section: ways to reach you, and a validated message form with a sent state. */
export function ContactBlock({
  id = "contact",
  title = "Get in touch",
  description = "Questions about plans, a demo for your team, or help with something tricky? We usually reply within one working day.",
  topics = ["Sales", "Support", "Partnerships", "Something else"],
  email = "hello@nimbus.dev",
  phone = "+1 (555) 014-2290",
  address = "200 Market Street, San Francisco, CA",
  defaultValues = {},
  onSubmit,
  headingLevel: Heading = "h1",
}: ContactBlockProps) {
  const [errors, setErrors] = React.useState<Errors>({});
  const [topic, setTopic] = React.useState(defaultValues.topic && topics.includes(defaultValues.topic) ? defaultValues.topic : (topics[0] ?? ""));
  const [pending, setPending] = React.useState(false);
  const [sentTo, setSentTo] = React.useState("");
  const [requestError, setRequestError] = React.useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const values: ContactValues = { name: read("name"), email: read("email"), company: read("company"), topic, message: read("message") };
    const found = validateContact(values);
    setErrors(found);
    setRequestError("");
    const firstError = (["name", "email", "message"] as const).find((key) => found[key]);
    if (firstError) {
      // Take keyboard and screen reader users straight to what needs fixing.
      (form.elements.namedItem(firstError) as HTMLElement | null)?.focus();
      return;
    }
    setPending(true);
    try {
      await onSubmit?.(values);
      setSentTo(values.email);
    } catch {
      setRequestError("Your message wasn’t sent. Please try again in a moment.");
    } finally {
      setPending(false);
    }
  }

  const details = [
    { icon: <MailIcon />, label: "Email", value: email, href: `mailto:${email}` },
    { icon: <PhoneIcon />, label: "Phone", value: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` },
    { icon: <MapPinIcon />, label: "Office", value: address },
  ].filter((detail) => detail.value);

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="bg-sunken px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div className="space-y-8">
          <header className="space-y-4">
            <Heading id={`${id}-heading`} className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">{title}</Heading>
            {description ? <p className="text-lg text-pretty text-muted">{description}</p> : null}
          </header>
          <dl className="space-y-5">
            {details.map((detail) => (
              <div key={detail.label} className="flex gap-4">
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text [&_svg]:size-5">
                  {detail.icon}
                </span>
                <div>
                  <dt className="text-sm font-semibold">{detail.label}</dt>
                  <dd className="text-sm text-muted">
                    {detail.href ? (
                      <a href={detail.href} className="rounded-sm outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring">{detail.value}</a>
                    ) : (
                      detail.value
                    )}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <Card variant="raised">
          <CardContent className="p-6 sm:p-8">
            {sentTo ? (
              <div role="status" className="space-y-4 py-6 text-center">
                <h2 className="text-2xl font-semibold">Thanks, your message is on its way</h2>
                <p className="text-muted">We’ll reply to {sentTo} within one working day.</p>
                <Button variant="outline" tone="neutral" onClick={() => setSentTo("")}>Send another message</Button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="grid gap-5">
                {requestError ? <Alert tone="danger" title="Message not sent">{requestError}</Alert> : null}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Name" error={errors.name} required>
                    <Input name="name" autoComplete="name" placeholder="Ada Lovelace" defaultValue={defaultValues.name} />
                  </Field>
                  <Field label="Work email" error={errors.email} required>
                    <Input name="email" type="email" autoComplete="email" placeholder="ada@company.com" defaultValue={defaultValues.email} />
                  </Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Company (optional)">
                    <Input name="company" autoComplete="organization" placeholder="Company Inc." defaultValue={defaultValues.company} />
                  </Field>
                  <Field label="Topic">
                    <Select value={topic} onValueChange={setTopic}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {topics.map((item) => (
                          <SelectItem key={item} value={item}>{item}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <Field label="Message" error={errors.message} required>
                  <Textarea name="message" rows={5} placeholder="How can we help?" defaultValue={defaultValues.message} />
                </Field>
                <Button type="submit" size="lg" loading={pending} className="justify-self-start">Send message</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

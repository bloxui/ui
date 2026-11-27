"use client";

import * as React from "react";
import { Alert } from "../components/alert";
import { Button } from "../components/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/card";
import { Field } from "../components/field";
import { Input } from "../components/input";
import { KeyIcon } from "../lib/icons";

export interface ForgotPasswordBlockProps {
  onSubmit?: (email: string) => void | Promise<void>;
  signInHref?: string;
}

/** A focused password reset flow with email validation and a sent confirmation. */
export function ForgotPasswordBlock({ onSubmit, signInHref = "#" }: ForgotPasswordBlockProps) {
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState("");
  const [requestError, setRequestError] = React.useState("");
  const [pending, setPending] = React.useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setError("");
    setRequestError("");
    setPending(true);
    try {
      await onSubmit?.(email);
      setSent(true);
    } catch {
      setRequestError("We couldn’t send the reset link. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-sunken p-4">
      <Card variant="raised" className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand-text" aria-hidden="true"><KeyIcon className="size-6" /></div>
          <CardTitle as="h1" className="text-2xl">Forgot your password?</CardTitle>
          <CardDescription>Enter the email address linked to your account and we’ll send a reset link.</CardDescription>
        </CardHeader>
        <form onSubmit={submit} noValidate>
          <CardContent className="grid gap-4">
            {requestError ? <Alert tone="danger" title="Unable to send reset link">{requestError}</Alert> : null}
            {sent ? <Alert tone="success" title="Check your inbox">If an account exists for this email, a reset link is on its way.</Alert> : null}
            <Field label="Email address" error={error} required>
              <Input name="email" type="email" autoComplete="email" placeholder="you@example.com" />
            </Field>
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-4">
            <Button type="submit" loading={pending} fullWidth>Send reset link</Button>
            <a href={signInHref} className="text-center text-sm font-medium text-brand-text hover:underline">Back to sign in</a>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}

"use client";

import * as React from "react";
import { Button } from "../components/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/card";
import { Field } from "../components/field";
import { InputOTP } from "../components/input-otp";
import { MailIcon } from "../lib/icons";

type Message = { tone: "success" | "danger" | "neutral"; text: string };
const messageColor = { success: "text-success-text", danger: "text-danger-text", neutral: "text-muted" };

export interface OTPVerifyBlockProps {
  email?: string;
  onVerify?: (code: string) => void | Promise<void>;
  onResend?: () => void | Promise<void>;
}

/** A six-digit email verification step with paste, autofill and resend affordances. */
export function OTPVerifyBlock({ email = "ada@example.com", onVerify, onResend }: OTPVerifyBlockProps) {
  const [code, setCode] = React.useState("");
  const [message, setMessage] = React.useState<Message | null>(null);
  const [pending, setPending] = React.useState(false);

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length !== 6) return setMessage({ tone: "danger", text: "Enter all six digits to continue." });
    setPending(true);
    setMessage(null);
    try {
      await onVerify?.(code);
      setMessage({ tone: "success", text: "Code verified. You’re all set." });
    } catch {
      setMessage({ tone: "danger", text: "That code could not be verified. Try again." });
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    try {
      await onResend?.();
      setMessage({ tone: "neutral", text: "A new code has been sent." });
    } catch {
      setMessage({ tone: "danger", text: "Could not send a new code. Try again." });
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-sunken p-4">
      <Card variant="raised" className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand-text" aria-hidden="true"><MailIcon className="size-6" /></div>
          <CardTitle as="h1" className="text-2xl">Check your email</CardTitle>
          <CardDescription>We sent a six-digit verification code to <strong className="text-fg">{email}</strong>.</CardDescription>
        </CardHeader>
        <form onSubmit={verify}>
          <CardContent className="grid justify-items-center gap-4">
            <Field label="Verification code" hint="You can paste the complete code here.">
              <InputOTP length={6} value={code} onChange={setCode} aria-label="Six-digit verification code" />
            </Field>
            <p aria-live="polite" className={`min-h-5 text-center text-sm ${messageColor[message?.tone ?? "neutral"]}`}>{message?.text}</p>
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-4">
            <Button type="submit" loading={pending} fullWidth>Verify email</Button>
            <p className="text-center text-sm text-muted">Didn’t receive a code? <button type="button" onClick={() => void resend()} className="font-medium text-brand-text hover:underline">Resend code</button></p>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}

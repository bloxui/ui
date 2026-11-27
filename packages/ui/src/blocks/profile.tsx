"use client";

import type { FormEvent } from "react";
import { Avatar } from "../components/avatar";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/card";
import { Field } from "../components/field";
import { Input } from "../components/input";
import { Textarea } from "../components/textarea";

export interface ProfileBlockProps {
  name?: string;
  email?: string;
  onSave?: (data: ProfileData) => void;
  onChangePhoto?: () => void;
}

export interface ProfileData {
  name: string;
  email: string;
  role: string;
  location: string;
  bio: string;
}

/** An editable account profile with identity summary and personal information fields. */
export function ProfileBlock({ name = "Ada Lovelace", email = "ada@example.com", onSave, onChangePhoto }: ProfileBlockProps) {
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: keyof ProfileData) => String(data.get(key) ?? "").trim();
    onSave?.({ name: field("name"), email: field("email"), role: field("role"), location: field("location"), bio: field("bio") });
  }

  return (
    <main className="min-h-dvh bg-sunken px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header><h1 className="text-3xl font-bold tracking-tight">Profile</h1><p className="mt-1 text-muted">Manage your personal details and how you appear to your team.</p></header>
        <Card>
          <CardContent className="flex flex-wrap items-center gap-5 py-6">
            <Avatar name={name} size="xl" />
            <div className="min-w-48 flex-1"><h2 className="text-xl font-semibold">{name}</h2><p className="text-muted">{email}</p><div className="mt-2 flex flex-wrap gap-2"><Badge tone="brand">Workspace admin</Badge><Badge tone="success" dot>Active</Badge></div></div>
            <Button variant="outline" tone="neutral" onClick={onChangePhoto}>Change photo</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle as="h2">Personal information</CardTitle><CardDescription>Update the information connected to your account.</CardDescription></CardHeader>
          <form onSubmit={save}>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" required><Input name="name" defaultValue={name} autoComplete="name" /></Field>
              <Field label="Email address" required><Input name="email" type="email" defaultValue={email} autoComplete="email" /></Field>
              <Field label="Role"><Input name="role" defaultValue="Product designer" /></Field>
              <Field label="Location"><Input name="location" defaultValue="London, United Kingdom" autoComplete="address-level2" /></Field>
              <Field label="Bio" hint="A few words about what you do." className="sm:col-span-2"><Textarea name="bio" defaultValue="Building thoughtful tools for creative teams." rows={4} /></Field>
            </CardContent>
            <CardFooter className="justify-end gap-3 border-t border-border pt-5">
              <Button type="reset" variant="outline" tone="neutral">Cancel</Button>
              <Button type="submit">Save changes</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}

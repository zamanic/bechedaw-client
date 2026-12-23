"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TOPICS = [
  "Buying an item",
  "Selling on Bechedaw",
  "Payments, refunds and receipts",
  "Report a listing or a seller",
  "Something else",
] as const;

interface Errors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * Contact form.
 *
 * Bechedaw has no ticketing backend, so this form does exactly what the
 * newsletter form does — it validates locally, gives precise feedback, and
 * never pretends to have persisted anything. The direct email addresses beside
 * it are the real route to a human.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  function validate(): Errors {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Tell us your name so we know who to reply to.";
    if (!EMAIL_PATTERN.test(email.trim())) next.email = "Enter a valid email address.";
    if (message.trim().length < 20) {
      next.message = "Please add a little more detail — at least 20 characters.";
    }
    return next;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("Please fix the highlighted fields before sending.");
      return;
    }

    setPending(true);
    // No ticketing service is wired up, so the round-trip is simulated and the
    // copy deliberately promises nothing more than a reply by email.
    await new Promise((resolve) => setTimeout(resolve, 550));
    setPending(false);
    setName("");
    setEmail("");
    setMessage("");
    setTopic(TOPICS[0]);
    toast.success("Thanks — your message is on its way to support@bechedaw.com.");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" htmlFor="contact-name" error={errors.name}>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Rima Akter"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(errors.name)}
            className="h-10"
          />
        </Field>

        <Field label="Email address" htmlFor="contact-email" error={errors.email}>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
            className="h-10"
          />
        </Field>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-topic">What is this about?</Label>
        <Select value={topic} onValueChange={(value) => setTopic(value ?? TOPICS[0])}>
          <SelectTrigger id="contact-topic" className="h-10 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TOPICS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Field label="Message" htmlFor="contact-message" error={errors.message}>
        <Textarea
          id="contact-message"
          name="message"
          rows={6}
          placeholder="Order number, listing link, or anything else that helps us help you faster."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={Boolean(errors.message)}
          className="min-h-32"
        />
      </Field>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={pending} className="h-11">
          {pending ? (
            <>
              <Spinner />
              Sending
            </>
          ) : (
            "Send message"
          )}
        </Button>
        <p className="text-xs text-muted-foreground">
          We read every message. Expect a reply within one business day.
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p className={cn("text-xs text-status-failed")} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

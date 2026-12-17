"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, RotateCcw, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/States";

interface FieldErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setServerError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    const localErrors: FieldErrors = {};
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      localErrors.name = "Please enter your name (2–80 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || trimmedEmail.length > 120) {
      localErrors.email = "Please enter a valid email address.";
    }
    if (trimmedSubject.length < 3 || trimmedSubject.length > 140) {
      localErrors.subject = "Please provide a clear subject (3–140 characters).";
    }
    if (trimmedMessage.length < 10 || trimmedMessage.length > 2000) {
      localErrors.message = "Message must be between 10 and 2000 characters.";
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          companyWebsite,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: FieldErrors;
        message?: string;
      };

      if (!response.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setServerError(
          data.error ?? "Unable to submit your message. Please check fields."
        );
        return;
      }

      setSuccessNote(
        data.message ?? "Your message was validated by the server intake."
      );
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setServerError("Network error while contacting server intake.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successNote) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-4 p-6 sm:p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-success/30 bg-success-subtle text-success">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-semibold text-foreground">
              Intake Validated
            </h2>
            <p className="text-sm leading-6 text-muted">{successNote}</p>
          </div>
          <Button
            variant="secondary"
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setSuccessNote(null)}
          >
            Send Another Message
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Send a Message</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Honeypot field for spam protection */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="companyWebsite">Company Website</label>
            <input
              id="companyWebsite"
              name="companyWebsite"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
            />
          </div>

          {serverError && Object.keys(fieldErrors).length === 0 ? (
            <ErrorState title="Submission Notice" description={serverError} />
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Your Name"
              name="name"
              placeholder="e.g. Aarav Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldErrors.name}
              required
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              required
            />
          </div>

          <Input
            label="Subject"
            name="subject"
            placeholder="Project inquiry, collaboration, or feedback"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            error={fieldErrors.subject}
            required
          />

          <Textarea
            label="Message"
            name="message"
            placeholder="Write your message here (10–2000 characters)..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            error={fieldErrors.message}
            required
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="font-mono text-[11px] text-muted">
              Rate-limited server validation active • DB persistence in Phase 3
            </p>
            <Button
              type="submit"
              isLoading={submitting}
              rightIcon={<Send className="h-4 w-4" aria-hidden="true" />}
            >
              Validate &amp; Submit
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

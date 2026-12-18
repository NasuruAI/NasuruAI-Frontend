"use client";

/**
 * Step one of password recovery. The login page has linked here since it was
 * written; the route did not exist (docs/enterprise-readiness.md §A2).
 */

import { Alert, AlertDescription, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { ApiError } from "@/lib/api";
import { requestPasswordReset } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      // A 429 is the throttle (5/hour) and is worth saying plainly; anything
      // else is ours, not theirs.
      setError(
        err instanceof ApiError && err.status === 429
          ? "Too many reset attempts. Wait an hour and try again."
          : "We couldn't send the email just now. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      title={sent ? "Check your email" : "Reset your password"}
      lead={
        sent
          ? undefined
          : "Enter the address you signed up with and we'll send you a link to set a new password."
      }
      brandName="Nasuru"
      brandHref="/"
      footer={
        <p>
          Remembered it? <TextLink href="/login">Sign in</TextLink>
        </p>
      }
    >
      {sent ? (
        <div className="space-y-5">
          {/* Same wording whether or not the address is registered — anything
              else turns this form into a way to test which emails have accounts. */}
          <Alert variant="success">
            <AlertTitle>Link on its way</AlertTitle>
            <AlertDescription>
              If <span className="font-semibold text-ink">{email}</span> has an account, a link to
              set a new password is on its way. It expires in one hour. Check your spam folder if it
              doesn&apos;t arrive.
            </AlertDescription>
          </Alert>
          <p className="text-body-s text-muted">
            Nothing arrived?{" "}
            <button
              type="button"
              onClick={() => setSent(false)}
              className="font-semibold text-accent underline underline-offset-3"
            >
              Try a different address
            </button>
            .
          </p>
          <TextLink href="/login" standalone>
            Back to sign in
          </TextLink>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-5">
          {error && <ErrorToast title={error} />}
          <Field>
            <FieldLabel>Email address</FieldLabel>
            <Input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            Send reset link
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}

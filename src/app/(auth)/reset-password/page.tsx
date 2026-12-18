"use client";

/**
 * Step two of password recovery: the target of the emailed link.
 *
 * The 10-character minimum mirrors `PasswordResetConfirmSerializer`, and the
 * requirement is stated up front rather than only after a rejected submit —
 * the server also runs Django's validators, whose messages are surfaced
 * verbatim because they are more specific than anything generic we would write.
 */

import { Alert, AlertDescription, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { PasswordInput } from "@/components/shadcn/ui/password-input";
import { TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { ApiError } from "@/lib/api";
import { confirmPasswordReset } from "@/lib/auth/client";

const MIN_LENGTH = 10;

function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <AuthFrame
        title="This link is incomplete"
        lead="Open the link from your email exactly as it was sent, or request a new one."
        brandName="Nasuru"
        brandHref="/"
      >
        <TextLink href="/forgot-password" standalone>
          Request a new reset link
        </TextLink>
      </AuthFrame>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setFieldError("");

    if (password !== confirm) {
      setFieldError("The two passwords don't match.");
      return;
    }

    setBusy(true);
    try {
      await confirmPasswordReset(token, password);
      setDone(true);
      // Long enough to read the confirmation, short enough not to feel stuck.
      setTimeout(() => router.push("/login"), 2500);
    } catch (err) {
      if (err instanceof ApiError) {
        const specific = err.fieldErrors.new_password?.[0];
        if (specific) setFieldError(specific);
        else setError(err.message);
      } else {
        setError("We couldn't reset your password just now. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame title="Choose a new password" brandName="Nasuru" brandHref="/">
      {done ? (
        <div className="space-y-5">
          <Alert variant="success">
            <AlertTitle>Your password is updated</AlertTitle>
            <AlertDescription>Taking you to sign in…</AlertDescription>
          </Alert>
          <TextLink href="/login" standalone>
            Sign in now
          </TextLink>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-5">
          {error && <ErrorToast title={error} />}
          <Field data-invalid={Boolean(fieldError || undefined)}>
            <FieldLabel>New password</FieldLabel>
            <PasswordInput
              required
              minLength={MIN_LENGTH}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <FieldError>{fieldError || undefined}</FieldError>
            <FieldDescription>{`At least ${MIN_LENGTH} characters. Avoid your name or a common word.`}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Confirm new password</FieldLabel>
            <PasswordInput
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            Save new password
          </Button>
          <p className="text-center text-body-s text-muted">
            Link expired? <TextLink href="/forgot-password">Request a new one</TextLink>
          </p>
        </form>
      )}
    </AuthFrame>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-md px-6 py-12 text-body-s text-subtle">Loading…</main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}

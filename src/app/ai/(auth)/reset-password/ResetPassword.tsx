"use client";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  ErrorToast,
} from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { PasswordInput } from "@/components/shadcn/ui/password-input";
import { TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { ApiError } from "@/lib/api";
import { confirmPasswordReset } from "@/lib/auth/client";

export function ResetPassword() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<{ password?: string; again?: string; alert?: string }>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const problems: typeof errors = {};
    if (password.length < 10) problems.password = "Use at least 10 characters.";
    if (again !== password) problems.again = "The two passwords don't match.";
    setErrors(problems);
    if (Object.keys(problems).length) return;
    // Read at submit time, not with useSearchParams: the page stays static.
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    setBusy(true);
    try {
      await confirmPasswordReset(token, password);
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError) {
        const field = err.fieldErrors.new_password?.[0];
        setErrors(field ? { password: field } : { alert: err.message });
      } else {
        setErrors({ alert: "We couldn't reach Nasuru AI. Check your connection and try again." });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame title="Choose a new password">
      {done ? (
        <div className="space-y-5">
          <Alert variant="success">
            <AlertTitle>Password updated</AlertTitle>
            <AlertDescription>You can sign in with it now.</AlertDescription>
          </Alert>
          <TextLink href="/ai/login" standalone>
            Sign in
          </TextLink>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-5">
          {errors.alert && (
            <>
              <ErrorToast title={errors.alert} />
              <Alert variant="danger">
                <AlertTitle>{errors.alert}</AlertTitle>
                <AlertAction>
                  <TextLink href="/ai/forgot-password">Ask for a new link</TextLink>
                </AlertAction>
              </Alert>
            </>
          )}
          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel>New password</FieldLabel>
            <PasswordInput
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <FieldError>{errors.password}</FieldError>
            <FieldDescription>At least 10 characters. Not a common password.</FieldDescription>
          </Field>
          <Field data-invalid={Boolean(errors.again)}>
            <FieldLabel>Type it again</FieldLabel>
            <PasswordInput
              autoComplete="new-password"
              value={again}
              onChange={(event) => setAgain(event.target.value)}
            />
            <FieldError>{errors.again}</FieldError>
          </Field>
          <Button type="submit" className="w-full" loading={busy}>
            Save password
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}

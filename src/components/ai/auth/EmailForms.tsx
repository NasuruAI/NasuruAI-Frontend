"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { useState } from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/shadcn/ui/input-otp";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { PasswordInput } from "@/components/shadcn/ui/password-input";
import { ApiError } from "@/lib/api";
import { emailSignIn, emailSignUp, type SignedIn } from "@/lib/ai/auth";
import { TextLink } from "../TextLink";

const OFFLINE = "We couldn't reach Nasuru AI. Check your connection and try again.";

function first(errors: Record<string, string[]>, key: string): string | undefined {
  return errors[key]?.[0];
}

/**
 * Email and password. The API gives one answer for a wrong password and an
 * unknown address; so does this form. Accounts with two-factor on get a
 * second step for the authenticator code.
 */
export function EmailSignIn({ onSignedIn }: { onSignedIn: (result: SignedIn) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [needsOtp, setNeedsOtp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(code = otp) {
    setBusy(true);
    setError(null);
    try {
      onSignedIn(await emailSignIn({ email, password, ...(needsOtp && { otp: code }) }));
    } catch (err) {
      if (!(err instanceof ApiError)) {
        setError(OFFLINE);
      } else if (err.code === "mfa_required") {
        setNeedsOtp(true);
      } else {
        if (err.code === "mfa_invalid") setOtp("");
        setError(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="space-y-5"
    >
      {error && <ErrorToast title={error} />}
      {needsOtp ? (
        <>
          <p className="text-body text-muted">
            Enter the 6-digit code from your authenticator app, or a recovery code.
          </p>
          <Field>
            <FieldLabel>Authenticator code</FieldLabel>
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={setOtp}
              onComplete={(value) => void submit(value)}
              disabled={busy}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </Field>
        </>
      ) : (
        <>
          <Field>
            <FieldLabel>Email address</FieldLabel>
            <Input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>Password</FieldLabel>
            <PasswordInput
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <p className="-mt-2 text-body-s">
            <TextLink href="/ai/forgot-password">Forgotten your password?</TextLink>
          </p>
        </>
      )}
      <Button type="submit" className="w-full" loading={busy}>
        Sign in
      </Button>
    </form>
  );
}

export function EmailSignUp({ onSignedIn }: { onSignedIn: (result: SignedIn) => void }) {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "" });
  const [terms, setTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: event.target.value });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const problems: Record<string, string[]> = {};
    if (!form.first_name.trim()) problems.first_name = ["Enter your first name."];
    if (!form.email.trim()) problems.email = ["Enter your email address."];
    if (form.password.length < 10) problems.password = ["Use at least 10 characters."];
    if (!terms) problems.accept_terms = ["Tick the box to agree before we create your account."];
    setFieldErrors(problems);
    setError(null);
    if (Object.keys(problems).length) return;
    setBusy(true);
    try {
      onSignedIn(await emailSignUp({ ...form, accept_terms: true }));
    } catch (err) {
      if (!(err instanceof ApiError)) {
        setError(OFFLINE);
      } else {
        setFieldErrors(err.fieldErrors);
        if (!Object.keys(err.fieldErrors).length) setError(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      {error && <ErrorToast title={error} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={Boolean(first(fieldErrors, "first_name"))}>
          <FieldLabel>First name</FieldLabel>
          <Input autoComplete="given-name" value={form.first_name} onChange={set("first_name")} />
          <FieldError>{first(fieldErrors, "first_name")}</FieldError>
        </Field>
        <Field data-invalid={Boolean(first(fieldErrors, "last_name"))}>
          <FieldLabel>
            Last name<span className="font-normal text-muted"> (optional)</span>
          </FieldLabel>
          <Input autoComplete="family-name" value={form.last_name} onChange={set("last_name")} />
          <FieldError>{first(fieldErrors, "last_name")}</FieldError>
        </Field>
      </div>
      <Field data-invalid={Boolean(first(fieldErrors, "email"))}>
        <FieldLabel>Email address</FieldLabel>
        <Input type="email" autoComplete="email" value={form.email} onChange={set("email")} />
        <FieldError>{first(fieldErrors, "email")}</FieldError>
      </Field>
      <Field data-invalid={Boolean(first(fieldErrors, "password"))}>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput
          autoComplete="new-password"
          value={form.password}
          onChange={set("password")}
        />
        <FieldError>{first(fieldErrors, "password")}</FieldError>
        <FieldDescription>At least 10 characters. Not a common password.</FieldDescription>
      </Field>
      <div>
        <Field orientation="horizontal" className="min-h-11 items-start py-2.5">
          <Checkbox checked={terms} onCheckedChange={(checked) => setTerms(checked === true)} />
          <FieldLabel className="text-body font-normal">
            I agree to the <TextLink href="/ai/terms">terms</TextLink> and the{" "}
            <TextLink href="/ai/privacy">privacy policy</TextLink>
          </FieldLabel>
        </Field>
        {first(fieldErrors, "accept_terms") && (
          <p role="alert" className="mt-1 text-body-s text-danger">
            {first(fieldErrors, "accept_terms")}
          </p>
        )}
      </div>
      <Button type="submit" className="w-full" loading={busy}>
        Create account
      </Button>
    </form>
  );
}

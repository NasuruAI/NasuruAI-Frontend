"use client";

import { useState } from "react";
import { Controller } from "react-hook-form";
import { z } from "zod";
import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/shadcn/ui/input-otp";
import { PasswordInput } from "@/components/shadcn/ui/password-input";
import { ApiError } from "@/lib/api";
import { emailSignIn, emailSignUp, type SignedIn } from "@/lib/ai/auth";
import { applyServerErrors, rules, useZodForm } from "@/lib/forms";
import { TextLink } from "../TextLink";

const OFFLINE = "We couldn't reach Nasuru AI. Check your connection and try again.";

const signInSchema = z.object({
  email: rules.email,
  password: z.string().min(1, { error: "Enter your password." }),
  otp: z.string(),
});

/**
 * Email and password. The API gives one answer for a wrong password and an
 * unknown address; so does this form. Accounts with two-factor on get a
 * second step for the authenticator code.
 */
export function EmailSignIn({ onSignedIn }: { onSignedIn: (result: SignedIn) => void }) {
  const form = useZodForm(signInSchema, { email: "", password: "", otp: "" });
  const [needsOtp, setNeedsOtp] = useState(false);
  const [offline, setOffline] = useState(false);

  const submit = form.handleSubmit(async ({ email, password, otp }) => {
    setOffline(false);
    try {
      onSignedIn(await emailSignIn({ email, password, ...(needsOtp && { otp }) }));
    } catch (err) {
      if (!(err instanceof ApiError)) setOffline(true);
      else if (err.code === "mfa_required") setNeedsOtp(true);
      else if (err.code === "mfa_invalid") form.setValue("otp", "");
      // Anything else (a wrong password) is already a toast from the API client.
    }
  });

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      {offline && <ErrorToast title={OFFLINE} />}
      {needsOtp ? (
        <>
          <p className="text-body text-muted">
            Enter the 6-digit code from your authenticator app, or a recovery code.
          </p>
          <Controller
            control={form.control}
            name="otp"
            render={({ field }) => (
              <Field>
                <FieldLabel>Authenticator code</FieldLabel>
                <InputOTP
                  maxLength={6}
                  value={field.value}
                  onChange={field.onChange}
                  onComplete={() => void submit()}
                  disabled={form.formState.isSubmitting}
                >
                  <InputOTPGroup>
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <InputOTPSlot key={index} index={index} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </Field>
            )}
          />
        </>
      ) : (
        <>
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Email address</FieldLabel>
                <Input type="email" autoComplete="email" {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Password</FieldLabel>
                <PasswordInput autoComplete="current-password" {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <p className="-mt-2 text-body-s">
            <TextLink href="/ai/forgot-password">Forgotten your password?</TextLink>
          </p>
        </>
      )}
      <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
        Sign in
      </Button>
    </form>
  );
}

const signUpSchema = z.object({
  first_name: rules.required("Enter your first name."),
  last_name: z.string().trim(),
  email: rules.email,
  password: rules.newPassword,
  accept_terms: z.boolean().refine(Boolean, {
    error: "Tick the box to agree before we create your account.",
  }),
});

export function EmailSignUp({ onSignedIn }: { onSignedIn: (result: SignedIn) => void }) {
  const form = useZodForm(signUpSchema, {
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    accept_terms: false,
  });
  const [offline, setOffline] = useState(false);

  const submit = form.handleSubmit(async (values) => {
    setOffline(false);
    try {
      onSignedIn(await emailSignUp({ ...values, accept_terms: true }));
    } catch (err) {
      if (!(err instanceof ApiError)) setOffline(true);
      else applyServerErrors(form, err);
    }
  });

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      {offline && <ErrorToast title={OFFLINE} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="first_name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>First name</FieldLabel>
              <Input autoComplete="given-name" {...field} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="last_name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>
                Last name<span className="font-normal text-muted"> (optional)</span>
              </FieldLabel>
              <Input autoComplete="family-name" {...field} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </div>
      <Controller
        control={form.control}
        name="email"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>Email address</FieldLabel>
            <Input type="email" autoComplete="email" {...field} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="password"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>Password</FieldLabel>
            <PasswordInput autoComplete="new-password" {...field} />
            <FieldError errors={[fieldState.error]} />
            <FieldDescription>At least 10 characters. Not a common password.</FieldDescription>
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="accept_terms"
        render={({ field, fieldState }) => (
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            className="min-h-11 flex-wrap items-start py-2.5"
          >
            <Checkbox
              ref={field.ref}
              name={field.name}
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              onBlur={field.onBlur}
            />
            <FieldLabel className="text-body font-normal">
              I agree to the <TextLink href="/ai/terms">terms</TextLink> and the{" "}
              <TextLink href="/ai/privacy">privacy policy</TextLink>
            </FieldLabel>
            <FieldError className="basis-full" errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
        Create account
      </Button>
    </form>
  );
}

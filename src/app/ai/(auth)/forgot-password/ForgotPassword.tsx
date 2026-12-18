"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { z } from "zod";
import { Field, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { ApiError } from "@/lib/api";
import { requestPasswordReset } from "@/lib/auth/client";
import { rules, useZodForm } from "@/lib/forms";

const schema = z.object({ email: rules.email });

export function ForgotPassword() {
  const form = useZodForm(schema, { email: "" });
  const [sent, setSent] = useState<string | null>(null);

  const submit = form.handleSubmit(async ({ email }) => {
    try {
      // The same answer whether or not the address has an account.
      setSent((await requestPasswordReset(email)).detail);
    } catch (err) {
      form.setError("email", {
        type: "server",
        message:
          err instanceof ApiError
            ? err.message
            : "We couldn't reach Nasuru AI. Check your connection and try again.",
      });
    }
  });

  return (
    <AuthFrame
      title="Reset your password"
      lead="We'll email you a link to choose a new one."
      footer={
        <p>
          Signed up with your phone number? You don&apos;t have a password:{" "}
          <TextLink href="/ai/login">sign in with a code</TextLink>.
        </p>
      }
    >
      {sent ? (
        <div className="space-y-5">
          <Alert variant="success">
            <AlertTitle>Check your email</AlertTitle>
            <AlertDescription>
              {sent} The link works for an hour. Check your spam folder if it doesn&apos;t arrive.
            </AlertDescription>
          </Alert>
          <TextLink href="/ai/login" standalone>
            Back to sign in
          </TextLink>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-5">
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
          <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}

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
import { Controller } from "react-hook-form";
import { z } from "zod";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { PasswordInput } from "@/components/shadcn/ui/password-input";
import { TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { ApiError } from "@/lib/api";
import { confirmPasswordReset } from "@/lib/auth/client";
import { applyServerErrors, rules, useZodForm } from "@/lib/forms";

const schema = z
  .object({ password: rules.newPassword, again: z.string() })
  .refine((values) => values.again === values.password, {
    path: ["again"],
    error: "The two passwords don't match.",
  });

export function ResetPassword() {
  const form = useZodForm(schema, { password: "", again: "" });
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = form.handleSubmit(async ({ password }) => {
    setAlertMessage(null);
    // Read at submit time, not with useSearchParams: the page stays static.
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    try {
      await confirmPasswordReset(token, password);
      setDone(true);
    } catch (err) {
      if (!(err instanceof ApiError)) {
        setAlertMessage("We couldn't reach Nasuru AI. Check your connection and try again.");
      } else if (!applyServerErrors(form, err, { new_password: "password" })) {
        setAlertMessage(err.message);
      }
    }
  });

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
          {alertMessage && (
            <>
              <ErrorToast title={alertMessage} />
              <Alert variant="danger">
                <AlertTitle>{alertMessage}</AlertTitle>
                <AlertAction>
                  <TextLink href="/ai/forgot-password">Ask for a new link</TextLink>
                </AlertAction>
              </Alert>
            </>
          )}
          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>New password</FieldLabel>
                <PasswordInput autoComplete="new-password" {...field} />
                <FieldError errors={[fieldState.error]} />
                <FieldDescription>At least 10 characters. Not a common password.</FieldDescription>
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="again"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Type it again</FieldLabel>
                <PasswordInput autoComplete="new-password" {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
            Save password
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}

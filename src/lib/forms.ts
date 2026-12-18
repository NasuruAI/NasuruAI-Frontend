/**
 * Forms: react-hook-form for state, zod for the rules, shadcn Field for the
 * markup. The pattern, everywhere:
 *
 *     const form = useZodForm(schema, { email: "" });
 *     <form noValidate onSubmit={form.handleSubmit(save)}>
 *       <Controller control={form.control} name="email" render={({ field, fieldState }) => (
 *         <Field data-invalid={fieldState.invalid}>
 *           <FieldLabel>Email address</FieldLabel>
 *           <Input {...field} />
 *           <FieldError errors={[fieldState.error]} />
 *         </Field>
 *       )} />
 *
 * Field wires the label, the error's id and aria-invalid onto the control, so
 * the Controller only passes value and handlers. Errors the API returns per
 * field (`{"email": ["Already registered."]}`) land on the same inputs through
 * `applyServerErrors`; anything else is already a toast (lib/api.ts).
 */

import { zodResolver } from "@hookform/resolvers/zod";
import {
  type DefaultValues,
  type FieldValues,
  type Path,
  type UseFormGetValues,
  type UseFormSetError,
  useForm,
} from "react-hook-form";
import { z } from "zod";
import { ApiError } from "@/lib/api";

/** A react-hook-form bound to a zod schema. Validates on blur, then on change. */
export function useZodForm<Input extends FieldValues, Output extends FieldValues>(
  schema: z.ZodType<Output, Input>,
  defaultValues: DefaultValues<Input>,
) {
  return useForm<Input, unknown, Output>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onTouched",
  });
}

/**
 * Puts the API's per-field messages on the matching fields. Returns true when
 * at least one landed, so the caller knows the error is already shown.
 * `aliases` maps an API key to a form field when the names differ.
 */
export function applyServerErrors<Values extends FieldValues>(
  form: { getValues: UseFormGetValues<Values>; setError: UseFormSetError<Values> },
  error: unknown,
  aliases: Partial<Record<string, Path<Values>>> = {},
): boolean {
  if (!(error instanceof ApiError)) return false;
  const known = new Set(Object.keys(form.getValues()));
  let shown = false;
  let focused = false;
  for (const [key, messages] of Object.entries(error.fieldErrors)) {
    const name = (aliases[key] ?? key) as Path<Values>;
    if (!known.has(name) || !messages[0]) continue;
    form.setError(name, { type: "server", message: messages[0] }, { shouldFocus: !focused });
    focused = true;
    shown = true;
  }
  return shown;
}

/** Shared rules, worded the way the rest of the product speaks. */
export const rules = {
  required: (message: string) => z.string().trim().min(1, { error: message }),
  email: z
    .string()
    .trim()
    .min(1, { error: "Enter your email address." })
    .pipe(z.email({ error: "Enter an email address like name@example.com." })),
  /** The backend's minimum; it also rejects common passwords. */
  newPassword: z.string().min(10, { error: "Use at least 10 characters." }),
};

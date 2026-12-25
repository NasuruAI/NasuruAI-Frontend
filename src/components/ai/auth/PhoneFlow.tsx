"use client";

/**
 * Phone sign-up and sign-in (US-001): number, then code, then, only for a
 * number with no account yet, a name and the terms.
 *
 * The API decides new-or-returning after a correct code (`terms_required`),
 * so the same flow serves /ai/login and /ai/signup and neither page can tell
 * a stranger whether a number is registered.
 */

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { MessageCircle, Smartphone } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Controller } from "react-hook-form";
import { z } from "zod";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/shadcn/ui/input-otp";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { DIAL_CODES, phoneToE164Input } from "@/lib/ai/phone";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { useAnnouncer } from "@/components/ai/Announcer";
import { ApiError } from "@/lib/api";
import {
  type Channel,
  channelsFor,
  type CodeSent,
  displayPhone,
  formatWait,
  requestPhoneCode,
  resendAt,
  retryAt,
  type SignedIn,
  verifyPhoneCode,
} from "@/lib/ai/auth";
import { rules, useZodForm } from "@/lib/forms";
import { TextLink } from "../TextLink";
import { useNow } from "./useNow";

type Step =
  | { kind: "phone" }
  | { kind: "code"; phone: string; sent: CodeSent }
  | { kind: "details"; phone: string; sent: CodeSent; code: string };

const OFFLINE = "We couldn't reach Nasuru AI. Check your connection and try again.";

const CHANNEL_NAME: Record<Channel, string> = { sms: "SMS", whatsapp: "WhatsApp" };

function resendLabel(channel: Channel, last: Channel): string {
  if (channel === "whatsapp")
    return last === "whatsapp" ? "Send again on WhatsApp" : "Send on WhatsApp";
  return last === "sms" ? "Send a new SMS" : "Send by SMS instead";
}

const phoneSchema = z.object({
  dialCode: z.string(),
  number: rules.required("Enter your mobile number."),
});
const codeSchema = z.object({ code: z.string().length(6, { error: "Enter all 6 digits." }) });
const detailsSchema = z.object({
  first_name: rules.required("Enter your first name."),
  last_name: z.string().trim(),
  accept_terms: z.boolean().refine(Boolean, {
    error: "Tick the box to agree before we create your account.",
  }),
});
type Details = z.output<typeof detailsSchema>;

type PhoneFlowProps =
  | { onSignedIn: (result: SignedIn) => void; confirm?: never }
  | {
      onSignedIn?: never;
      /** Use the checked code another way, e.g. to add the number to the
       *  signed-in account. Refusals (`invalid_code`, `phone_taken`) show as usual. */
      confirm: (phone: string, code: string) => Promise<void>;
    };

/** A number the person already gave us, offered with one tap. */
export type SuggestedNumber = { number: string; label: string };

export function PhoneFlow({
  onSignedIn,
  confirm,
  suggested,
}: PhoneFlowProps & { suggested?: SuggestedNumber }) {
  const dialCodeId = useId();
  const { announce } = useAnnouncer();
  const [step, setStep] = useState<Step>({ kind: "phone" });
  const phoneForm = useZodForm(phoneSchema, { dialCode: "+234", number: "" });
  const codeForm = useZodForm(codeSchema, { code: "" });
  const detailsForm = useZodForm(detailsSchema, {
    first_name: "",
    last_name: "",
    accept_terms: false,
  });
  const [busy, setBusy] = useState(false);
  // Errors that belong to no field: shown as a toast.
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [blockedUntil, setBlockedUntil] = useState<number | null>(null);

  const waitUntil = step.kind === "code" ? resendAt(step.sent) : null;
  const now = useNow(blockedUntil !== null || waitUntil !== null);
  const blocked = blockedUntil !== null && now < blockedUntil;
  const canResend = waitUntil !== null && now >= waitUntil;

  // Each step moves focus to its heading, so a screen reader hears where it is.
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [step.kind]);

  async function send(channel?: Channel, chosen?: string) {
    const number =
      chosen ?? (step.kind === "phone" ? phoneToE164Input(phoneForm.getValues()) : step.phone);
    setBusy(true);
    setAlertMessage(null);
    try {
      const sent = await requestPhoneCode(number, channel);
      codeForm.reset({ code: "" });
      setStep({ kind: "code", phone: number, sent });
      announce(`Code sent by ${CHANNEL_NAME[sent.channel]}`);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setAlertMessage(OFFLINE);
      } else if (error.code === "invalid_phone") {
        phoneForm.setError("number", { type: "server", message: error.message });
      } else if (
        (error.code === "too_soon" || error.code === "whatsapp_not_yet") &&
        step.kind === "code"
      ) {
        const at = retryAt(error)?.toISOString();
        if (at)
          setStep({
            ...step,
            sent: { ...step.sent, resend_available_at: at, whatsapp_available_at: at },
          });
        setAlertMessage(error.message);
      } else {
        const at = retryAt(error);
        if (error.code === "too_many_codes" && at) setBlockedUntil(at.getTime());
        setAlertMessage(error.message);
      }
    } finally {
      setBusy(false);
    }
  }

  async function verify(value: string, details?: Details) {
    if (step.kind === "phone") return;
    setBusy(true);
    setAlertMessage(null);
    try {
      if (confirm) {
        await confirm(step.phone, value);
        return;
      }
      const result = await verifyPhoneCode({
        phone: step.phone,
        code: value,
        ...(details && {
          accept_terms: true,
          first_name: details.first_name,
          last_name: details.last_name,
        }),
      });
      onSignedIn?.(result);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setAlertMessage(OFFLINE);
      } else if (error.code === "terms_required") {
        setStep({ kind: "details", phone: step.phone, sent: step.sent, code: value });
      } else if (error.code === "invalid_code") {
        codeForm.reset({ code: "" });
        setStep({ kind: "code", phone: step.phone, sent: step.sent });
        codeForm.setError("code", { type: "server", message: error.message });
      } else {
        setAlertMessage(error.message);
      }
    } finally {
      setBusy(false);
    }
  }

  const createAccount = detailsForm.handleSubmit(async (details) => {
    if (step.kind === "details") await verify(step.code, details);
  });

  const alert = alertMessage && (
    <ErrorToast
      title={
        blocked
          ? `Too many codes. Try again in ${formatWait((blockedUntil ?? now) - now)}.`
          : alertMessage
      }
    >
      {blocked ? alertMessage : undefined}
    </ErrorToast>
  );

  if (step.kind === "phone") {
    return (
      <form noValidate onSubmit={phoneForm.handleSubmit(() => send())} className="space-y-5">
        <h2 ref={heading} tabIndex={-1} className="sr-only">
          Your phone number
        </h2>
        {alert}
        {suggested && (
          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={busy || blocked}
              onClick={() => void send(undefined, suggested.number)}
            >
              Use {suggested.label}
            </Button>
            <p className="text-center text-caption text-muted">or enter a different number</p>
          </div>
        )}
        <Controller
          control={phoneForm.control}
          name="number"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Mobile number</FieldLabel>
              <div className="flex gap-2">
                <Controller
                  control={phoneForm.control}
                  name="dialCode"
                  render={({ field: dial }) => (
                    <NativeSelect
                      {...dial}
                      id={dialCodeId}
                      aria-label="Country code"
                      wrapperClassName="w-28 shrink-0"
                      className="pr-8"
                      disabled={busy}
                    >
                      {DIAL_CODES.map((option) => (
                        <NativeSelectOption key={option.code + option.country} value={option.code}>
                          {option.country} {option.code}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  )}
                />
                <Input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="803 123 4567"
                  className="flex-1"
                  disabled={busy}
                  {...field}
                />
              </div>
              <FieldError errors={[fieldState.error]} />
              <FieldDescription>
                We&apos;ll send a 6-digit code to this number on WhatsApp.
              </FieldDescription>
            </Field>
          )}
        />
        <Button type="submit" className="w-full" loading={busy} disabled={blocked}>
          Send code
        </Button>
      </form>
    );
  }

  if (step.kind === "details") {
    return (
      <form noValidate onSubmit={createAccount} className="space-y-5">
        <div>
          <h2 ref={heading} tabIndex={-1} className="text-h3 text-ink outline-none">
            You&apos;re new here
          </h2>
          <p className="mt-1 text-body text-muted">
            {displayPhone(step.phone)} is confirmed. Tell us your name to create your account.
          </p>
        </div>
        {alert}
        <Controller
          control={detailsForm.control}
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
          control={detailsForm.control}
          name="last_name"
          render={({ field }) => (
            <Field>
              <FieldLabel>
                Last name<span className="font-normal text-muted"> (optional)</span>
              </FieldLabel>
              <Input autoComplete="family-name" {...field} />
            </Field>
          )}
        />
        <Controller
          control={detailsForm.control}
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
        <Button type="submit" className="w-full" loading={busy}>
          Create account
        </Button>
      </form>
    );
  }

  const via = step.sent.channel === "whatsapp" ? "on WhatsApp" : "by SMS";
  return (
    <form
      noValidate
      onSubmit={codeForm.handleSubmit(({ code }) => verify(code))}
      className="space-y-5"
    >
      <div>
        <h2 ref={heading} tabIndex={-1} className="text-h3 text-ink outline-none">
          Enter your code
        </h2>
        <p className="mt-1 text-body text-muted">
          We sent a 6-digit code {via} to{" "}
          <span className="font-semibold whitespace-nowrap text-ink">
            {displayPhone(step.phone)}
          </span>
          .{" "}
          <button
            type="button"
            onClick={() => {
              setAlertMessage(null);
              codeForm.clearErrors();
              setStep({ kind: "phone" });
            }}
            className="font-semibold text-accent underline underline-offset-3"
          >
            Change number
          </button>
        </p>
      </div>
      {alert}
      <Controller
        control={codeForm.control}
        name="code"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>Code</FieldLabel>
            <InputOTP
              maxLength={6}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              onComplete={(value) => void verify(value)}
              disabled={busy}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot key={index} index={index} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Button type="submit" className="w-full" loading={busy}>
        Continue
      </Button>
      <div className="rounded-r-md bg-sunken p-4 text-body-s text-muted">
        {canResend ? (
          <>
            <p className="font-semibold text-ink">Didn&apos;t get it?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {channelsFor(step.sent).map((channel, index) => {
                const Icon = channel === "whatsapp" ? MessageCircle : Smartphone;
                return (
                  <Button
                    key={channel}
                    type="button"
                    size="sm"
                    variant={index === 0 ? "outline" : "tertiary"}
                    onClick={() => void send(channel)}
                    disabled={busy || blocked}
                  >
                    <Icon aria-hidden className="size-4" />
                    {resendLabel(channel, step.sent.channel)}
                  </Button>
                );
              })}
            </div>
          </>
        ) : (
          <p>
            Didn&apos;t get it? You can ask for a new code in{" "}
            <span className="tabular-nums">{formatWait((waitUntil ?? now) - now)}</span>.
          </p>
        )}
        <p className="mt-3 text-caption">
          The code works for 10 minutes. We will never call or message you to ask for it.
        </p>
      </div>
    </form>
  );
}

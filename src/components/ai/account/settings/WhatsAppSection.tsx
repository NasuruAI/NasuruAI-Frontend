"use client";

/**
 * WhatsApp, in Settings → Notifications and Settings → Connections: the number
 * the candidate wants updates on, their consent (WhatsApp requires a recorded
 * opt-in), a test message, and a way to turn it off. Deadlines and other
 * important updates go there once it's on; the matrix decides the rest.
 *
 * The number can be saved before WhatsApp is switched on server-side
 * (``available``): messages then start with no further step, and only the
 * test button waits.
 *
 * The account's verified sign-in number is offered with one tap and saves at
 * once. Any other number is confirmed first with a code sent to it (the API
 * answers `code_required`), so updates only go to a number the person reads.
 */

import { MessageCircle } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/shadcn/ui/button";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/shadcn/ui/input-otp";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import {
  useConnectWhatsApp,
  useDisconnectWhatsApp,
  usePreferences,
  useTestWhatsApp,
  type WhatsAppState,
} from "@/lib/ai/account";
import { type CodeSent, requestPhoneCode } from "@/lib/ai/auth";
import { ApiError } from "@/lib/api";

function messageFrom(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.fieldErrors.number?.[0] ?? error.message;
  return fallback;
}

/** A number waiting for the code we sent it. */
type Pending = { number: string; sent: CodeSent };

export function WhatsAppSection({ whatsapp }: { whatsapp: WhatsAppState }) {
  const connect = useConnectWhatsApp();
  const disconnect = useDisconnectWhatsApp();
  const test = useTestWhatsApp();
  const [editing, setEditing] = useState(false);
  const [number, setNumber] = useState(whatsapp.number_display);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const ids = { number: useId(), consent: useId(), help: useId(), code: useId() };
  const accountNumber = whatsapp.account_number_display ?? "";

  const connected = whatsapp.opted_in && Boolean(whatsapp.number);
  const showForm = !connected || editing;

  function save(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    test.reset();
    if (!number.trim()) {
      setError("Enter your WhatsApp number.");
      return;
    }
    if (!consent) {
      setConsentError(true);
      return;
    }
    const value = number.trim();
    connect.mutate(
      { number: value },
      {
        onSuccess: done,
        onError: (err) => {
          if (err instanceof ApiError && err.code === "code_required") void sendCode(value);
          else setError(messageFrom(err, "That didn't save. Try again."));
        },
      },
    );
  }

  function done() {
    setEditing(false);
    setConsent(false);
    setPending(null);
    setCode("");
  }

  /** Send a code to `value`; the code step then confirms it. */
  async function sendCode(value: string) {
    setSending(true);
    setCodeError(null);
    try {
      const sent = await requestPhoneCode(value);
      setPending({ number: value, sent });
      setCode("");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "We couldn't send the code.";
      if (pending) setCodeError(message);
      else setError(message);
    } finally {
      setSending(false);
    }
  }

  function confirm(value: string) {
    if (!pending) return;
    setCodeError(null);
    connect.mutate(
      { number: pending.number, code: value },
      {
        onSuccess: done,
        onError: (err) => {
          setCode("");
          setCodeError(
            err instanceof ApiError && err.fieldErrors.code_field?.[0]
              ? err.fieldErrors.code_field[0]
              : messageFrom(err, "That didn't save. Try again."),
          );
        },
      },
    );
  }

  return (
    <section aria-labelledby={`${ids.help}-title`}>
      <h2 id={`${ids.help}-title`} className="flex items-center gap-2 text-h3 text-ink">
        <MessageCircle aria-hidden className="size-5 text-success" />
        WhatsApp
      </h2>
      <p className="mt-1 text-body-s text-muted">
        Get deadlines, document checks and application updates on WhatsApp, as well as in the app.
      </p>

      {connected && !editing && (
        <div className="mt-4 rounded-r-md border border-line p-4">
          <p className="text-body text-ink">
            Updates go to{" "}
            <span className="font-semibold tabular-nums">{whatsapp.number_display}</span>
          </p>
          {!whatsapp.available && (
            <p className="mt-1 text-body-s text-muted">
              Saved. WhatsApp messages start here as soon as we switch them on. You don&apos;t need
              to do anything else.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {whatsapp.available && (
              <Button
                type="button"
                variant="outline"
                loading={test.isPending}
                onClick={() => test.mutate()}
              >
                Send a test message
              </Button>
            )}
            <Button
              type="button"
              variant="tertiary"
              onClick={() => {
                setNumber(whatsapp.number_display);
                setEditing(true);
                test.reset();
              }}
            >
              Change number
            </Button>
            <Button
              type="button"
              variant="tertiary"
              loading={disconnect.isPending}
              onClick={() => {
                test.reset();
                disconnect.mutate(undefined, {
                  onError: (err) => setError(messageFrom(err, "That didn't save. Try again.")),
                });
              }}
            >
              Turn off WhatsApp
            </Button>
          </div>
          {test.isSuccess && (
            <p role="status" className="mt-3 text-body-s text-success">
              {test.data.detail}
            </p>
          )}
          {test.isError && (
            <p role="alert" className="mt-3 text-body-s text-danger">
              {messageFrom(test.error, "The test didn't send. Try again.")}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-body-s text-danger">
              {error}
            </p>
          )}
        </div>
      )}

      {showForm && pending && (
        <form
          noValidate
          className="mt-4 max-w-md space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (code.length === 6) confirm(code);
            else setCodeError("Enter all 6 digits.");
          }}
        >
          <p className="text-body text-ink">
            We sent a 6-digit code {pending.sent.channel === "whatsapp" ? "on WhatsApp" : "by SMS"}{" "}
            to{" "}
            <span className="font-semibold whitespace-nowrap tabular-nums">{pending.number}</span>.
            Enter it to confirm the number is yours.
          </p>
          <Field data-invalid={Boolean(codeError)}>
            <FieldLabel htmlFor={ids.code}>Code</FieldLabel>
            <InputOTP
              id={ids.code}
              maxLength={6}
              value={code}
              onChange={setCode}
              onComplete={confirm}
              disabled={connect.isPending}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot key={index} index={index} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            {codeError && <FieldError>{codeError}</FieldError>}
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={connect.isPending}>
              Confirm number
            </Button>
            <Button
              type="button"
              variant="tertiary"
              loading={sending}
              onClick={() => void sendCode(pending.number)}
            >
              Send a new code
            </Button>
            <Button
              type="button"
              variant="tertiary"
              onClick={() => {
                setPending(null);
                setCodeError(null);
              }}
            >
              Use a different number
            </Button>
          </div>
        </form>
      )}

      {showForm && !pending && (
        <form onSubmit={save} noValidate className="mt-4 max-w-md space-y-4">
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor={ids.number}>Your WhatsApp number</FieldLabel>
            <Input
              id={ids.number}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+234 801 234 5678"
              value={number}
              aria-describedby={ids.help}
              aria-invalid={Boolean(error)}
              onChange={(event) => setNumber(event.target.value)}
            />
            <FieldDescription id={ids.help}>
              The number you use on WhatsApp, with your country code. Numbers starting 0 are read as
              Nigerian. We&apos;ll send it a code to confirm it&apos;s yours.
            </FieldDescription>
            {error && <FieldError>{error}</FieldError>}
            {accountNumber && number.trim() !== accountNumber && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() => {
                  setNumber(accountNumber);
                  setError(null);
                }}
              >
                Use my sign-in number ({accountNumber})
              </Button>
            )}
          </Field>

          <Field
            orientation="horizontal"
            data-invalid={consentError}
            className="min-h-11 flex-wrap items-start py-1"
          >
            <Checkbox
              id={ids.consent}
              checked={consent}
              aria-invalid={consentError}
              onCheckedChange={(checked) => {
                setConsent(checked === true);
                setConsentError(false);
              }}
            />
            <FieldLabel htmlFor={ids.consent} className="text-body font-normal">
              Send me deadlines and important updates on WhatsApp. I can turn this off at any time.
            </FieldLabel>
            {consentError && (
              <FieldError className="basis-full">
                Tick the box to agree to WhatsApp messages.
              </FieldError>
            )}
          </Field>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={connect.isPending || sending}>
              {connected ? "Save number" : "Turn on WhatsApp updates"}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="tertiary"
                onClick={() => {
                  setEditing(false);
                  setError(null);
                  setConsentError(false);
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

/** The same section, loading its own data: for Settings → Connections. */
export function WhatsAppConnection() {
  const preferences = usePreferences();
  if (preferences.isPending) return <Skeleton className="h-40" />;
  const whatsapp = preferences.data?.whatsapp;
  if (!whatsapp) return null;
  return <WhatsAppSection key={`${whatsapp.number}:${whatsapp.opted_in}`} whatsapp={whatsapp} />;
}

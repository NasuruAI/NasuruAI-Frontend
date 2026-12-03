"use client";

import { ChevronDown } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button, Checkbox, InlineAlert, TextField, TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { ApiError } from "@/lib/api";
import { checkReferralCode, signup } from "@/lib/auth/client";
import { useSession } from "@/lib/auth/SessionProvider";
import { ACCREDITATION, isPending, REFUND, SERVICES } from "@/lib/company";
import { isPriceKnown } from "@/lib/pricing";
import { usePricing } from "@/lib/usePricing";
import type { FieldErrors } from "@/types";

/** The case for signing up, reusing the same facts as the landing page — no
 * claim lives twice with a chance to disagree with itself. Shown as the
 * right-hand panel of the auth frame on lg+. */
function Pitch({ fee, priceKnown }: { fee: string; priceKnown: boolean }) {
  const accreditationPending = isPending(ACCREDITATION.body);
  return (
    <div className="hidden max-w-xl flex-col justify-between rounded-r-lg border border-line bg-surface/70 p-8 shadow-e1 backdrop-blur-sm lg:flex">
      <div>
        <p className="text-overline text-muted uppercase">
          What {priceKnown ? fee : "the fee"} actually covers
        </p>
        <p className="mt-3 font-display text-display-l font-bold tracking-tight text-ink">
          {priceKnown ? fee : "Ask us"}
        </p>
        <p className="mt-1 text-muted">Once. Not a deposit, not a subscription, no commission.</p>

        <ol className="mt-8 divide-y divide-line">
          {SERVICES.map((service, index) => (
            <li key={service.title}>
              <details className="group py-3" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                  <span className="font-mono text-body-s font-bold text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 font-display font-bold text-ink">{service.title}</span>
                  <ChevronDown
                    aria-hidden
                    className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-2 pl-8 text-body-s leading-relaxed text-muted">{service.detail}</p>
              </details>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 space-y-3 border-t border-line pt-6">
        <p className="leading-relaxed text-muted">
          <strong className="font-semibold text-ink">
            Refundable for {REFUND.coolingOffDays} days, no reason needed.
          </strong>{" "}
          We acknowledge a request within {REFUND.acknowledgeWorkingDays} working days and decide
          within {REFUND.decideWorkingDays}. The only condition is that we have not already reviewed
          one of your documents.
        </p>
        <p className="leading-relaxed text-muted">
          You watch every document and every decision in your own tracker, not a monthly call where
          you are told it is progressing.
        </p>
        <p className="text-body-s text-subtle">
          {accreditationPending
            ? `${ACCREDITATION.credential}. Our certificate and its reference number will be published here. Ask us for it in the meantime.`
            : `${ACCREDITATION.credential}, certified by ${ACCREDITATION.body} since ${ACCREDITATION.since}.`}{" "}
          We have not found a Nigerian agent who charges less.
        </p>
      </div>
    </div>
  );
}

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useSession();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    password: "",
    referral_code: params.get("ref") ?? "",
    accept_terms: false,
    marketing_opt_in: false,
  });
  const { pricing, ready: priceReady } = usePricing();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [referrer, setReferrer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const code = form.referral_code.trim();

  // A referral code is optional and never blocks signup — a wrong one is
  // simply ignored server-side (plan §6.3). Debounced so typing a code does
  // not fire a request per keystroke.
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const result = code.length < 4 ? null : await checkReferralCode(code).catch(() => null);
      if (cancelled) return;
      setReferrer(result?.valid ? (result.referrer_first_name ?? "") : null);
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [code]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      await signup({ ...form, referral_code: code || undefined });
      await refresh();
      router.push("/checkout");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setMessage(Object.keys(err.fieldErrors).length ? "" : err.message);
      } else {
        setMessage("Something went wrong. Try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  const firstError = (key: string) => errors[key]?.[0];
  const priceKnown = priceReady && isPriceKnown(pricing);

  return (
    <AuthFrame
      title="Create your account"
      lead={
        priceKnown
          ? `Takes a minute. The ${pricing.access_fee.formatted} access fee comes after this step, and you'll see exactly what it covers before you pay.`
          : "Takes a minute. The access fee comes after this step, and you'll see exactly what it covers before you pay."
      }
      brandName="Nasuru"
      brandHref="/"
      aside={<Pitch fee={priceKnown ? pricing.access_fee.formatted : ""} priceKnown={priceKnown} />}
      footer={
        <p>
          Already have an account? <TextLink href="/login">Sign in</TextLink>
        </p>
      }
    >
      <form noValidate onSubmit={submit} className="space-y-5">
        {message && <InlineAlert tone="danger" title={message} />}

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="First name"
            required
            autoComplete="given-name"
            value={form.first_name}
            onChange={(e) => update("first_name", e.target.value)}
            error={firstError("first_name")}
          />
          <TextField
            label="Last name"
            required
            autoComplete="family-name"
            value={form.last_name}
            onChange={(e) => update("last_name", e.target.value)}
            error={firstError("last_name")}
          />
        </div>

        <TextField
          label="Email address"
          type="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          error={firstError("email")}
        />

        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="+234…"
          helper="So your counsellor can reach you."
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          error={firstError("phone")}
        />

        <TextField
          label="Password"
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          helper="At least 10 characters."
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          error={firstError("password")}
        />

        <TextField
          label="Referral code"
          optional
          value={form.referral_code}
          onChange={(e) => update("referral_code", e.target.value.toUpperCase())}
          helper={
            referrer === null
              ? "If someone shared a code with you, enter it here."
              : referrer
                ? `Referred by ${referrer}.`
                : "Code recognised."
          }
        />

        <div className="space-y-3 border-t border-line pt-5">
          <div>
            <Checkbox
              checked={form.accept_terms}
              onChange={(checked) => update("accept_terms", checked)}
              label={
                <>
                  I agree to the <TextLink href="/terms">terms of service</TextLink> and{" "}
                  <TextLink href="/privacy">privacy policy</TextLink>, including how my documents
                  are stored and processed.
                </>
              }
            />
            {firstError("accept_terms") && (
              <p role="alert" className="mt-1 text-body-s text-danger">
                {firstError("accept_terms")}
              </p>
            )}
          </div>

          <Checkbox
            checked={form.marketing_opt_in}
            onChange={(checked) => update("marketing_opt_in", checked)}
            label="Send me occasional updates about scholarships and intakes. Optional."
          />
        </div>

        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Create account
        </Button>
      </form>
    </AuthFrame>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-md px-6 py-12">Loading…</main>}>
      <SignupForm />
    </Suspense>
  );
}

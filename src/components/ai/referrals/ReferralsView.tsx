"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Badge, type BadgeVariant } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Check, Copy, Gift } from "lucide-react";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { ApiError } from "@/lib/api";
import { useReferrals, useRequestPayout } from "@/lib/ai/referrals";
import { applyServerErrors, rules, useZodForm } from "@/lib/forms";
import { PageHeader } from "../PageHeader";
import { cx } from "../cx";

import { toast } from "sonner";

const REWARD_TONE: Record<string, BadgeVariant> = {
  pending: "info",
  approved: "info",
  paid: "success",
  void: "danger",
};
const REWARD_LABEL: Record<string, string> = {
  pending: "Under review",
  approved: "Approved",
  paid: "Paid",
  void: "Void",
};

const EVENT_LABEL: Record<string, string> = {
  signup: "signed up",
  paid: "activated their account",
  offer: "received an offer",
  enrolled: "enrolled",
};

const payoutSchema = z.object({
  bank_name: rules.required("Enter your bank."),
  account_number: z
    .string()
    .trim()
    .regex(/^\d{10}$/, { error: "Enter the 10-digit account number (NUBAN)." }),
  account_name: rules.required("Enter the name on the account."),
});

function PayoutDialog({ onClose }: { onClose: () => void }) {
  const payout = useRequestPayout();
  const form = useZodForm(payoutSchema, { bank_name: "", account_number: "", account_name: "" });
  const rootError = form.formState.errors.root?.message;

  const submit = form.handleSubmit((values) =>
    payout.mutateAsync(values).then(
      () => {
        onClose();
        toast("Payout requested.");
      },
      (err: unknown) => {
        if (!applyServerErrors(form, err) && !(err instanceof ApiError)) {
          form.setError("root", { message: "We couldn't submit that request." });
        }
      },
    ),
  );

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Payout details</DialogTitle>
        </DialogHeader>
        <form id="payout" noValidate onSubmit={submit} className="space-y-4 pb-2">
          {rootError && <ErrorToast title={rootError} />}
          <Controller
            control={form.control}
            name="bank_name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Bank</FieldLabel>
                <Input autoComplete="off" {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="account_number"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Account number</FieldLabel>
                <Input inputMode="numeric" maxLength={10} {...field} />
                <FieldError errors={[fieldState.error]} />
                <FieldDescription>10 digits.</FieldDescription>
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="account_name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Account name</FieldLabel>
                <Input {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="payout" loading={payout.isPending}>
            Request payout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** /ai/referrals (plan §6.3): share a link, earn when a referral activates. */
export function ReferralsView() {
  const referrals = useReferrals();
  const [copied, setCopied] = useState(false);
  const [showPayout, setShowPayout] = useState(false);

  async function copy() {
    if (!referrals.data) return;
    try {
      await navigator.clipboard.writeText(referrals.data.summary.share_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard permission denied: the link is still right there to select.
    }
  }

  if (referrals.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading your referrals" className="space-y-3">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }
  if (referrals.isError || !referrals.data) {
    return <ErrorToast title="We couldn't load your referral details." />;
  }

  const data = referrals.data;
  const balance = Number(data.summary.available_balance);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Referrals"
        title="Refer a friend"
        lead="Share your link. You earn when someone you referred activates their account, not just when they sign up."
      />

      <section className="rounded-r-md border border-line bg-surface p-5">
        <p className="text-overline text-muted uppercase">Your link</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <code className="min-w-0 flex-1 truncate rounded-r-sm bg-sunken px-3 py-2 text-body-s">
            {data.summary.share_url}
          </code>
          <Button variant="outline" size="sm" onClick={() => void copy()}>
            {copied ? (
              <Check aria-hidden className="size-4" />
            ) : (
              <Copy aria-hidden className="size-4" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <p className="mt-2 text-caption text-subtle">
          Code: <span className="font-mono">{data.summary.code}</span>
        </p>
      </section>

      <section className="mt-6 grid grid-cols-3 gap-3">
        {[
          { label: "Signed up", value: data.summary.signups },
          { label: "Activated", value: data.summary.conversions },
          { label: "Earned", value: `₦${Number(data.summary.total_earned).toLocaleString()}` },
        ].map((stat) => (
          <div key={stat.label} className="rounded-r-md border border-line p-4">
            <p className="text-caption text-subtle">{stat.label}</p>
            <p className="mt-1 text-metric-s tabular-nums text-ink">{stat.value}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 rounded-r-md border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-body-s text-muted">Available to withdraw</p>
            <p className="text-metric text-ink">₦{balance.toLocaleString()}</p>
          </div>
          <Button onClick={() => setShowPayout(true)} disabled={balance <= 0}>
            Request payout
          </Button>
        </div>
        {balance <= 0 && (
          <p className="mt-2 text-caption text-subtle">
            Rewards become available once the referred student&apos;s payment is confirmed and the
            reward is approved.
          </p>
        )}
      </section>

      {showPayout && <PayoutDialog onClose={() => setShowPayout(false)} />}

      {data.rewards.length === 0 && data.events.length === 0 && (
        <div className="mt-8">
          <Empty>
            <EmptyMedia>
              <Gift />
            </EmptyMedia>
            <EmptyTitle>No activity yet</EmptyTitle>
            <EmptyDescription>
              Share your link above, and anyone who activates through it shows up here.
            </EmptyDescription>
          </Empty>
        </div>
      )}

      {data.rewards.length > 0 && (
        <section className="mt-8">
          <h2 className="text-h4 text-ink">Your rewards</h2>
          <ul className="mt-3 divide-y divide-line rounded-r-md border border-line">
            {data.rewards.map((reward) => (
              <li key={reward.id} className="flex items-center justify-between p-4 text-body-s">
                <div>
                  <p className="font-semibold text-ink">
                    ₦{Number(reward.amount).toLocaleString()}
                  </p>
                  <p className="text-caption text-subtle">
                    {new Date(reward.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant={REWARD_TONE[reward.status] ?? "neutral"}>
                  {REWARD_LABEL[reward.status] ?? reward.status}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.events.length > 0 && (
        <section className="mt-8">
          <h2 className="text-h4 text-ink">Activity</h2>
          <ul className={cx("mt-3 space-y-2 text-body-s text-muted")}>
            {data.events.map((event) => (
              <li key={event.id} className="flex justify-between gap-4">
                <span>
                  {event.student_name} {EVENT_LABEL[event.event_type] ?? event.event_type}
                </span>
                <span className="shrink-0 text-caption text-subtle">
                  {new Date(event.created_at).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

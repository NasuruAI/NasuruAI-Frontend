"use client";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  ErrorToast,
} from "@/components/shadcn/ui/alert";
import { Button, type ButtonProps } from "@/components/shadcn/ui/button";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Controller } from "react-hook-form";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/shadcn/ui/field";
import { Textarea } from "@/components/shadcn/ui/textarea";
import { ApiError } from "@/lib/api";
import {
  creditedSources,
  type Job,
  type ReportInput,
  salaryRange,
  useFxRate,
  useRequestPack,
} from "@/lib/ai/jobs";

import { useZodForm } from "@/lib/forms";
import { cx } from "../cx";

import { formatDate, formatForeign, formatNaira } from "../evidence/format";
import { FitScore, WhyRankPanel } from "../evidence/Trust";

const PERIOD: Record<string, string> = {
  year: "a year",
  month: "a month",
  week: "a week",
  day: "a day",
  hour: "an hour",
};

/** "via Jobicy": the credit (and link to the listing) a source's terms ask for. */
export function SourceCredit({
  job,
  className,
}: {
  job: Pick<Job, "sources">;
  className?: string;
}) {
  const credited = creditedSources(job);
  if (credited.length === 0) return null;
  return (
    <p className={cx("text-caption text-subtle", className)}>
      via{" "}
      {credited.map((source, index) => (
        <span key={source.provider}>
          {index > 0 && ", "}
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent hover:underline"
          >
            {source.name}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </span>
      ))}
    </p>
  );
}

/**
 * "₦92m–₦108m a year · €48,000–€56,000", naira first (design-system §4.3),
 * with the rate's date when asked. Without a rate, the job's own currency.
 */
export function SalaryText({
  job,
  short = true,
  showRate = false,
  className,
}: {
  job: Pick<
    Job,
    "salary_min" | "salary_max" | "salary_currency" | "salary_period" | "salary_is_estimate"
  >;
  short?: boolean;
  showRate?: boolean;
  className?: string;
}) {
  const range = salaryRange(job);
  const fx = useFxRate(range ? job.salary_currency : null);
  if (!range) return <span className={className}>Salary not given</span>;
  const period = PERIOD[job.salary_period] ?? "";
  const foreign =
    range.min === range.max
      ? formatForeign(range.min, job.salary_currency)
      : `${formatForeign(range.min, job.salary_currency)}–${formatForeign(range.max, job.salary_currency)}`;
  const rate = job.salary_currency === "NGN" ? 1 : fx.data?.rate;
  const naira =
    rate === undefined
      ? null
      : range.min === range.max
        ? formatNaira(range.min * rate, { short })
        : `${formatNaira(range.min * rate, { short })}–${formatNaira(range.max * rate, { short })}`;
  return (
    <span className={className}>
      {naira ? (
        <>
          <span className="font-semibold text-ink tabular-nums">{naira}</span>
          {period && ` ${period}`}
          {job.salary_currency !== "NGN" && (
            <span className="text-muted tabular-nums"> · {foreign}</span>
          )}
        </>
      ) : (
        <>
          <span className="font-semibold text-ink tabular-nums">{foreign}</span>
          {period && ` ${period}`}
        </>
      )}
      {job.salary_is_estimate && <span className="text-muted"> (estimate)</span>}
      {showRate && fx.data && (
        <span className="block text-caption text-subtle">
          at {formatNaira(fx.data.rate)} to 1 {job.salary_currency}, {formatDate(fx.data.on)} (
          {fx.data.source})
        </span>
      )}
    </span>
  );
}

/**
 * "Prepare answers": asks for the job's answer pack and opens it. Over the
 * free quota, says so where the person is, with the way on (web.md §14).
 */
export function PrepareButton({
  jobId,
  ...props
}: { jobId: string } & Omit<ButtonProps, "onClick" | "loading">) {
  const router = useRouter();
  const request = useRequestPack();
  const [error, setError] = useState<ApiError | null>(null);

  function prepare() {
    setError(null);
    request.mutate(jobId, {
      onSuccess: (pack) => router.push(`/ai/packs/${pack.id}`),
      onError: (err) =>
        setError(err instanceof ApiError ? err : new ApiError("That didn't work. Try again.", 0)),
    });
  }

  return (
    <div className="space-y-2">
      <Button loading={request.isPending} onClick={prepare} {...props}>
        <Sparkles aria-hidden className="size-4" />
        {props.children ?? "Prepare answers"}
      </Button>
      {error &&
        (error.status === 402 ? (
          <Alert variant="warning">
            <AlertTitle>{"You've used this month's free answer packs"}</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
            <AlertAction>
              <Link
                href="/ai/billing"
                className="font-semibold text-accent underline underline-offset-3"
              >
                See plans
              </Link>
            </AlertAction>
          </Alert>
        ) : (
          <ErrorToast title={error.message} />
        ))}
    </div>
  );
}

const reportSchema = z.object({
  details: z.string().trim().max(5000, { error: "Keep it under 5,000 characters." }),
  anonymous: z.boolean(),
  consent_to_publish: z.boolean(),
});

/** Report a job or an offer as a scam (US-205). Anonymous by default. */
export function ReportDialog({
  open,
  onClose,
  what,
  onSubmit,
  pending,
  done,
  error,
}: {
  open: boolean;
  onClose: () => void;
  what: string;
  onSubmit: (input: ReportInput) => void;
  pending: boolean;
  done: boolean;
  error: string | null;
}) {
  const form = useZodForm(reportSchema, {
    details: "",
    anonymous: true,
    consent_to_publish: false,
  });
  const formId = useId();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{done ? "Thank you" : `Report ${what}`}</DialogTitle>
          <DialogDescription>
            {done
              ? undefined
              : "Our team reviews every report. After three independent reports, a job is hidden while we check."}
          </DialogDescription>
        </DialogHeader>
        {done ? (
          <p className="text-body text-ink">
            We&apos;ve got your report. Don&apos;t pay anything or send documents to them while we
            look into it.
          </p>
        ) : (
          <form
            id={formId}
            noValidate
            onSubmit={form.handleSubmit((values) => onSubmit(values))}
            className="space-y-4"
          >
            {error && <ErrorToast title={error} />}
            <Controller
              control={form.control}
              name="details"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    What happened?<span className="font-normal text-muted"> (optional)</span>
                  </FieldLabel>
                  <Textarea rows={3} maxLength={5000} {...field} />
                  <FieldError errors={[fieldState.error]} />
                  <FieldDescription>
                    {"For example: they asked for a fee, or the email doesn't match the company."}
                  </FieldDescription>
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="anonymous"
              render={({ field }) => (
                <Field orientation="horizontal" className="min-h-11 items-start py-2.5">
                  <Checkbox
                    ref={field.ref}
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                  <FieldContent>
                    <FieldLabel className="text-body font-normal">Report anonymously</FieldLabel>
                    <FieldDescription>Staff see the report, not who sent it.</FieldDescription>
                  </FieldContent>
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="consent_to_publish"
              render={({ field }) => (
                <Field orientation="horizontal" className="min-h-11 items-start py-2.5">
                  <Checkbox
                    ref={field.ref}
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                  <FieldContent>
                    <FieldLabel className="text-body font-normal">
                      Add it to the public scam list once confirmed
                    </FieldLabel>
                    <FieldDescription>
                      {"Only the company's details are published, never yours."}
                    </FieldDescription>
                  </FieldContent>
                </Field>
              )}
            />
          </form>
        )}
        <DialogFooter>
          {done ? (
            <Button onClick={onClose}>Close</Button>
          ) : (
            <>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" form={formId} variant="destructive" loading={pending}>
                Send report
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * How the fit score was reached: the factors with their weights, and the
 * must-haves checked first. Falls back to the reasons for older responses.
 */
export function FitBreakdown({ fit }: { fit: Job["fit"] }) {
  const factors = fit.factors ?? [];
  const filters = fit.hard_filters ?? [];
  if (!factors.length && !filters.length) {
    return <FitScore score={fit.score} reasons={fit.reasons} />;
  }
  return (
    <div className="space-y-4">
      {factors.length > 0 && <FitScore score={fit.score} reasons={[]} />}
      <WhyRankPanel factors={factors} filters={filters} />
    </div>
  );
}

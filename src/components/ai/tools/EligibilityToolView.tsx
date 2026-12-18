"use client";

import Link from "next/link";
import { Alert, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { useMutation } from "@tanstack/react-query";
import { Compass } from "lucide-react";
import { Controller, useWatch } from "react-hook-form";
import { z } from "zod";
import { Field, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { ai, unwrap } from "@/lib/ai/client";
import type { EligibilityResult } from "@/lib/ai/onboarding";
import { useZodForm } from "@/lib/forms";
import { StatusPill, type StatusKind } from "../evidence/Status";
import { ToolShell } from "./ToolShell";

type EligibilityResponse = { country: string; results: EligibilityResult[] };

const COUNTRIES = [
  { value: "", label: "Choose a country" },
  { value: "DE", label: "Germany" },
  { value: "GB", label: "United Kingdom" },
  { value: "CA", label: "Canada" },
  { value: "IE", label: "Ireland" },
  { value: "NL", label: "Netherlands" },
  { value: "CH", label: "Switzerland" },
  { value: "US", label: "United States" },
];
const EDUCATION = [
  { value: "", label: "Not sure" },
  { value: "secondary", label: "Secondary school" },
  { value: "vocational", label: "Vocational qualification" },
  { value: "diploma", label: "Diploma / OND / HND" },
  { value: "bachelor", label: "Bachelor's degree" },
  { value: "master", label: "Master's degree" },
  { value: "doctorate", label: "Doctorate (PhD)" },
];
const ENGLISH = [
  { value: "", label: "Not sure" },
  { value: "A2", label: "Basic (A2)" },
  { value: "B1", label: "Intermediate (B1)" },
  { value: "B2", label: "Upper intermediate (B2, IELTS ~5.5–6.0)" },
  { value: "C1", label: "Advanced (C1, IELTS ~7.0)" },
  { value: "C2", label: "Fluent (C2)" },
  { value: "native", label: "Native" },
];
const SAVINGS = [
  { value: "", label: "Prefer not to say" },
  { value: "under_1m", label: "Under ₦1m" },
  { value: "1m_5m", label: "₦1m–₦5m" },
  { value: "5m_15m", label: "₦5m–₦15m" },
  { value: "15m_40m", label: "₦15m–₦40m" },
  { value: "over_40m", label: "Over ₦40m" },
];

function topLine(result: EligibilityResult): string {
  if (result.gaps[0]) return result.gaps[0].text;
  const reasons = Array.isArray(result.reasons) ? (result.reasons as unknown[]) : [];
  if (typeof reasons[0] === "string") return reasons[0];
  return result.status === "eligible"
    ? "You meet every requirement we check."
    : "See the full plan for the details.";
}

function useEligibilityTool() {
  return useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      unwrap(
        ai.POST("/api/ai/v1/tools/eligibility/", { body: body as never }),
      ) as unknown as Promise<EligibilityResponse>,
  });
}

/** A blank answer is fine; a typed one must be a whole number in range. */
const count = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine(
      (raw) =>
        raw === "" || (Number.isInteger(Number(raw)) && Number(raw) >= min && Number(raw) <= max),
      {
        error: `Enter a whole number from ${min} to ${max}.`,
      },
    );

const eligibilitySchema = z.object({
  country: z.string().min(1, { error: "Choose where you want to go." }),
  age: count(16, 100),
  education: z.string(),
  work_years: count(0, 50),
  english: z.string(),
  savings_band: z.string(),
  dependants: count(0, 20),
});
type EligibilityValues = z.infer<typeof eligibilitySchema>;
type NumberKey = "age" | "work_years" | "dependants";
type SelectKey = "country" | "education" | "english" | "savings_band";

const BLANK: EligibilityValues = {
  country: "",
  age: "",
  education: "",
  work_years: "",
  english: "",
  savings_band: "",
  dependants: "",
};

export function EligibilityToolView() {
  const check = useEligibilityTool();
  const answers = useZodForm(eligibilitySchema, BLANK);
  const v = useWatch({ control: answers.control });
  const answered = Object.values(v).filter(Boolean).length;

  const submit = answers.handleSubmit((values) => {
    const body: Record<string, unknown> = { country: values.country };
    if (values.age) body.age = Number(values.age);
    if (values.education) body.education = values.education;
    if (values.work_years) body.work_years = Number(values.work_years);
    if (values.english) body.english = values.english;
    if (values.savings_band) body.savings_band = values.savings_band;
    if (values.dependants) body.dependants = Number(values.dependants);
    check.mutate(body);
  });

  const select = (name: SelectKey, label: string, options: { value: string; label: string }[]) => (
    <Controller
      control={answers.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>{label}</FieldLabel>
          <NativeSelect {...field}>
            {options.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );

  const number = (name: NumberKey, label: string, min: number, max: number) => (
    <Controller
      control={answers.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>{label}</FieldLabel>
          <Input type="number" inputMode="numeric" min={min} max={max} {...field} />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );

  const results = check.data?.results ?? [];

  const form = (
    <form
      noValidate
      onSubmit={submit}
      className="space-y-5 rounded-r-md border border-line bg-surface p-5"
    >
      <p className="text-body-s text-muted">{answered} of 7 answered</p>
      {select("country", "Where do you want to go?", COUNTRIES)}
      {number("age", "Your age", 16, 100)}
      {select("education", "Highest education", EDUCATION)}
      {number("work_years", "Years of skilled work experience", 0, 50)}
      {select("english", "English level", ENGLISH)}
      {select("savings_band", "Savings available", SAVINGS)}
      {number("dependants", "Dependants travelling with you", 0, 20)}
      <Button type="submit" loading={check.isPending} disabled={!v.country} className="w-full">
        Check my routes
      </Button>
    </form>
  );

  const resultPanel = (
    <div className="space-y-3">
      {check.isPending ? (
        <div aria-busy="true" aria-label="Checking your routes" className="space-y-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : check.isError ? (
        <ErrorToast title="We couldn't check that">Choose a destination and try again.</ErrorToast>
      ) : check.isSuccess ? (
        results.length > 0 ? (
          <>
            <p className="text-body-s text-muted">
              The honest answer first — blocked routes are shown before the rest.
            </p>
            {results.map((result) => (
              <div
                key={result.route.code}
                className="rounded-r-md border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-semibold text-ink">{result.route.name}</h3>
                  <StatusPill status={result.status as StatusKind} />
                </div>
                <p className="mt-2 text-body-s text-ink">{topLine(result)}</p>
                {result.route.typical_months_to_arrival != null && (
                  <p className="mt-1 text-caption text-muted tabular-nums">
                    about {result.route.typical_months_to_arrival} months
                  </p>
                )}
              </div>
            ))}
            <div className="rounded-r-md border border-info-line bg-info-bg p-4">
              <p className="text-body-s text-ink">
                Want all seven countries compared side by side, with costs and the exact rules?
              </p>
              <Button asChild variant="outline" size="sm" className="mt-2">
                <Link href="/ai/signup">See my full plan — free</Link>
              </Button>
            </div>
          </>
        ) : (
          <Alert>
            <AlertTitle>No routes to show for that country yet</AlertTitle>
          </Alert>
        )
      ) : (
        <div className="rounded-r-md border border-line bg-surface p-5 py-8 text-center">
          <Compass aria-hidden className="mx-auto size-8 text-subtle" />
          <p className="mt-3 text-body text-muted">
            Answer what you can and we&apos;ll show which legal routes you qualify for — with the
            honest answer first.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <ToolShell
      title="Am I eligible to move abroad?"
      blurb="Check which legal routes you qualify for in under two minutes — free, no account. Every result shows the rule behind it."
      form={form}
      result={resultPanel}
    />
  );
}

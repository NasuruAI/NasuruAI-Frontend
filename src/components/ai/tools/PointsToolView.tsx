"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { useMutation } from "@tanstack/react-query";
import { Calculator } from "lucide-react";
import { Controller } from "react-hook-form";
import { z } from "zod";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { Switch } from "@/components/shadcn/ui/switch";
import { ai, unwrap } from "@/lib/ai/client";
import type { PointsResult } from "@/lib/ai/routes";
import { buildInputs, type PointsTool, type ToolField } from "@/lib/ai/tools";
import { useZodForm } from "@/lib/forms";
import { PointsBreakdown } from "../evidence/Money";
import { ToolShell } from "./ToolShell";

const CLB_OPTIONS = [
  { value: "", label: "Not sure" },
  { value: "4", label: "CLB 4 (basic)" },
  { value: "5", label: "CLB 5" },
  { value: "6", label: "CLB 6" },
  { value: "7", label: "CLB 7 (IELTS ~6.0)" },
  { value: "8", label: "CLB 8" },
  { value: "9", label: "CLB 9 (IELTS ~7.0+)" },
  { value: "10", label: "CLB 10" },
];

function usePointsTool(scheme: string) {
  return useMutation({
    mutationFn: (inputs: Record<string, unknown>) =>
      unwrap(
        ai.POST("/api/ai/v1/tools/points/{scheme}/", {
          params: { path: { scheme } },
          body: { inputs },
        }),
      ) as unknown as Promise<PointsResult>,
  });
}

function thresholdOf(result: PointsResult): { points: number; label: string } | undefined {
  const reference = result.reference as { value?: unknown } | null | undefined;
  if (reference && Number.isFinite(Number(reference.value))) {
    return { points: Number(reference.value), label: "the latest draw" };
  }
  if (result.threshold !== null && result.threshold !== undefined) {
    return { points: result.threshold, label: "the pass mark" };
  }
  return undefined;
}

/**
 * Every answer is optional (the score uses what it's given), but a number
 * given must sit inside the field's range.
 */
function schemaFor(fields: ToolField[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of fields) {
    if (field.type === "switch") {
      shape[field.key] = z.boolean();
    } else if (field.type === "number") {
      const { min, max } = field;
      shape[field.key] = z
        .string()
        .trim()
        .refine((raw) => raw === "" || Number.isFinite(Number(raw)), { error: "Enter a number." })
        .refine((raw) => raw === "" || min === undefined || Number(raw) >= min, {
          error: `Enter ${min} or more.`,
        })
        .refine((raw) => raw === "" || max === undefined || Number(raw) <= max, {
          error: `Enter ${max} or less.`,
        });
    } else {
      shape[field.key] = z.string();
    }
  }
  return z.object(shape);
}

const blank = (fields: ToolField[]) =>
  Object.fromEntries(fields.map((field) => [field.key, field.type === "switch" ? false : ""]));

export function PointsToolView({ tool }: { tool: PointsTool }) {
  const points = usePointsTool(tool.scheme);
  const answers = useZodForm(schemaFor(tool.fields), blank(tool.fields));
  const submit = answers.handleSubmit((values) =>
    points.mutate(buildInputs(tool.fields, values as Record<string, string | boolean>)),
  );

  const result = points.data;

  const form = (
    <form
      noValidate
      onSubmit={submit}
      className="space-y-5 rounded-r-md border border-line bg-surface p-5"
    >
      {tool.fields.map((field) => (
        <Controller
          key={field.key}
          control={answers.control}
          name={field.key}
          render={({ field: control, fieldState }) => {
            if (field.type === "switch") {
              return (
                <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
                  <FieldContent>
                    <FieldLabel className="text-body font-normal">{field.label}</FieldLabel>
                    <FieldDescription>{field.help}</FieldDescription>
                  </FieldContent>
                  <Switch
                    ref={control.ref}
                    checked={Boolean(control.value)}
                    onCheckedChange={control.onChange}
                  />
                </Field>
              );
            }
            const value = typeof control.value === "string" ? control.value : "";
            if (field.type === "number") {
              return (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{field.label}</FieldLabel>
                  <Input
                    ref={control.ref}
                    name={control.name}
                    type="number"
                    inputMode="numeric"
                    min={field.min}
                    max={field.max}
                    value={value}
                    onChange={control.onChange}
                    onBlur={control.onBlur}
                  />
                  <FieldError errors={[fieldState.error]} />
                  {field.help ? <FieldDescription>{field.help}</FieldDescription> : null}
                </Field>
              );
            }
            const options = field.type === "clb" ? CLB_OPTIONS : field.options;
            return (
              <Field>
                <FieldLabel>{field.label}</FieldLabel>
                <NativeSelect
                  ref={control.ref}
                  name={control.name}
                  value={value}
                  onChange={control.onChange}
                  onBlur={control.onBlur}
                >
                  {options.map((option) => (
                    <NativeSelectOption key={option.value} value={option.value}>
                      {option.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                {field.help ? <FieldDescription>{field.help}</FieldDescription> : null}
              </Field>
            );
          }}
        />
      ))}
      <Button type="submit" loading={points.isPending} className="w-full">
        Calculate my score
      </Button>
    </form>
  );

  const resultPanel = (
    <div className="rounded-r-md border border-line bg-surface p-5">
      {points.isPending ? (
        <div aria-busy="true" aria-label="Working out your score">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="mt-4 h-40" />
        </div>
      ) : points.isError ? (
        <ErrorToast title="We couldn't work that out">Check your answers and try again.</ErrorToast>
      ) : result ? (
        <PointsBreakdown
          scheme={tool.title}
          factors={result.lines.map((line) => ({
            label: line.factor,
            points: line.points,
            max: line.maximum ?? undefined,
            from: line.basis || undefined,
          }))}
          threshold={thresholdOf(result)}
          whatIfs={result.what_ifs.map((option) => ({ label: option.change, delta: option.gain }))}
          source={{ name: result.source_name, url: result.source_url, stale: result.is_stale }}
        />
      ) : (
        <div className="py-8 text-center">
          <Calculator aria-hidden className="mx-auto size-8 text-subtle" />
          <p className="mt-3 text-body text-muted">
            Fill in what you know and press calculate. Every figure shows where it comes from.
          </p>
        </div>
      )}
    </div>
  );

  return <ToolShell title={tool.title} blurb={tool.blurb} form={form} result={resultPanel} />;
}

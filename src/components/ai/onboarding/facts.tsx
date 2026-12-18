"use client";

/**
 * Profile facts as people read them, and one editor for every kind
 * (apps/candidates/schemas.py). Editing keeps fields the form doesn't show,
 * such as a role's duties and skills read from the CV.
 */

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { useState } from "react";
import { Controller, useWatch } from "react-hook-form";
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
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { ApiError } from "@/lib/api";
import { countries } from "@/lib/ai/countries";
import { type FactKind, type ProfileFact, useAddFact, useFactAction } from "@/lib/ai/onboarding";
import { applyServerErrors, useZodForm } from "@/lib/forms";

type Data = Record<string, unknown>;

export const KIND_LABEL: Record<FactKind, string> = {
  work: "Work",
  education: "Education",
  certification: "Certification",
  test_score: "Test score",
  language: "Language",
  skill: "Skill",
};

const LEVELS: Record<string, string> = {
  secondary: "Secondary school",
  vocational: "Vocational",
  diploma: "Diploma (OND, HND)",
  bachelor: "Bachelor's degree",
  master: "Master's degree",
  doctorate: "Doctorate",
  other: "Other",
};

const LANGUAGE_LEVELS: Record<string, string> = {
  native: "Native",
  C2: "C2",
  C1: "C1",
  B2: "B2",
  B1: "B1",
  A2: "A2",
  A1: "A1",
};

const TESTS = [
  "IELTS",
  "IELTS_UKVI",
  "TOEFL",
  "PTE",
  "DUOLINGO",
  "CELPIP",
  "TEF",
  "TCF",
  "GOETHE",
  "TELC",
  "TESTDAF",
  "OTHER",
];

/** "Mar 2022" from "2022-03"; "2022" stays as it is. */
export function partialDate(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  const [year, month] = value.split("-");
  if (!month) return year;
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
}

function span(data: Data, endKey = "end"): string | undefined {
  const start = partialDate(data.start);
  const end = data.current ? "now" : partialDate(data[endKey]);
  if (!start && !end) return undefined;
  return [start ?? "?", end ?? "?"].join(" – ");
}

const str = (value: unknown) => (typeof value === "string" && value ? value : undefined);

/** Title, subtitle and detail lines for a fact card. */
export function factView(fact: Pick<ProfileFact, "kind" | "data">): {
  title: string;
  subtitle?: string;
  detail?: string;
} {
  const data = (fact.data ?? {}) as Data;
  switch (fact.kind) {
    case "work":
      return {
        title: `${str(data.title) ?? "Role"}, ${str(data.employer) ?? "employer unknown"}`,
        subtitle: [span(data), str(data.city)].filter(Boolean).join(" · ") || undefined,
        detail: Array.isArray(data.duties) ? data.duties.slice(0, 2).join(" ") : undefined,
      };
    case "education":
      return {
        title: str(data.qualification) ?? "Qualification",
        subtitle: [str(data.institution), span(data)].filter(Boolean).join(" · ") || undefined,
        detail: str(data.grade) ? `Grade: ${data.grade}` : undefined,
      };
    case "certification":
      return {
        title: str(data.name) ?? "Certification",
        subtitle:
          [str(data.issuer), partialDate(data.issued)].filter(Boolean).join(" · ") || undefined,
        detail: data.expires ? `Expires ${partialDate(data.expires)}` : undefined,
      };
    case "test_score": {
      const components = Array.isArray(data.components)
        ? (data.components as { name: string; score: string }[])
            .map((part) => `${part.name} ${part.score}`)
            .join(", ")
        : "";
      return {
        title: `${String(data.test ?? "Test").replace("_", " ")} ${str(data.overall) ?? ""}`.trim(),
        subtitle: partialDate(data.taken) ? `Taken ${partialDate(data.taken)}` : undefined,
        detail: components || undefined,
      };
    }
    case "language":
      return {
        title: str(data.language) ?? "Language",
        subtitle: LANGUAGE_LEVELS[String(data.level)] ?? str(data.level),
      };
    default:
      return { title: str(data.name) ?? "Skill" };
  }
}

type Field =
  | { key: string; label: string; kind: "text" | "month"; required?: boolean; helper?: string }
  | {
      key: string;
      label: string;
      kind: "select";
      options: { value: string; label: string }[];
      required?: boolean;
    }
  | { key: string; label: string; kind: "country" }
  | { key: string; label: string; kind: "check" };

const FIELDS: Record<FactKind, Field[]> = {
  work: [
    { key: "title", label: "Job title", kind: "text", required: true },
    { key: "employer", label: "Employer", kind: "text", required: true },
    { key: "city", label: "City", kind: "text" },
    { key: "country", label: "Country", kind: "country" },
    { key: "start", label: "Started", kind: "month" },
    { key: "current", label: "I still work here", kind: "check" },
    { key: "end", label: "Finished", kind: "month" },
  ],
  education: [
    {
      key: "qualification",
      label: "Qualification",
      kind: "text",
      required: true,
      helper: "As written on the certificate, e.g. B.Sc. Statistics",
    },
    {
      key: "level",
      label: "Level",
      kind: "select",
      required: true,
      options: Object.entries(LEVELS).map(([value, label]) => ({ value, label })),
    },
    { key: "field", label: "Subject", kind: "text" },
    { key: "institution", label: "School or university", kind: "text", required: true },
    { key: "country", label: "Country", kind: "country" },
    { key: "start", label: "Started", kind: "month" },
    { key: "end", label: "Finished", kind: "month" },
    {
      key: "grade",
      label: "Grade",
      kind: "text",
      helper: "Exactly as written, e.g. Second Class Upper",
    },
  ],
  certification: [
    { key: "name", label: "Certification", kind: "text", required: true },
    { key: "issuer", label: "Issued by", kind: "text" },
    { key: "issued", label: "Issued", kind: "month" },
    { key: "expires", label: "Expires", kind: "month" },
  ],
  test_score: [
    {
      key: "test",
      label: "Test",
      kind: "select",
      required: true,
      options: TESTS.map((test) => ({ value: test, label: test.replace("_", " ") })),
    },
    {
      key: "overall",
      label: "Overall score",
      kind: "text",
      required: true,
      helper: "As written, e.g. 7.5",
    },
    { key: "taken", label: "Taken", kind: "month" },
  ],
  language: [
    { key: "language", label: "Language", kind: "text", required: true },
    {
      key: "level",
      label: "Level",
      kind: "select",
      required: true,
      options: Object.entries(LANGUAGE_LEVELS).map(([value, label]) => ({ value, label })),
    },
  ],
  skill: [{ key: "name", label: "Skill", kind: "text", required: true }],
};

/** Empty strings become null: the API's optional fields are nullable. */
function clean(data: Data): Data {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, value === "" ? null : value]),
  );
}

/**
 * The rules for one kind: its required fields must be filled. Every other key
 * passes through untouched, so an edit keeps what the form doesn't show.
 */
function schemaFor(kind: FactKind) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of FIELDS[kind]) {
    if (!("required" in field && field.required)) continue;
    const message = `Enter the ${field.label.toLowerCase()}.`;
    shape[field.key] = z.string({ error: message }).trim().min(1, { error: message });
  }
  return z.looseObject(shape);
}

export function FactEditor({
  open,
  onClose,
  fact,
  initialKind = "work",
}: {
  open: boolean;
  onClose: () => void;
  /** Editing this fact; adding a new one when absent. */
  fact?: ProfileFact | null;
  /** What a new entry starts as, e.g. from a section's own "Add" button. */
  initialKind?: FactKind;
}) {
  const action = useFactAction();
  const add = useAddFact();
  const [kind, setKind] = useState<FactKind>(fact?.kind ?? initialKind);
  const busy = action.isPending || add.isPending;

  async function save(data: Data) {
    const payload = clean(kind === "work" && data.current ? { ...data, end: null } : data);
    if (fact) await action.mutateAsync({ type: "edit", fact, data: payload });
    else await add.mutateAsync({ kind, data: payload });
    onClose();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {fact ? `Edit: ${KIND_LABEL[kind].toLowerCase()}` : "Add something we missed"}
          </DialogTitle>
          <DialogDescription>
            {fact ? "Saving an edit confirms it." : "What you add here is used straight away."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {!fact && (
            <Field>
              <FieldLabel>What is it?</FieldLabel>
              <NativeSelect
                value={kind}
                onChange={(event) => setKind(event.target.value as FactKind)}
              >
                {Object.entries(KIND_LABEL)
                  .map(([value, label]) => ({ value, label }))
                  .map((option) => (
                    <NativeSelectOption key={option.value} value={option.value}>
                      {option.label}
                    </NativeSelectOption>
                  ))}
              </NativeSelect>
            </Field>
          )}
          {/* Keyed by kind: a new kind starts a blank form with its own rules. */}
          <FactForm
            key={kind}
            kind={kind}
            initial={fact?.kind === kind ? ((fact.data as Data) ?? {}) : {}}
            onSave={save}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="fact-editor" loading={busy}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FactForm({
  kind,
  initial,
  onSave,
}: {
  kind: FactKind;
  initial: Data;
  onSave: (data: Data) => Promise<void>;
}) {
  const form = useZodForm(schemaFor(kind), { ...initial });
  const list = countries();
  const current = Boolean(useWatch({ control: form.control, name: "current" }));
  const rootError = form.formState.errors.root?.message;

  const submit = form.handleSubmit((data) =>
    onSave(data).catch((err: unknown) => {
      if (!applyServerErrors(form, err) && !(err instanceof ApiError)) {
        form.setError("root", { message: "That didn't save. Try again." });
      }
    }),
  );

  return (
    <form id="fact-editor" noValidate onSubmit={submit} className="space-y-4">
      {rootError && <ErrorToast title={rootError} />}
      {FIELDS[kind].map((field) => {
        if (field.key === "end" && current) return null;
        return (
          <Controller
            key={field.key}
            control={form.control}
            name={field.key}
            render={({ field: control, fieldState }) => {
              const value = str(control.value) ?? "";
              if (field.kind === "check") {
                return (
                  <Field orientation="horizontal" className="min-h-11 items-start py-2.5">
                    <Checkbox
                      ref={control.ref}
                      checked={Boolean(control.value)}
                      onCheckedChange={(checked) => control.onChange(checked === true)}
                    />
                    <FieldLabel className="text-body font-normal">{field.label}</FieldLabel>
                  </Field>
                );
              }
              if (field.kind === "country") {
                return (
                  <Field>
                    <FieldLabel>
                      {field.label}
                      <span className="font-normal text-muted"> (optional)</span>
                    </FieldLabel>
                    <NativeSelect
                      ref={control.ref}
                      name={control.name}
                      value={value}
                      onChange={control.onChange}
                      onBlur={control.onBlur}
                    >
                      {[
                        { value: "", label: "Not given" },
                        ...list.map((c) => ({ value: c.code, label: c.name })),
                      ].map((option) => (
                        <NativeSelectOption key={option.value} value={option.value}>
                          {option.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </Field>
                );
              }
              if (field.kind === "select") {
                return (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{field.label}</FieldLabel>
                    <NativeSelect
                      ref={control.ref}
                      name={control.name}
                      value={value}
                      onChange={control.onChange}
                      onBlur={control.onBlur}
                    >
                      <NativeSelectOption value="" disabled>
                        Choose
                      </NativeSelectOption>
                      {field.options.map((option) => (
                        <NativeSelectOption key={option.value} value={option.value}>
                          {option.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                );
              }
              return (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    {field.label}
                    {!field.required && <span className="font-normal text-muted"> (optional)</span>}
                  </FieldLabel>
                  <Input
                    ref={control.ref}
                    name={control.name}
                    type={field.kind === "month" ? "month" : "text"}
                    value={value}
                    onChange={control.onChange}
                    onBlur={control.onBlur}
                  />
                  <FieldError errors={[fieldState.error]} />
                  <FieldDescription>
                    {field.helper ?? (field.kind === "month" ? "Month and year" : undefined)}
                  </FieldDescription>
                </Field>
              );
            }}
          />
        );
      })}
    </form>
  );
}

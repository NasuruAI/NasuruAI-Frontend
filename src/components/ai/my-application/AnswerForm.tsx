"use client";

import { Button } from "@/components/shadcn/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";
import { Textarea } from "@/components/shadcn/ui/textarea";
import { useId, useState } from "react";
import { useAnnouncer } from "@/components/ai/Announcer";
import { ApiError } from "@/lib/api";
import { useAnswerChecklistItem } from "@/lib/ai/my-application";
import type { ChecklistItem, ChecklistQuestion } from "@/types";

type Answer = string | number | boolean;
type Answers = Record<string, Answer>;

/** How a saved answer reads back. */
export function answerText(question: ChecklistQuestion, value: Answer | undefined): string {
  if (value === undefined || value === "") return "—";
  if (question.type === "boolean") return value ? "Yes" : "No";
  return String(value);
}

/** The saved answers, read-only. */
export function AnswerSummary({ item }: { item: ChecklistItem }) {
  return (
    <dl className="divide-y divide-line rounded-r-md border border-line">
      {(item.questions ?? []).map((question) => (
        <div
          key={question.key}
          className="grid gap-1 p-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
        >
          <dt className="text-body-s text-muted">{question.label}</dt>
          <dd className="text-body-s whitespace-pre-line text-ink">
            {answerText(question, item.data?.[question.key])}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function QuestionField({
  question,
  value,
  error,
  onChange,
}: {
  question: ChecklistQuestion;
  value: Answer | undefined;
  error?: string;
  onChange: (value: Answer | undefined) => void;
}) {
  const id = useId();
  const described = [question.help && `${id}-help`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");
  const common = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": described || undefined,
    "aria-required": question.required || undefined,
  };
  const label = (
    <FieldLabel htmlFor={id}>
      {question.label}
      {!question.required && <span className="font-normal text-muted"> (optional)</span>}
    </FieldLabel>
  );

  let control: React.ReactNode;
  if (question.type === "boolean") {
    control = (
      <RadioGroup
        aria-labelledby={`${id}-label`}
        aria-describedby={described || undefined}
        value={value === undefined ? "" : value ? "yes" : "no"}
        onValueChange={(next) => onChange(next === "yes")}
        className="flex gap-6"
      >
        {(["yes", "no"] as const).map((option) => (
          <label key={option} className="flex min-h-11 items-center gap-2 text-body text-ink">
            <RadioGroupItem value={option} />
            {option === "yes" ? "Yes" : "No"}
          </label>
        ))}
      </RadioGroup>
    );
  } else if (question.type === "select") {
    control = (
      <NativeSelect
        {...common}
        value={value === undefined ? "" : String(value)}
        onChange={(event) => onChange(event.target.value || undefined)}
      >
        <NativeSelectOption value="">Choose one</NativeSelectOption>
        {question.options.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {option}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    );
  } else if (question.type === "textarea") {
    control = (
      <Textarea
        {...common}
        rows={3}
        value={value === undefined ? "" : String(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  } else {
    control = (
      <Input
        {...common}
        type={question.type === "date" ? "date" : "text"}
        inputMode={question.type === "number" ? "decimal" : undefined}
        value={value === undefined ? "" : String(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  return (
    <Field data-invalid={error ? true : undefined}>
      {question.type === "boolean" ? (
        <p id={`${id}-label`} className="text-body-s font-semibold text-ink">
          {question.label}
          {!question.required && <span className="font-normal text-muted"> (optional)</span>}
        </p>
      ) : (
        label
      )}
      {question.help && <FieldDescription id={`${id}-help`}>{question.help}</FieldDescription>}
      {control}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  );
}

/**
 * A requirement's questions, answered in the app. Answers are saved to the
 * application and the item goes to our team for review; a wrong or missing
 * answer comes back on its own question.
 */
export function AnswerForm({
  item,
  applicationId,
  onDone,
}: {
  item: ChecklistItem;
  applicationId: string;
  onDone?: () => void;
}) {
  const questions = item.questions ?? [];
  const [answers, setAnswers] = useState<Answers>(() => ({ ...(item.data ?? {}) }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const save = useAnswerChecklistItem(applicationId);
  const { announce } = useAnnouncer();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const missing: Record<string, string> = {};
    for (const question of questions) {
      const value = answers[question.key];
      if (question.required && (value === undefined || value === "")) {
        missing[question.key] = "This question needs an answer.";
      }
    }
    setErrors(missing);
    setFormError(null);
    if (Object.keys(missing).length) {
      announce("Some questions still need an answer.");
      return;
    }
    save.mutate(
      { itemId: item.id, data: answers },
      {
        onSuccess: () => {
          announce(`Answers saved for ${item.label}`);
          onDone?.();
        },
        onError: (err) => {
          if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
            setErrors(
              Object.fromEntries(
                Object.entries(err.fieldErrors).map(([key, messages]) => [key, messages[0]]),
              ),
            );
          }
          setFormError(
            err instanceof ApiError
              ? err.message
              : "Your answers didn't save. Check your connection and try again.",
          );
        },
      },
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {questions.map((question) => (
        <QuestionField
          key={question.key}
          question={question}
          value={answers[question.key]}
          error={errors[question.key]}
          onChange={(value) =>
            setAnswers((current) => {
              const next = { ...current };
              if (value === undefined) delete next[question.key];
              else next[question.key] = value;
              return next;
            })
          }
        />
      ))}
      {formError && (
        <p role="alert" className="text-body-s text-danger">
          {formError}
        </p>
      )}
      <Button type="submit" loading={save.isPending}>
        Save answers
      </Button>
    </form>
  );
}

/** A task (not a file): the student says it's done, and our team confirms. */
export function MarkTaskDone({
  item,
  applicationId,
}: {
  item: ChecklistItem;
  applicationId: string;
}) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const save = useAnswerChecklistItem(applicationId);
  const id = useId();
  return (
    <div className="space-y-3">
      <Field>
        <FieldLabel htmlFor={id}>
          Anything our team should know
          <span className="font-normal text-muted"> (optional)</span>
        </FieldLabel>
        <Textarea id={id} rows={2} value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      {error && (
        <p role="alert" className="text-body-s text-danger">
          {error}
        </p>
      )}
      <Button
        loading={save.isPending}
        onClick={() =>
          save.mutate(
            { itemId: item.id, note: note.trim() },
            {
              onError: (err) =>
                setError(err instanceof ApiError ? err.message : "That didn't save. Try again."),
            },
          )
        }
      >
        I&apos;ve done this
      </Button>
    </div>
  );
}

"use client";

/**
 * The forcing step before a requirement counts as met. Self-service means no
 * staff review, so "done" is never a silent tick: the candidate must say *how*
 * they have it — a document from their vault, or an explicit confirmation —
 * and that provenance and date are kept and shown on the card afterwards.
 */

import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Textarea } from "@/components/shadcn/ui/textarea";
import {
  Field,
  FieldContent,
  FieldCounter,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/shadcn/ui/field";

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

import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";

import type { Todo } from "@/lib/ai/plan";
import { useZodForm } from "@/lib/forms";

import { EvidencePicker } from "./EvidencePicker";

const NOTE_MAX = 300;

const confirmSchema = z
  .object({
    via: z.enum(["document", "self"]),
    documentId: z.string().nullable(),
    note: z
      .string()
      .trim()
      .max(NOTE_MAX, { error: `Keep the note to ${NOTE_MAX} characters.` }),
  })
  .refine((values) => values.via !== "document" || values.documentId, {
    path: ["documentId"],
    error: "Choose a document to attach, or switch to confirming it yourself.",
  });

export type ConfirmPayload = {
  confirmedVia: z.infer<typeof confirmSchema>["via"];
  evidenceDocumentId: string | null;
  evidenceNote: string;
};

export function ConfirmRequirementDialog({
  open,
  todo,
  onClose,
  onConfirm,
  pending = false,
}: {
  open: boolean;
  todo: Todo;
  onClose: () => void;
  onConfirm: (payload: ConfirmPayload) => void;
  pending?: boolean;
}) {
  const confirm = useZodForm(confirmSchema, { via: "document", documentId: null, note: "" });
  const via = useWatch({ control: confirm.control, name: "via" });
  const note = useWatch({ control: confirm.control, name: "note" });

  const submit = confirm.handleSubmit((values) =>
    onConfirm({
      confirmedVia: values.via,
      evidenceDocumentId: values.via === "document" ? values.documentId : null,
      evidenceNote: values.note,
    }),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm you have this</DialogTitle>
          <DialogDescription>{todo.title}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Alert>
            <AlertTitle>This is your own record</AlertTitle>
            <AlertDescription>
              Nasuru doesn&apos;t review it. Confirming says you genuinely have this — it&apos;s
              what your plan and your family&apos;s view will show.
            </AlertDescription>
          </Alert>

          <FieldSet>
            <FieldLegend variant="label">How can you back this?</FieldLegend>
            <RadioGroup
              value={via}
              onValueChange={(value) => {
                confirm.setValue("via", value === "self" ? "self" : "document");
                confirm.clearErrors("documentId");
              }}
            >
              {[
                {
                  value: "document",
                  label: "Attach a document",
                  description: "Point to a file in your vault — the strongest proof.",
                },
                {
                  value: "self",
                  label: "I confirm I have this",
                  description: "No file to hand — your explicit confirmation, kept with the date.",
                },
              ].map((option) => (
                <Field
                  key={option.value}
                  orientation="horizontal"
                  className="min-h-11 items-start py-2.5"
                >
                  <RadioGroupItem value={option.value} />
                  {option.description ? (
                    <FieldContent>
                      <FieldLabel className="text-body font-normal">{option.label}</FieldLabel>
                      <FieldDescription>{option.description}</FieldDescription>
                    </FieldContent>
                  ) : (
                    <FieldLabel className="text-body font-normal">{option.label}</FieldLabel>
                  )}
                </Field>
              ))}
            </RadioGroup>
          </FieldSet>

          {via === "document" && (
            <Controller
              control={confirm.control}
              name="documentId"
              render={({ field, fieldState }) => (
                <>
                  <EvidencePicker
                    value={field.value}
                    onChange={(id) => {
                      field.onChange(id);
                      confirm.clearErrors("documentId");
                    }}
                  />
                  {fieldState.error && (
                    <Alert variant="warning">
                      <AlertTitle>{fieldState.error.message}</AlertTitle>
                    </Alert>
                  )}
                </>
              )}
            />
          )}

          <Controller
            control={confirm.control}
            name="note"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-baseline justify-between gap-3">
                  <FieldLabel>
                    Add a note<span className="font-normal text-muted"> (optional)</span>
                  </FieldLabel>
                  <FieldCounter length={note.length} max={NOTE_MAX} />
                </div>
                <Textarea rows={2} {...field} />
                <FieldError errors={[fieldState.error]} />
                <FieldDescription>
                  e.g. &ldquo;Offer from Siemens, starts March 2027&rdquo;.
                </FieldDescription>
              </Field>
            )}
          />
        </div>
        <DialogFooter>
          <Button variant="tertiary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={pending} onClick={() => void submit()}>
            {via === "document" ? "Attach and confirm" : "Confirm I have this"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

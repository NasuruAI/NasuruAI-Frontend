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
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/shadcn/ui/field";

import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";

import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";

import type { ConfirmedVia, Todo } from "@/lib/ai/plan";

import { EvidencePicker } from "./EvidencePicker";

export type ConfirmPayload = {
  confirmedVia: Exclude<ConfirmedVia, "">;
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
  const [via, setVia] = useState<Exclude<ConfirmedVia, "">>("document");
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);

  const needsDocument = via === "document" && !documentId;

  function submit() {
    setTouched(true);
    if (needsDocument) return;
    onConfirm({
      confirmedVia: via,
      evidenceDocumentId: via === "document" ? documentId : null,
      evidenceNote: note.trim(),
    });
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
              value={via ?? ""}
              onValueChange={(value) => {
                setVia(value);
                setTouched(false);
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
            <EvidencePicker
              value={documentId}
              onChange={(id) => {
                setDocumentId(id);
                setTouched(false);
              }}
            />
          )}

          {touched && needsDocument && (
            <Alert variant="warning">
              <AlertTitle>
                Choose a document to attach, or switch to confirming it yourself.
              </AlertTitle>
            </Alert>
          )}

          <Field>
            <div className="flex items-baseline justify-between gap-3">
              <FieldLabel>
                Add a note<span className="font-normal text-muted"> (optional)</span>
              </FieldLabel>
              <FieldCounter length={note.length} max={300} />
            </div>
            <Textarea
              rows={2}
              value={note}
              onChange={(event) => setNote(event.target.value.slice(0, 300))}
            />
            <FieldDescription>
              e.g. &ldquo;Offer from Siemens, starts March 2027&rdquo;.
            </FieldDescription>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="tertiary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={pending} onClick={submit}>
            {via === "document" ? "Attach and confirm" : "Confirm I have this"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

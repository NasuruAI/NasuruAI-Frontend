"use client";

/**
 * The forcing step before a requirement counts as met. Self-service means no
 * staff review, so "done" is never a silent tick: the candidate must say *how*
 * they have it — a document from their vault, or an explicit confirmation —
 * and that provenance and date are kept and shown on the card afterwards.
 */

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import type { ConfirmedVia, Todo } from "@/lib/ai/plan";
import { Button } from "../Button";
import { RadioGroup } from "../choice";

import { TextArea } from "../fields";
import { InlineAlert } from "../feedback";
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
          <InlineAlert tone="info" title="This is your own record">
            Nasuru doesn&apos;t review it. Confirming says you genuinely have this — it&apos;s what
            your plan and your family&apos;s view will show.
          </InlineAlert>

          <RadioGroup
            legend="How can you back this?"
            value={via}
            onChange={(value) => {
              setVia(value);
              setTouched(false);
            }}
            options={[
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
            ]}
          />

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
            <InlineAlert
              tone="warning"
              title="Choose a document to attach, or switch to confirming it yourself."
            />
          )}

          <TextArea
            label="Add a note"
            optional
            rows={2}
            maxChars={300}
            value={note}
            onChange={(event) => setNote(event.target.value.slice(0, 300))}
            helper='e.g. "Offer from Siemens, starts March 2027".'
          />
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

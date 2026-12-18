"use client";

/**
 * Pick a vault document to back a requirement, or go and add one. The documents
 * are the candidate's own `CandidateDocument`s (`/api/ai/v1/me/documents/`); the
 * server checks ownership again when the choice is saved, so this is a
 * convenience, not the gate.
 */

import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/shadcn/ui/field";
import { FileText, Upload } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";
import { type CandidateDocument, DOCUMENT_KIND_LABEL, useDocuments } from "@/lib/ai/onboarding";
import { ButtonLink } from "../Button";
import { EmptyState, InlineAlert, Skeleton } from "../feedback";

function label(doc: CandidateDocument): string {
  return doc.label || DOCUMENT_KIND_LABEL[doc.kind] || doc.original_filename || "Document";
}

export function EvidencePicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (documentId: string) => void;
}) {
  const documents = useDocuments();

  if (documents.isPending) return <Skeleton className="h-28 w-full" />;
  if (documents.isError) {
    return (
      <InlineAlert tone="danger" title="We couldn't load your documents.">
        Check your connection and try again.
      </InlineAlert>
    );
  }

  const docs = documents.data ?? [];
  if (docs.length === 0) {
    return (
      <EmptyState
        icon={<FileText />}
        title="No documents yet"
        action={
          <ButtonLink
            href="/ai/documents"
            variant="secondary"
            size="sm"
            icon={<Upload aria-hidden className="size-4" />}
          >
            Add a document
          </ButtonLink>
        }
      >
        Upload the file that proves this — a degree, an offer letter, a certificate — and come back
        to attach it.
      </EmptyState>
    );
  }

  return (
    <div className="space-y-3">
      <FieldSet>
        <FieldLegend variant="label">Which document proves this?</FieldLegend>
        <RadioGroup value={value ?? ""} onValueChange={onChange}>
          {docs.map((doc) => (
            <Field key={doc.id} orientation="horizontal" className="min-h-11 items-start py-2.5">
              <RadioGroupItem value={doc.id} />
              {/* The filename is part of the name: two documents of one kind
                  ("Other document") are told apart only by it. */}
              <FieldLabel className="flex-col items-start gap-0 text-body font-normal">
                {label(doc)}
                {doc.original_filename && (
                  <span className="text-body-s text-muted">{doc.original_filename}</span>
                )}
              </FieldLabel>
            </Field>
          ))}
        </RadioGroup>
      </FieldSet>
      <ButtonLink
        href="/ai/documents"
        variant="tertiary"
        size="sm"
        icon={<Upload aria-hidden className="size-4" />}
      >
        Add another document
      </ButtonLink>
    </div>
  );
}

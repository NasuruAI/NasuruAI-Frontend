"use client";

/**
 * Pick a vault document to back a requirement, or go and add one. The documents
 * are the candidate's own `CandidateDocument`s (`/api/ai/v1/me/documents/`); the
 * server checks ownership again when the choice is saved, so this is a
 * convenience, not the gate.
 */

import { FileText, Upload } from "lucide-react";
import { type CandidateDocument, DOCUMENT_KIND_LABEL, useDocuments } from "@/lib/ai/onboarding";
import { ButtonLink } from "../Button";
import { RadioGroup } from "../choice";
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
      <RadioGroup
        legend="Which document proves this?"
        value={value}
        onChange={onChange}
        options={docs.map((doc) => ({
          value: doc.id,
          label: label(doc),
          description: doc.original_filename,
        }))}
      />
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

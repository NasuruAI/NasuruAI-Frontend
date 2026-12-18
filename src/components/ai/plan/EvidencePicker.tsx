"use client";

/**
 * Pick a vault document to back a requirement, or go and add one. The documents
 * are the candidate's own `CandidateDocument`s (`/api/ai/v1/me/documents/`); the
 * server checks ownership again when the choice is saved, so this is a
 * convenience, not the gate.
 */

import Link from "next/link";
import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/shadcn/ui/field";
import { FileText, Upload } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";
import { type CandidateDocument, DOCUMENT_KIND_LABEL, useDocuments } from "@/lib/ai/onboarding";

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
      <ErrorToast title="We couldn't load your documents.">
        Check your connection and try again.
      </ErrorToast>
    );
  }

  const docs = documents.data ?? [];
  if (docs.length === 0) {
    return (
      <Empty>
        <EmptyMedia>
          <FileText />
        </EmptyMedia>
        <EmptyTitle>No documents yet</EmptyTitle>
        <EmptyDescription>
          Upload the file that proves this — a degree, an offer letter, a certificate — and come
          back to attach it.
        </EmptyDescription>
        <EmptyContent>
          <Button asChild variant="outline" size="sm">
            <Link href="/ai/documents">
              <Upload aria-hidden className="size-4" />
              Add a document
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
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
      <Button asChild variant="tertiary" size="sm">
        <Link href="/ai/documents">
          <Upload aria-hidden className="size-4" />
          Add another document
        </Link>
      </Button>
    </div>
  );
}

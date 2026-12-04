"use client";

/**
 * The profile documents a candidate uploaded — CV, certificates, transcripts,
 * bank statements — with the status of reading each one.
 *
 * These are `CandidateDocument`s (`/api/ai/v1/me/documents/`), stored to build
 * the profile. They are a different system from the checklist document vault
 * (`StudentDocument`), and until now were stored but shown nowhere, so a
 * candidate who uploaded a CV in onboarding could not find it anywhere. This
 * surfaces them, each with its reading status and a download.
 */

import { FileText, Maximize2 } from "lucide-react";
import { useState } from "react";
import { publishToast } from "@/lib/api";
import {
  type CandidateDocument,
  DOCUMENT_KIND_LABEL,
  downloadCandidateDocument,
  useDocuments,
} from "@/lib/ai/onboarding";
import { Button } from "../Button";
import { Pill, type Tone } from "../Chip";
import { EmptyState, InlineAlert, Skeleton } from "../feedback";
import { DocumentPreviewDialog } from "./DocumentPreviewDialog";

const STATUS: Record<string, { tone: Tone; label: string }> = {
  uploaded: { tone: "info", label: "Being read" },
  extracting: { tone: "info", label: "Being read" },
  extracted: { tone: "success", label: "Read" },
  failed: { tone: "warning", label: "Couldn't read" },
  not_extracted: { tone: "neutral", label: "Stored" },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ProfileDocumentCard({ document }: { document: CandidateDocument }) {
  const [downloading, setDownloading] = useState(false);
  const [preview, setPreview] = useState(false);
  const status = STATUS[document.status ?? "uploaded"] ?? {
    tone: "neutral" as Tone,
    label: document.status ?? "",
  };
  const title = document.label || DOCUMENT_KIND_LABEL[document.kind] || "Document";
  const factsRead = document.facts_extracted ?? 0;

  async function onDownload() {
    setDownloading(true);
    try {
      await downloadCandidateDocument(document);
    } catch {
      publishToast("We couldn't open that document. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <li className="rounded-r-md border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display font-semibold text-ink">{title}</h3>
          <p className="mt-0.5 text-body-s text-muted">
            {document.original_filename} · {formatBytes(document.size_bytes)} · uploaded{" "}
            {formatDate(document.created_at)}
          </p>
        </div>
        <Pill tone={status.tone}>{status.label}</Pill>
      </div>

      {document.status === "failed" && document.extraction_error && (
        <div className="mt-3">
          <InlineAlert tone="warning" title="We couldn't read this one">
            {document.extraction_error}
          </InlineAlert>
        </div>
      )}

      {document.status === "extracted" && factsRead > 0 && (
        <p className="mt-3 text-body-s text-muted">
          {factsRead} detail{factsRead === 1 ? "" : "s"} read from this document.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 text-body-s">
        <Button
          size="sm"
          variant="secondary"
          icon={<Maximize2 aria-hidden className="size-4" />}
          aria-label={`View ${title}`}
          onClick={() => setPreview(true)}
        >
          View
        </Button>
        <Button
          size="sm"
          variant="tertiary"
          onClick={() => void onDownload()}
          disabled={downloading}
        >
          {downloading ? "Opening…" : "Download"}
        </Button>
      </div>

      <DocumentPreviewDialog
        documentId={document.id}
        title={title}
        filename={document.original_filename}
        open={preview}
        onOpenChange={setPreview}
      />
    </li>
  );
}

/** The candidate's uploaded profile documents, with reading status. */
export function ProfileDocuments() {
  const documents = useDocuments();
  const docs = documents.data ?? [];

  return (
    <section className="mb-10">
      <header className="mb-4">
        <h2 className="font-display text-h3 text-ink">Documents you uploaded</h2>
        <p className="mt-1 text-body-s text-muted">
          Your CV, certificates and other files we read to fill in your profile.
        </p>
      </header>

      {documents.isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading your documents">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : documents.isError ? (
        <InlineAlert
          tone="danger"
          title="We couldn't load your documents."
          action={
            <Button size="sm" variant="secondary" onClick={() => void documents.refetch()}>
              Try again
            </Button>
          }
        />
      ) : !docs.length ? (
        <EmptyState icon={<FileText />} title="Nothing uploaded yet">
          Documents you add during onboarding appear here.
        </EmptyState>
      ) : (
        <ul className="space-y-4" aria-label="Profile documents">
          {docs.map((document) => (
            <ProfileDocumentCard key={document.id} document={document} />
          ))}
        </ul>
      )}
    </section>
  );
}

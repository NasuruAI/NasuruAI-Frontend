"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Badge, type BadgeVariant } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { FileText, Mail, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { useDocumentFormats } from "@/lib/ai/cv";
import { type GeneratedDoc, useDocuments, useMakeDocument } from "@/lib/ai/packs";
import { useMe } from "@/lib/ai/shell";
import { PageHeader } from "../PageHeader";
import { Flag } from "../Flag";

function status(document: GeneratedDoc): { label: string; tone: BadgeVariant } {
  if (document.status === "ready") return { label: "Ready", tone: "success" };
  if (document.status === "failed") return { label: "Couldn't be made", tone: "danger" };
  return { label: "Writing…", tone: "info" };
}

function DocumentRow({ document }: { document: GeneratedDoc }) {
  const pill = status(document);
  return (
    <li>
      <Link
        href={`/ai/cv/${document.id}`}
        className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-sunken"
      >
        {document.kind === "cv" ? (
          <FileText aria-hidden className="size-4 shrink-0 text-muted" />
        ) : (
          <Mail aria-hidden className="size-4 shrink-0 text-muted" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">
            {document.job
              ? `${document.kind_label} for ${document.job_title}`
              : document.format_title}
          </span>
          <span className="block text-body-s text-muted">
            {document.country}
            {document.over_length && " · runs long"}
          </span>
        </span>
        <Badge variant={pill.tone}>{pill.label}</Badge>
      </Link>
    </li>
  );
}

/** The in-flight key for a Make, so only the variant being built shows a spinner. */
const makingKey = (country: string, local: boolean) => `${country}:${local ? "local" : "en"}`;

/**
 * One language version of a country's master CV: Open if it exists, else Make.
 * The accessible name carries the language ("Make German CV") so the two rows
 * on a Lebenslauf/Dutch card are distinguishable.
 */
function VariantRow({
  label,
  doc,
  busy,
  onMake,
}: {
  label: string;
  doc: GeneratedDoc | undefined;
  busy: boolean;
  onMake: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-body-s font-medium text-ink">{label}</span>
      {doc ? (
        <Button asChild variant="outline" size="sm">
          <Link href={`/ai/cv/${doc.id}`} aria-label={`Open ${label} CV`}>
            Open
          </Link>
        </Button>
      ) : (
        <Button
          size="sm"
          variant="outline"
          loading={busy}
          onClick={onMake}
          aria-label={`Make ${label} CV`}
        >
          <Plus aria-hidden className="size-4" />
          Make
        </Button>
      )}
    </div>
  );
}

/** /ai/cv (web.md §9): the master CV per country, and every tailored version. */
export function CvStudioView() {
  const router = useRouter();
  const me = useMe();
  const documents = useDocuments();
  const formats = useDocumentFormats();
  const make = useMakeDocument();
  const [error, setError] = useState<string | null>(null);
  const [making, setMaking] = useState<string | null>(null);

  const master =
    documents.data?.filter((document) => document.kind === "cv" && !document.job) ?? [];
  const tailored = documents.data?.filter((document) => document.job) ?? [];
  const madeCountries = new Set(master.map((document) => document.country));
  const primary = me.data?.destination;
  const countries = formats.data
    ? [...formats.data].sort((a, b) => (a.country === primary ? -1 : b.country === primary ? 1 : 0))
    : [];

  function makeMaster(country: string, inLocalLanguage = false) {
    setError(null);
    setMaking(makingKey(country, inLocalLanguage));
    make.mutate(
      { kind: "cv", country, inLocalLanguage },
      {
        // Land on the document so the build shows its animated progress, not a
        // quiet "Writing…" pill the person has to notice and click.
        onSuccess: (document) => router.push(`/ai/cv/${document.id}`),
        onSettled: () => setMaking(null),
        onError: (err) => setError(err instanceof ApiError ? err.message : "That didn't work."),
      },
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Study"
        title="CV Studio"
        lead="ATS-standard CVs built from your confirmed facts, in each destination's own format — plus every tailored version and cover letter you've made for a job. Each one is scored for Applicant Tracking System (ATS) readiness."
      />

      {error && <ErrorToast title={error} />}

      <section aria-labelledby="master-heading" className="mb-8">
        <h2 id="master-heading" className="mb-3 text-h3 text-ink">
          Master CV
        </h2>
        {formats.isPending || documents.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {countries.map((format) => {
              // A country can hold two masters: English, and (for DE/NL/CH) one
              // in the destination's own language. Pre-toggle docs have no
              // `in_local_language`, so they read as English — which is right.
              const inCountry = master.filter((document) => document.country === format.country);
              const english = inCountry.find((document) => !document.in_local_language);
              const localDoc = inCountry.find((document) => document.in_local_language);
              return (
                <li key={format.country} className="rounded-r-md border border-line bg-surface p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <Flag country={format.country} decorative={false} />
                      <span>
                        <span className="block font-semibold text-ink">{format.country_name}</span>
                        <span className="block text-body-s text-muted">{format.title}</span>
                      </span>
                    </span>
                    {/* English-only destinations keep a single, unlabelled action. */}
                    {!format.language &&
                      (english ? (
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/ai/cv/${english.id}`}>Open</Link>
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={making === makingKey(format.country, false)}
                          onClick={() => makeMaster(format.country)}
                        >
                          <Plus aria-hidden className="size-4" />
                          Make
                        </Button>
                      ))}
                  </div>
                  {format.language && (
                    <div className="mt-3 space-y-2 border-t border-line pt-3">
                      <VariantRow
                        label="English"
                        doc={english}
                        busy={making === makingKey(format.country, false)}
                        onMake={() => makeMaster(format.country, false)}
                      />
                      <VariantRow
                        label={format.language}
                        doc={localDoc}
                        busy={making === makingKey(format.country, true)}
                        onMake={() => makeMaster(format.country, true)}
                      />
                      {!localDoc && (
                        <p className="text-caption text-subtle">
                          {format.language}: summary, duties and skills translated; names, employers
                          and dates kept as they are.
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {madeCountries.size === 0 && !formats.isPending && !documents.isPending && (
          <p className="mt-2 text-body-s text-muted">
            Choose a country above to build your first master CV from your confirmed facts.
          </p>
        )}
      </section>

      <section aria-labelledby="tailored-heading">
        <h2 id="tailored-heading" className="mb-3 text-h3 text-ink">
          Tailored for a job
        </h2>
        {documents.isPending ? (
          <Skeleton className="h-20 w-full" />
        ) : !tailored.length ? (
          <Empty>
            <EmptyMedia>
              <FileText />
            </EmptyMedia>
            <EmptyTitle>Nothing tailored yet</EmptyTitle>
            <EmptyDescription>
              Choose Make a tailored CV or a cover letter from a job&apos;s answer pack.
            </EmptyDescription>
          </Empty>
        ) : (
          <ul className="divide-y divide-line rounded-r-md border border-line bg-surface">
            {tailored.map((document) => (
              <DocumentRow key={document.id} document={document} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

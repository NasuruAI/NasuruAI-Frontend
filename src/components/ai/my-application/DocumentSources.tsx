"use client";

import { Button } from "@/components/shadcn/ui/button";
import { FileCheck2, Loader2, PenLine, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAnnouncer } from "@/components/ai/Announcer";
import { ApiError } from "@/lib/api";
import {
  type SourceDocument,
  useAttachSource,
  useBuildForItem,
  useItemSources,
} from "@/lib/ai/my-application";
import type { ChecklistItem } from "@/types";

const COUNTRY: Record<string, string> = {
  DE: "German",
  GB: "UK",
  IE: "Irish",
  US: "US",
  CA: "Canadian",
  NL: "Dutch",
  CH: "Swiss",
};

function errorText(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.status === 402)
      return "Your plan has no documents left this month. Upgrade to write one.";
    return err.message;
  }
  return fallback;
}

function SourceRow({
  doc,
  item,
  applicationId,
}: {
  doc: SourceDocument;
  item: ChecklistItem;
  applicationId: string;
}) {
  const attach = useAttachSource(applicationId, item.id);
  const { announce } = useAnnouncer();
  const [error, setError] = useState<string | null>(null);
  const writing = doc.status === "queued";

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-r-md border border-line bg-surface p-3">
      {writing ? (
        <Loader2 aria-hidden className="size-5 shrink-0 animate-spin text-muted" />
      ) : (
        <FileCheck2 aria-hidden className="size-5 shrink-0 text-success" />
      )}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{doc.title}</p>
        <p className="text-caption text-subtle">
          {writing ? "Nasuru is writing this from your profile…" : doc.detail}
        </p>
        {error && (
          <p role="alert" className="mt-1 text-caption text-danger">
            {error}
          </p>
        )}
      </div>
      {!writing && (
        <div className="flex flex-wrap items-center gap-2">
          {doc.origin === "generated" && (
            <Link
              href={`/ai/cv/${doc.id}`}
              aria-label={`Check and edit your ${doc.title.toLowerCase()}`}
              className="inline-flex min-h-9 items-center gap-1 px-2 text-body-s font-semibold text-accent hover:underline"
            >
              <PenLine aria-hidden className="size-4" />
              Check and edit
            </Link>
          )}
          <Button
            aria-label={`Use this for ${item.label}`}
            size="sm"
            variant="outline"
            loading={attach.isPending}
            onClick={() => {
              setError(null);
              attach.mutate(
                { origin: doc.origin, id: doc.id },
                {
                  onSuccess: () => announce(`${doc.title} added to ${item.label}`),
                  onError: (err) => setError(errorText(err, "That didn't work. Try again.")),
                },
              );
            }}
          >
            Use this
          </Button>
        </div>
      )}
    </li>
  );
}

/**
 * What the student already has for a requirement (documents from onboarding,
 * ones Nasuru wrote, copies sent with another application), and, for a CV or
 * statement of purpose, Nasuru writing it from their profile in the
 * destination's convention.
 */
export function DocumentSources({
  item,
  applicationId,
}: {
  item: ChecklistItem;
  applicationId: string;
}) {
  const sources = useItemSources(item.id);
  const build = useBuildForItem(item.id);
  const { announce } = useAnnouncer();
  const [error, setError] = useState<string | null>(null);

  const data = sources.data;
  if (!data) return null;
  const documents = data.documents ?? [];
  const written = documents.some((doc) => doc.origin === "generated");
  const canBuild = Boolean(data.builder) && !written;
  if (!documents.length && !canBuild) return null;

  const where = COUNTRY[data.country] ?? "";
  const pitch =
    data.builder === "cv"
      ? `Nasuru builds it from your confirmed profile in the ${data.builder_format} format ${where ? `${where} ` : ""}employers and universities expect.`
      : `Nasuru writes a ${data.builder_format.toLowerCase()} for this programme from your confirmed profile, the way ${where ? `${where} ` : ""}admissions offices expect it. Every line comes from your facts.`;

  return (
    <section aria-label="Use what you already have" className="space-y-3">
      {documents.length > 0 && (
        <>
          <h3 className="text-body-s font-semibold text-ink">Use what you already have</h3>
          <ul className="space-y-2">
            {documents.map((doc) => (
              <SourceRow
                key={`${doc.origin}-${doc.id}`}
                doc={doc}
                item={item}
                applicationId={applicationId}
              />
            ))}
          </ul>
        </>
      )}
      {canBuild && (
        <div className="space-y-3 rounded-r-md border border-l-4 border-line border-l-accent bg-surface p-4">
          <div>
            <h3 className="flex items-center gap-2 font-semibold text-ink">
              <Sparkles aria-hidden className="size-4 text-accent" />
              Let Nasuru write your {data.builder_label.toLowerCase()}
            </h3>
            <p className="mt-1 text-body-s text-muted">{pitch}</p>
            <p className="mt-1 text-caption text-subtle">
              You check and edit it before it&apos;s added here.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-body-s text-danger">
              {error}{" "}
              {error.startsWith("Your plan") && (
                <Link href="/ai/billing" className="font-semibold text-accent underline">
                  See plans
                </Link>
              )}
            </p>
          )}
          <Button
            loading={build.isPending}
            onClick={() => {
              setError(null);
              build.mutate(undefined, {
                onSuccess: () => announce(`Writing your ${data.builder_label.toLowerCase()}`),
                onError: (err) =>
                  setError(errorText(err, "We couldn't start that. Try again in a moment.")),
              });
            }}
          >
            {data.builder === "cv" ? "Build my CV" : "Write my statement"}
          </Button>
        </div>
      )}
    </section>
  );
}

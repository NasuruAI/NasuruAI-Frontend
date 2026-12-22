"use client";

/**
 * The first-run "we're writing your document" state (web.md §9). The generate
 * task streams in the background (useDocument → useTaskProgress); this gives it
 * a face: a document taking shape beside a checklist that advances on its own,
 * so the wait reads as progress rather than a dead page. The parent swaps this
 * out the moment the real document is ready, so the last step simply stays
 * active until then.
 */

import { Check, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { cx } from "../cx";

/** ~1.9s a step: long enough to read, short enough to feel like motion. */
const STEP_MS = 1900;

type Kind = "cv" | "cover_letter" | "statement";

function steps(kind: Kind, formatTitle: string): string[] {
  if (kind === "statement") {
    return [
      "Gathering your confirmed facts",
      "Reading the programme",
      "Drafting your statement in the country's convention",
      "Grounding every line in your facts",
    ];
  }
  if (kind === "cover_letter") {
    return [
      "Gathering your confirmed facts",
      "Drafting your cover letter",
      "Grounding every line in your facts",
      "Laying it out on the page",
    ];
  }
  return [
    "Gathering your confirmed facts",
    `Laying out your ${formatTitle}`,
    "Writing your profile summary",
    "Grounding every line in your facts",
  ];
}

/** A page-shaped skeleton that gently pulses while the document is written. */
function DocumentSkeleton() {
  return (
    <div
      aria-hidden
      className="mx-auto w-full max-w-[22rem] rounded-sm border border-line bg-surface p-[7%] shadow-e2"
      style={{ aspectRatio: "1 / 1.414" }}
    >
      <div className="animate-pulse space-y-4">
        <div className="space-y-2">
          <div className="h-4 w-1/2 rounded-sm bg-sunken" />
          <div className="h-2 w-2/3 rounded-sm bg-sunken/70" />
        </div>
        {[0, 1, 2].map((block) => (
          <div key={block} className="space-y-1.5">
            <div className="h-2.5 w-24 rounded-sm bg-brand-blue-soft" />
            <div className="h-2 w-full rounded-sm bg-sunken/70" />
            <div className="h-2 w-11/12 rounded-sm bg-sunken/70" />
            <div className="h-2 w-4/5 rounded-sm bg-sunken/70" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CvBuildingState({
  kind,
  formatTitle,
  country,
}: {
  kind: Kind;
  formatTitle: string;
  country?: string;
}) {
  const labels = steps(kind, formatTitle);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (active >= labels.length - 1) return;
    const timer = window.setTimeout(() => setActive((current) => current + 1), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [active, labels.length]);

  const noun =
    kind === "cover_letter"
      ? "cover letter"
      : kind === "statement"
        ? "statement of purpose"
        : formatTitle;

  return (
    <section
      aria-label={`Writing your ${noun}`}
      className="grid items-center gap-8 rounded-r-lg border border-line bg-gradient-to-b from-brand-blue-soft/40 to-surface p-6 md:grid-cols-[1fr_minmax(0,22rem)] md:p-8"
    >
      <div className="order-2 md:order-1">
        <p className="font-display text-h3 text-balance text-ink">
          Writing your {noun}
          {country ? ` for ${country}` : ""}…
        </p>
        <p className="mt-1 text-body-s text-muted">
          Built from your confirmed facts and checked line by line. This usually takes under a
          minute.
        </p>
        <ol className="mt-5 space-y-2.5">
          {labels.map((label, index) => {
            const state = index < active ? "done" : index === active ? "active" : "pending";
            return (
              <li key={label} className="flex items-center gap-2.5 text-body">
                {state === "done" ? (
                  <Check aria-hidden className="size-4 shrink-0 text-success" />
                ) : state === "active" ? (
                  <Loader2 aria-hidden className="size-4 shrink-0 animate-spin text-accent" />
                ) : (
                  <span aria-hidden className="size-4 shrink-0 rounded-full border-2 border-line" />
                )}
                <span
                  className={cx(
                    state === "pending" ? "text-muted" : "text-ink",
                    state === "active" && "font-semibold",
                  )}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-5 text-caption text-subtle">
          You can leave this page — we&apos;ll keep going and it&apos;ll be here when you&apos;re
          back.
        </p>
        <p aria-live="polite" className="sr-only">
          {`${labels[active]}…`}
        </p>
      </div>
      <div className="order-1 md:order-2">
        <DocumentSkeleton />
      </div>
    </section>
  );
}

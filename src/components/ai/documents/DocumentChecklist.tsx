"use client";

/**
 * The documents the candidate's chosen pathway needs, each ticked the moment a
 * matching file is in their vault (web.md §6.2). This is the *documents*
 * checklist only — the rule/eligibility "actions" live on each route's page, so
 * the two contexts stay separate. A ready document can be opened in an expanded
 * preview without leaving the page.
 */

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { CircleCheck, CircleDashed, FileCheck2, Maximize2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { usePlan } from "@/lib/ai/plan";
import { type ChecklistItem, usePathwayDocumentItems } from "@/lib/ai/routes";
import { useMe } from "@/lib/ai/shell";
import { cx } from "../cx";
import { DocumentPreviewDialog } from "./DocumentPreviewDialog";

function DocumentRow({ item }: { item: ChecklistItem }) {
  const [open, setOpen] = useState(false);
  const done = item.status === "done";
  const doc = item.document ?? null;

  return (
    <li className="flex items-start gap-3 p-4">
      {done ? (
        <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
      ) : (
        <CircleDashed aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
      )}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">
          {item.title}
          <span className="sr-only">{done ? " (ready)" : " (to do)"}</span>
        </p>
        {item.detail && <p className="text-body-s text-muted">{item.detail}</p>}
        {item.why && (
          <p className={cx("mt-1 text-body-s", done ? "text-success" : "text-ink")}>{item.why}</p>
        )}
      </div>
      {done && doc && (
        <>
          <Button
            size="sm"
            variant="outline"
            aria-label={`View ${item.title}`}
            onClick={() => setOpen(true)}
          >
            <Maximize2 aria-hidden className="size-4" />
            View
          </Button>
          <DocumentPreviewDialog
            documentId={doc.id}
            title={doc.title}
            filename={doc.filename}
            open={open}
            onOpenChange={setOpen}
          />
        </>
      )}
    </li>
  );
}

/** The chosen pathway's document requirements, ticked from the vault. */
export function DocumentChecklist() {
  const me = useMe();
  const plan = usePlan();
  const pathway = plan.data?.plan?.pathway ?? null;
  const destination = me.data?.destination;

  // The routes of the chosen pathway, scoped to the active destination when any
  // step matches it, else the whole pathway. De-duped so each route is asked once.
  const codes = useMemo(() => {
    if (!pathway) return [];
    const forDestination = pathway.steps
      .filter((step) => !destination || step.country === destination)
      .map((step) => step.code);
    return [...new Set(forDestination.length ? forDestination : pathway.codes)];
  }, [pathway, destination]);

  const { items, isPending, isError } = usePathwayDocumentItems(codes);
  const loading = plan.isPending || me.isPending || (codes.length > 0 && isPending);
  const done = items.filter((item) => item.status === "done").length;

  return (
    <section className="mb-10" aria-labelledby="doc-checklist-heading">
      <header className="mb-4">
        <h2 id="doc-checklist-heading" className="font-display text-h3 text-ink">
          Documents you need
        </h2>
        <p className="mt-1 text-body-s text-muted">
          The documents your chosen pathway asks for. Upload one in your profile and it&apos;s
          ticked here automatically.
        </p>
      </header>

      {loading ? (
        <Skeleton className="h-40 w-full" />
      ) : plan.isError ? (
        <ErrorToast title="We couldn't load your checklist." />
      ) : !pathway ? (
        <Empty>
          <EmptyMedia>
            <FileCheck2 />
          </EmptyMedia>
          <EmptyTitle>Choose your plan first</EmptyTitle>
          <EmptyDescription>
            Pick your pathway and we&apos;ll list the documents it needs.{" "}
            <Link
              href="/ai/plan"
              className="font-semibold text-accent underline underline-offset-3"
            >
              Go to your plan
            </Link>
          </EmptyDescription>
        </Empty>
      ) : isError ? (
        <ErrorToast title="We couldn't load your checklist." />
      ) : !items.length ? (
        <p className="text-body-s text-muted">
          Our researchers haven&apos;t listed documents for your pathway yet.
        </p>
      ) : (
        <div className="space-y-4">
          <Progress value={done} max={items.length} label={`${done} of ${items.length} ready`} />
          <ul className="divide-y divide-line rounded-r-md border border-line bg-surface">
            {items.map((item) => (
              <DocumentRow key={item.document_kind || item.key} item={item} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

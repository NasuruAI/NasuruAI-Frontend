"use client";

/**
 * A route's own checklist and grounded Q&A (web.md §6.2 "Checklist"/"Guide"
 * tabs, §11.5 visa guide): shared between the route detail page (F7) and the
 * visa guide page (F12), which show the exact same two things.
 */

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { CircleCheck, CircleDashed, FileCheck2, MessageCircleQuestion } from "lucide-react";
import Link from "next/link";
import { openHelp, useHelpRoute } from "@/lib/ai/help";
import { isDocumentItem, useChecklist } from "@/lib/ai/routes";
import { cx } from "../cx";

import { SourceLine } from "../evidence/Source";

export function ChecklistPanel({ code }: { code: string }) {
  const checklist = useChecklist(code);
  if (checklist.isPending) return <Skeleton className="h-40 w-full" />;
  if (checklist.isError) return <ErrorToast title="We couldn't load the checklist." />;
  // Documents live on the documents page (their own context); here we show only
  // the rule/eligibility actions, with progress recomputed over just those.
  const allItems = checklist.data.items;
  const items = allItems.filter((item) => !isDocumentItem(item));
  const done = items.filter((item) => item.status === "done").length;
  const total = items.length;
  if (!items.length) {
    return (
      <p className="text-body text-muted">
        {allItems.some(isDocumentItem) ? (
          <>
            The documents this route needs are on your{" "}
            <Link
              href="/ai/documents"
              className="font-semibold text-accent underline underline-offset-3"
            >
              documents
            </Link>{" "}
            page.
          </>
        ) : (
          "Our researchers haven't written this route's checklist yet."
        )}
      </p>
    );
  }
  return (
    <div className="space-y-4">
      <Progress value={done} max={total} label={`${done} of ${total} ready`} />
      <ul className="divide-y divide-line rounded-r-md border border-line">
        {items.map((item) => (
          <li key={item.key} className="flex gap-3 p-4">
            {item.status === "done" ? (
              <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
            ) : (
              <CircleDashed aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">
                {item.title}
                <span className="sr-only">{item.status === "done" ? " (ready)" : " (to do)"}</span>
              </p>
              {item.detail && <p className="text-body-s text-muted">{item.detail}</p>}
              {item.why && (
                <p
                  className={cx(
                    "mt-1 text-body-s",
                    item.status === "done" ? "text-success" : "text-ink",
                  )}
                >
                  {item.why}
                </p>
              )}
              <SourceLine
                className="mt-1"
                source={{ name: "Official page", url: item.source_url, stale: item.stale }}
              />
            </div>
          </li>
        ))}
      </ul>
      <Link
        href="/ai/documents"
        className="inline-flex items-center gap-1.5 text-body-s font-semibold text-accent hover:underline"
      >
        <FileCheck2 aria-hidden className="size-4" /> Your documents
      </Link>
    </div>
  );
}

/**
 * The route's summary, plus a way into the help assistant. While this page is
 * open the assistant answers questions about this route, from its official
 * pages, so the one chat covers both "about this route" and general help.
 */
export function GuideQA({ code, summary }: { code: string; summary?: string }) {
  useHelpRoute(code);
  return (
    <div className="space-y-6">
      {summary && <p className="max-w-[70ch] text-body text-ink whitespace-pre-line">{summary}</p>}
      <div className="flex flex-wrap items-center gap-3 rounded-r-md border border-line bg-sunken p-4">
        <MessageCircleQuestion aria-hidden className="size-5 shrink-0 text-accent" />
        <p className="min-w-0 flex-1 text-body text-ink">
          Have a question about this route? Answers come from its official pages, with the exact
          words quoted.
        </p>
        <Button size="sm" onClick={openHelp} aria-haspopup="dialog">
          Ask about this route
        </Button>
      </div>
    </div>
  );
}

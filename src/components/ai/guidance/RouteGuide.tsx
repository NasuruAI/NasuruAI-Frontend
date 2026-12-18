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
import {
  CircleCheck,
  CircleDashed,
  ExternalLink,
  FileCheck2,
  MessageCircleQuestion,
  Quote,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { z } from "zod";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/ui/sheet";
import { Field, FieldError, FieldLabel } from "@/components/shadcn/ui/field";
import { Textarea } from "@/components/shadcn/ui/textarea";
import { ApiError } from "@/lib/api";
import { type Citation, isDocumentItem, useAnswer, useAsk, useChecklist } from "@/lib/ai/routes";
import { useZodForm } from "@/lib/forms";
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

const askSchema = z.object({
  question: z
    .string()
    .trim()
    .min(8, { error: "Ask a full question, e.g. “Can my spouse work on this visa?”" })
    .max(500, { error: "Keep it under 500 characters." }),
});

export function GuideQA({ code, summary }: { code: string; summary?: string }) {
  const ask = useAsk();
  const [open, setOpen] = useState(false);
  const form = useZodForm(askSchema, { question: "" });
  const [answerId, setAnswerId] = useState<string | null>(null);
  const answer = useAnswer(answerId);
  const data = answer.data ?? ask.data;
  const disclaimer = (data as { disclaimer?: string } | undefined)?.disclaimer;
  const citations = (Array.isArray(data?.citations) ? data.citations : []) as Citation[];
  // So the trigger can hint that an answer is waiting while the sheet is closed.
  const working = data?.status === "answering" || ask.isPending;
  const hasAnswer = Boolean(data) && !working;

  const submit = form.handleSubmit(({ question }) =>
    ask.mutateAsync({ route: code, question }).then(
      (result) => setAnswerId(result.id),
      (err: unknown) =>
        form.setError("question", {
          type: "server",
          message: err instanceof ApiError ? err.message : "We couldn't send that. Try again.",
        }),
    ),
  );

  return (
    <div className="space-y-6">
      {summary && <p className="max-w-[70ch] text-body text-ink whitespace-pre-line">{summary}</p>}

      {/* A persistent, floating trigger so the Q&A is never missed below the
          fold. It opens a right-hand side sheet on web and a bottom sheet on
          mobile; the offset clears the mobile bottom nav (and its safe area). */}
      <Button
        onClick={() => setOpen(true)}
        aria-label="Ask about this route"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cx(
          "fixed right-4 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.75rem)] z-50 rounded-full shadow-e3",
          "md:right-6 md:bottom-6",
        )}
      >
        <MessageCircleQuestion aria-hidden className="size-5" />
        <span className="sm:hidden">Ask</span>
        <span className="hidden sm:inline">Ask about this route</span>
        {(working || hasAnswer) && (
          <span
            aria-hidden
            className={cx(
              "ml-0.5 size-2 rounded-full",
              working ? "animate-pulse bg-on-accent/80" : "bg-on-accent",
            )}
          />
        )}
      </Button>

      <Sheet
        open={open}
        onOpenChange={(next) => {
          if (!next) setOpen(false);
        }}
      >
        <SheetContent side="right" className="w-full gap-0 sm:max-w-[400px]">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="font-display text-h3">Ask about this route</SheetTitle>
            <SheetDescription>
              Answers come only from the official pages for this route, with the exact words they
              quote.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-6">
              <form noValidate onSubmit={submit} className="space-y-3">
                <Controller
                  control={form.control}
                  name="question"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>Your question</FieldLabel>
                      <Textarea rows={3} maxLength={500} {...field} />
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Button type="submit" loading={ask.isPending} className="w-full sm:w-auto">
                  Ask
                </Button>
              </form>

              {data && (
                <section
                  aria-live="polite"
                  aria-labelledby="answer-heading"
                  className="rounded-r-md border border-line p-4"
                >
                  <h3 id="answer-heading" className="text-h4 text-ink">
                    {data.question}
                  </h3>
                  {data.status === "answering" ? (
                    <p className="mt-2 text-body text-muted">Reading the official pages…</p>
                  ) : data.status === "not_in_sources" ? (
                    <p className="mt-2 text-body text-ink">
                      The official pages for this route don&apos;t answer that. Check with the
                      embassy or a regulated adviser before you rely on anything else you read.
                    </p>
                  ) : data.status === "failed" ? (
                    <ErrorToast title="We couldn't answer that just now. Try again in a minute." />
                  ) : (
                    <>
                      <p className="mt-2 text-body text-ink whitespace-pre-line">{data.answer}</p>
                      {data.partial && (
                        <p className="mt-2 text-body-s text-warning">
                          Part of the answer couldn&apos;t be checked against the pages, so it was
                          left out.
                        </p>
                      )}
                      {citations.length > 0 && (
                        <ul className="mt-4 space-y-3">
                          {citations.map((citation, index) => (
                            <li
                              key={`${citation.url}-${index}`}
                              className="rounded-r-sm bg-sunken p-3"
                            >
                              <blockquote className="flex gap-2 text-body-s text-ink">
                                <Quote aria-hidden className="mt-0.5 size-4 shrink-0 text-subtle" />
                                {citation.quote}
                              </blockquote>
                              <a
                                href={citation.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-caption text-accent underline underline-offset-3"
                              >
                                {citation.name}
                                <ExternalLink aria-hidden className="size-3" />
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                              {citation.page_changed && (
                                <span className="ml-2 text-caption text-warning">
                                  The page has changed since.
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                  {disclaimer && <p className="mt-4 text-caption text-subtle">{disclaimer}</p>}
                </section>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

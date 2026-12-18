"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { CalendarClock, Download } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/shadcn/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { ApiError } from "@/lib/api";
import { downloadDeadlinesIcs, useMyDeadlines } from "@/lib/ai/study";
import { PageHeader } from "../PageHeader";
import { CountdownChip } from "../evidence/Status";
import { toast } from "sonner";

const TYPES = [
  { value: "", label: "All types" },
  { value: "application", label: "Application" },
];

/** /ai/deadlines (web.md §10.4): every deadline on your board, soonest first. */
export function DeadlinesView() {
  const [type, setType] = useState("");
  const deadlines = useMyDeadlines(type);
  const [downloading, setDownloading] = useState(false);

  async function addToCalendar() {
    setDownloading(true);
    try {
      await downloadDeadlinesIcs();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "That didn't download. Try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Deadlines"
        title="Every deadline, soonest first"
        actions={
          <Button
            variant="outline"
            size="sm"
            loading={downloading}
            onClick={() => void addToCalendar()}
          >
            <Download aria-hidden className="size-4" />
            Add to calendar
          </Button>
        }
      />

      <div className="mb-4">
        <Field className="w-48">
          <FieldLabel>Type</FieldLabel>
          <NativeSelect value={type} onChange={(event) => setType(event.target.value)}>
            {TYPES.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      </div>

      {deadlines.isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading deadlines">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : deadlines.isError ? (
        <ErrorToast title="We couldn't load your deadlines." />
      ) : !deadlines.data?.results.length ? (
        <Empty>
          <EmptyMedia>
            <CalendarClock />
          </EmptyMedia>
          <EmptyTitle>No deadlines yet</EmptyTitle>
          <EmptyDescription>
            Save a programme or a job and its deadline shows here.{" "}
            <Link
              href="/ai/study"
              className="font-semibold text-accent underline underline-offset-3"
            >
              Find programmes
            </Link>
          </EmptyDescription>
        </Empty>
      ) : (
        <ul className="divide-y divide-line rounded-r-md border border-line">
          {deadlines.data.results.map((deadline) => (
            <li
              key={`${deadline.id}-${deadline.date}`}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <Link
                  href={`/ai/track/${deadline.id}`}
                  className="font-semibold text-ink hover:underline hover:underline-offset-3"
                >
                  {deadline.organisation}
                </Link>
                <p className="text-body-s text-muted">{deadline.title}</p>
                {deadline.note && <p className="text-caption text-subtle">{deadline.note}</p>}
              </div>
              <CountdownChip date={deadline.date} label="Deadline" />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
